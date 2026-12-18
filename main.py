"""Local-only image-to-video backend for StorySoul AI Studio.

Loads model weights from disk only. It never calls a hosted generation API.
"""
from __future__ import annotations

import os
import tempfile
import json
import subprocess
from pathlib import Path
from typing import Optional

import torch
import imageio.v2 as imageio
import numpy as np
from PIL import Image
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from diffusers import StableVideoDiffusionPipeline

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = Path(os.environ.get("STORYSOUL_MODEL_DIR", BASE_DIR / "models" / "stable-video-diffusion-img2vid-xt"))
WHISPER_MODEL_DIR = Path(os.environ.get("STORYSOUL_WHISPER_MODEL_DIR", BASE_DIR / "models" / "faster-whisper-small"))
OUTPUT_DIR = BASE_DIR / "generated"
OUTPUT_DIR.mkdir(exist_ok=True)

app = FastAPI(title="StorySoul Local Animation Engine", version="0.3.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Local development only; restrict this before network deployment.
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
_pipeline: Optional[StableVideoDiffusionPipeline] = None


def get_pipeline() -> StableVideoDiffusionPipeline:
    global _pipeline
    if _pipeline is not None:
        return _pipeline
    if not torch.cuda.is_available():
        raise HTTPException(
            status_code=503,
            detail="No CUDA GPU detected. The local video model needs a compatible NVIDIA GPU; it cannot run on a 2 GB RAM phone.",
        )
    if not MODEL_DIR.is_dir() or not any(MODEL_DIR.iterdir()):
        raise HTTPException(
            status_code=503,
            detail=f"Model weights not found. Place Stable Video Diffusion image-to-video XT weights in: {MODEL_DIR}",
        )
    try:
        pipe = StableVideoDiffusionPipeline.from_pretrained(
            str(MODEL_DIR), torch_dtype=torch.float16, local_files_only=True
        )
        pipe.enable_model_cpu_offload()
        _pipeline = pipe
        return _pipeline
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Could not load local model: {exc}") from exc


@app.get("/api/health")
def health():
    return {
        "app": "StorySoul Local Animation Engine",
        "model_directory": str(MODEL_DIR),
        "model_files_present": MODEL_DIR.is_dir() and any(MODEL_DIR.iterdir()),
        "cuda_available": torch.cuda.is_available(),
        "model_loaded": _pipeline is not None,
        "generation_mode": "local-only; no hosted inference API",
    }


@app.post("/api/segment-character")
async def segment_character(image: UploadFile = File(...)):
    """Create a transparent foreground cutout using local OpenCV GrabCut.

    This segments the foreground as one object; it does not identify separate limbs.
    """
    if not (image.content_type or "").startswith("image/"):
        raise HTTPException(status_code=415, detail="Upload a valid character image.")
    raw = await image.read()
    if len(raw) > 15 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image is too large. Maximum upload size is 15 MB.")
    try:
        import cv2
        from io import BytesIO
        from PIL import Image
        import numpy as np
        pil = Image.open(BytesIO(raw)).convert("RGB")
        if pil.width * pil.height > 16_000_000:
            raise HTTPException(status_code=413, detail="Image dimensions are too large (maximum 16 megapixels).")
        rgb = np.asarray(pil)
        bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
        h, w = bgr.shape[:2]
        if min(w, h) < 40:
            raise HTTPException(status_code=400, detail="Image is too small for foreground extraction.")
        # Use a narrow border as definite background and the inner rectangle as probable foreground.
        margin = max(2, int(min(w, h) * 0.02))
        mask = np.zeros((h, w), np.uint8)
        bgd = np.zeros((1, 65), np.float64)
        fgd = np.zeros((1, 65), np.float64)
        rect = (margin, margin, max(1, w - 2 * margin), max(1, h - 2 * margin))
        cv2.grabCut(bgr, mask, rect, bgd, fgd, 5, cv2.GC_INIT_WITH_RECT)
        alpha = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
        # Keep the largest connected foreground component to suppress isolated noise.
        count, labels, stats, _ = cv2.connectedComponentsWithStats((alpha > 0).astype(np.uint8), 8)
        if count > 1:
            largest = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
            alpha[labels != largest] = 0
        rgba = cv2.cvtColor(bgr, cv2.COLOR_BGR2BGRA)
        rgba[:, :, 3] = alpha
        ok, encoded = cv2.imencode(".png", rgba)
        if not ok:
            raise RuntimeError("PNG encoding failed")
        from fastapi.responses import Response
        return Response(content=encoded.tobytes(), media_type="image/png", headers={"X-Segmentation-Method": "opencv-grabcut"})
    except HTTPException:
        raise
    except ImportError as exc:
        raise HTTPException(status_code=503, detail="OpenCV is missing. Install backend/requirements.txt.") from exc
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Foreground extraction failed: {exc}") from exc


@app.post("/api/generate")
async def generate_clip(
    image: UploadFile = File(...),
    motion_bucket_id: int = Form(127),
    noise_aug_strength: float = Form(0.02),
    fps: int = Form(7),
    scene_text: str = Form(""),
    motion: str = Form("Idle / Stand"),
    emotion: str = Form("Neutral"),
):
    if not (image.content_type or "").startswith("image/"):
        raise HTTPException(status_code=415, detail="Upload a valid image file.")
    if not 1 <= motion_bucket_id <= 255:
        raise HTTPException(status_code=400, detail="motion_bucket_id must be between 1 and 255.")
    if not 1 <= fps <= 30:
        raise HTTPException(status_code=400, detail="fps must be between 1 and 30.")
    raw = await image.read()
    if len(raw) > 15 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image is too large. Maximum upload size is 15 MB.")
    try:
        from io import BytesIO
        init_image = Image.open(BytesIO(raw)).convert("RGB")
        # SVD expects 1024x576. Fit and crop while preserving aspect ratio.
        target_w, target_h = 1024, 576
        ratio = max(target_w / init_image.width, target_h / init_image.height)
        resized = init_image.resize((round(init_image.width * ratio), round(init_image.height * ratio)), Image.Resampling.LANCZOS)
        left = (resized.width - target_w) // 2
        top = (resized.height - target_h) // 2
        init_image = resized.crop((left, top, left + target_w, top + target_h))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Could not read image: {exc}") from exc

    pipe = get_pipeline()
    try:
        result = pipe(
            image=init_image,
            num_frames=25,
            decode_chunk_size=4,
            motion_bucket_id=motion_bucket_id,
            noise_aug_strength=max(0.0, min(0.1, noise_aug_strength)),
        )
        frames = result.frames[0]
        output_path = OUTPUT_DIR / f"storysoul_{next(tempfile._get_candidate_names())}.mp4"
        imageio.mimsave(
            output_path,
            [np.asarray(frame.convert("RGB")) for frame in frames],
            fps=fps,
            codec="libx264",
            quality=8,
        )
        return FileResponse(output_path, media_type="video/mp4", filename="storysoul_scene.mp4")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Local video generation failed: {exc}") from exc


@app.post("/api/generate-project")
async def generate_project(
    scenes_json: str = Form(...),
    images: list[UploadFile] = File(...),
    fps: int = Form(7),
):
    """Generate one SVD clip per scene and concatenate them into one MP4.

    Scene order follows the JSON array. SVD is image-conditioned, not prompt-controlled;
    scene text/motion/emotion are retained as project metadata but do not force exact actions.
    """
    if not 1 <= fps <= 30:
        raise HTTPException(status_code=400, detail="fps must be between 1 and 30.")
    try:
        scenes = json.loads(scenes_json)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=400, detail="scenes_json must be valid JSON.") from exc
    if not isinstance(scenes, list) or not scenes or len(scenes) > 20:
        raise HTTPException(status_code=400, detail="Provide between 1 and 20 scenes.")
    if len(images) != len(scenes):
        raise HTTPException(status_code=400, detail="Send exactly one image per scene.")

    pipe = get_pipeline()
    job_dir = Path(tempfile.mkdtemp(prefix="storysoul_project_", dir=OUTPUT_DIR))
    clip_paths = []
    try:
        from io import BytesIO
        for index, (scene, upload) in enumerate(zip(scenes, images), start=1):
            if not (upload.content_type or "").startswith("image/"):
                raise HTTPException(status_code=415, detail=f"Scene {index}: upload a valid image.")
            raw = await upload.read()
            if len(raw) > 15 * 1024 * 1024:
                raise HTTPException(status_code=413, detail=f"Scene {index}: image exceeds 15 MB.")
            try:
                im = Image.open(BytesIO(raw)).convert("RGB")
                tw, th = 1024, 576
                scale = max(tw / im.width, th / im.height)
                im = im.resize((round(im.width * scale), round(im.height * scale)), Image.Resampling.LANCZOS)
                x, y = (im.width - tw) // 2, (im.height - th) // 2
                im = im.crop((x, y, x + tw, y + th))
            except Exception as exc:
                raise HTTPException(status_code=400, detail=f"Scene {index}: could not read image: {exc}") from exc
            try:
                result = pipe(image=im, num_frames=25, decode_chunk_size=4, motion_bucket_id=127, noise_aug_strength=0.02)
                frames = result.frames[0]
                clip = job_dir / f"scene_{index:03d}.mp4"
                imageio.mimsave(clip, [np.asarray(frame.convert("RGB")) for frame in frames], fps=fps, codec="libx264", quality=8)
                clip_paths.append(clip)
            except Exception as exc:
                raise HTTPException(status_code=500, detail=f"Scene {index} generation failed: {exc}") from exc

        # Re-encode concat for consistent output, even if clip metadata differs.
        concat_file = job_dir / "concat.txt"
        concat_file.write_text("\n".join(f"file '{p.as_posix()}'" for p in clip_paths), encoding="utf-8")
        final_path = OUTPUT_DIR / f"storysoul_film_{next(tempfile._get_candidate_names())}.mp4"
        proc = subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_file), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(final_path)], capture_output=True, text=True)
        if proc.returncode != 0:
            raise HTTPException(status_code=500, detail="Could not join scene clips. Ensure FFmpeg is installed. " + proc.stderr[-1200:])
        return FileResponse(final_path, media_type="video/mp4", filename="storysoul_film.mp4")
    finally:
        # Keep only final MP4; remove temporary scene clips.
        import shutil
        shutil.rmtree(job_dir, ignore_errors=True)


@app.post("/api/analyze-motion")
async def analyze_motion(reference_video: UploadFile = File(...), sample_interval: float = Form(0.25)):
    """Extract normalized MediaPipe body landmarks from a user-provided reference video.

    This creates motion-capture data only; it does not synthesize or retarget a character.
    """
    if not (reference_video.content_type or "").startswith("video/"):
        raise HTTPException(status_code=415, detail="Upload a valid reference video.")
    if not 0.1 <= sample_interval <= 1.0:
        raise HTTPException(status_code=400, detail="sample_interval must be between 0.1 and 1.0 seconds.")
    raw = await reference_video.read()
    if len(raw) > 100 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Reference video must be 100 MB or smaller.")
    try:
        import cv2
        import mediapipe as mp
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Motion capture packages are missing. Install mediapipe and opencv-python-headless from backend/requirements.txt.") from exc

    suffix = Path(reference_video.filename or "reference.mp4").suffix or ".mp4"
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        tmp.write(raw)
        video_path = Path(tmp.name)
    capture = cv2.VideoCapture(str(video_path))
    if not capture.isOpened():
        video_path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="Could not open this video. Try an MP4 video.")

    fps_in = capture.get(cv2.CAP_PROP_FPS) or 25.0
    frame_count = int(capture.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    duration = frame_count / fps_in if frame_count else 0.0
    step = max(1, int(round(fps_in * sample_interval)))
    frames = []
    frame_index = 0
    try:
        with mp.solutions.pose.Pose(static_image_mode=False, model_complexity=1,
                                    enable_segmentation=False, min_detection_confidence=0.5,
                                    min_tracking_confidence=0.5) as pose:
            while len(frames) < 300:
                ok, frame = capture.read()
                if not ok:
                    break
                if frame_index % step == 0:
                    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                    result = pose.process(rgb)
                    landmarks = []
                    if result.pose_landmarks:
                        for idx, lm in enumerate(result.pose_landmarks.landmark):
                            landmarks.append({"id": idx, "name": mp.solutions.pose.PoseLandmark(idx).name,
                                              "x": round(float(lm.x), 6), "y": round(float(lm.y), 6),
                                              "z": round(float(lm.z), 6), "visibility": round(float(lm.visibility), 4)})
                    frames.append({"time": round(frame_index / fps_in, 3),
                                   "detected": bool(landmarks), "landmarks": landmarks})
                frame_index += 1
    finally:
        capture.release()
        video_path.unlink(missing_ok=True)

    detected = sum(1 for f in frames if f["detected"])
    payload = {"format": "storysoul.pose.v1", "source_filename": reference_video.filename,
               "duration_seconds": round(duration, 3), "source_fps": round(float(fps_in), 3),
               "sample_interval_seconds": sample_interval, "sampled_frames": len(frames),
               "frames_with_person": detected,
               "landmark_model": "MediaPipe Pose 33 landmarks",
               "notice": "Pose landmarks only. No character identity transfer, body rigging, or video synthesis is performed by this endpoint.",
               "frames": frames}
    out = OUTPUT_DIR / f"storysoul_pose_{next(tempfile._get_candidate_names())}.json"
    out.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    return FileResponse(out, media_type="application/json", filename="storysoul_pose_motion.json")


@app.post("/api/transcribe-audio")
async def transcribe_audio(audio: UploadFile = File(...), language: str = Form("auto")):
    """Transcribe audio locally with faster-whisper and return word-level timestamps.

    Model files must already exist in models/faster-whisper-small; no hosted API or
    automatic model download is used. Word timestamps are not phoneme timestamps.
    """
    allowed = {"audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/mp4",
               "audio/m4a", "audio/ogg", "audio/webm", "audio/flac", "application/octet-stream"}
    if audio.content_type and audio.content_type not in allowed and not audio.content_type.startswith("audio/"):
        raise HTTPException(status_code=415, detail="Upload a supported audio file.")
    raw = await audio.read()
    if not raw or len(raw) > 50 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Audio must be non-empty and no larger than 50 MB.")
    if not WHISPER_MODEL_DIR.is_dir() or not any(WHISPER_MODEL_DIR.iterdir()):
        raise HTTPException(status_code=503, detail=f"Local Whisper model not found. Place faster-whisper model files in: {WHISPER_MODEL_DIR}")
    temp_path = None
    try:
        from faster_whisper import WhisperModel
        with tempfile.NamedTemporaryFile(prefix="storysoul_audio_", suffix=Path(audio.filename or "audio.wav").suffix or ".wav", delete=False) as tmp:
            tmp.write(raw)
            temp_path = Path(tmp.name)
        # CPU int8 is the safest default for local inference; set STORYSOUL_WHISPER_DEVICE=cuda
        # and STORYSOUL_WHISPER_COMPUTE_TYPE=float16 on a compatible GPU machine.
        device = os.environ.get("STORYSOUL_WHISPER_DEVICE", "cpu")
        compute_type = os.environ.get("STORYSOUL_WHISPER_COMPUTE_TYPE", "int8" if device == "cpu" else "float16")
        model = WhisperModel(str(WHISPER_MODEL_DIR), device=device, compute_type=compute_type, local_files_only=True)
        lang = None if language == "auto" else language
        segments, info = model.transcribe(str(temp_path), language=lang, word_timestamps=True, vad_filter=True, beam_size=5)
        words = []
        text_parts = []
        for segment in segments:
            text_parts.append(segment.text.strip())
            for word in (segment.words or []):
                words.append({"text": word.word, "start": round(float(word.start), 3),
                              "end": round(float(word.end), 3),
                              "probability": round(float(word.probability), 4)})
        return {"format": "storysoul.asr.words.v1", "language": info.language,
                "language_probability": round(float(info.language_probability), 4),
                "duration_seconds": round(float(info.duration), 3),
                "transcript": " ".join(text_parts).strip(), "words": words,
                "notice": "Local speech recognition with word-level timestamps. Viseme timing within each word is estimated; this is not phoneme-level alignment."}
    except ImportError as exc:
        raise HTTPException(status_code=503, detail="faster-whisper is missing. Install backend/requirements.txt.") from exc
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Local transcription failed: {exc}") from exc
    finally:
        if temp_path is not None:
            temp_path.unlink(missing_ok=True)
