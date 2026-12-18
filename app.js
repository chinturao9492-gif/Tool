const $ = (id) => document.getElementById(id);
let characters = [];
let scenes = [];
let selectedScene = -1;
const motions = ['Idle / Stand','Walk','Run','Jump','Sit','Dance','Talk','Laugh','Cry','Wave','Fight','Fall','Sleep','Eat','Drink','Hug','Handshake'];
const emotions = ['Neutral','Happy','Sad','Angry','Fear','Surprised','Thinking','Love'];

function saveProject() {
  const project = { name:$('projectName').value, story:$('storyText').value, aspect:$('aspect').value, characters, scenes, selectedScene };
  try { localStorage.setItem('storysoul-project', JSON.stringify(project)); $('previewInfo').textContent = 'Project saved in this browser'; }
  catch(e) { alert('Could not save. Uploaded images may be too large; try smaller images.'); }
}
function loadProject() {
  try {
    const raw=localStorage.getItem('storysoul-project'); if(!raw)return;
    const p=JSON.parse(raw); $('projectName').value=p.name||'My first story'; $('storyText').value=p.story||''; $('aspect').value=p.aspect||'9:16';
    characters=Array.isArray(p.characters)?p.characters:[]; scenes=Array.isArray(p.scenes)?p.scenes:[]; selectedScene=Number.isInteger(p.selectedScene)?p.selectedScene:-1;
    renderCharacters(); renderScenes();
  } catch(e){console.warn('Saved project could not be loaded',e);}
}
function renderCharacters(){
  const grid=$('characterGrid'); grid.innerHTML='';
  if(!characters.length){grid.innerHTML='<div class="empty">No characters yet. Add one or more images to begin.</div>';return;}
  characters.forEach((ch,i)=>{
    const card=document.createElement('div');card.className='character-card';const img=document.createElement('img');img.src=ch.src;img.alt=ch.name||'Character image';
    const input=document.createElement('input');input.value=ch.name||`Character ${i+1}`;input.setAttribute('aria-label','Character name');input.addEventListener('input',()=>{characters[i].name=input.value;renderScenes();});
    const del=document.createElement('button');del.className='mini-delete';del.textContent='Remove';del.addEventListener('click',()=>{characters.splice(i,1);scenes.forEach(sc=>sc.characterIds=(sc.characterIds||[]).filter(id=>id!==ch.id));renderCharacters();renderScenes();saveProject();});
    if(!ch.id)ch.id=`char-${Date.now()}-${i}`;card.append(img,input,del);grid.append(card);
  });
  if(typeof refreshBindingCharacters==='function')refreshBindingCharacters();
}
function createScene(text='Describe the action in this scene...',index=scenes.length){return {id:`scene-${Date.now()}-${Math.random().toString(16).slice(2)}`,text,motion:'Idle / Stand',emotion:'Neutral',duration:4,characterIds:characters[0]?[characters[0].id]:[],actionBeats:[]};}
function renderScenes(){
  const list=$('sceneList'),timeline=$('timeline');list.innerHTML='';timeline.innerHTML='';$('sceneCount').textContent=`${scenes.length} scene${scenes.length===1?'':'s'}`;
  if(!scenes.length){list.innerHTML='<div class="empty">Your scenes will appear here. Add a scene to start.</div>';timeline.innerHTML='<div class="empty">Timeline appears when scenes are added.</div>';selectedScene=-1;renderPreview();return;}
  scenes.forEach((sc,i)=>{
    if(!sc.id)sc.id=`scene-${Date.now()}-${i}`;if(!sc.motion)sc.motion='Idle / Stand';if(!sc.emotion)sc.emotion='Neutral';if(!sc.duration)sc.duration=4;if(!sc.characterIds)sc.characterIds=[];
    const card=document.createElement('article');card.className='scene-card'+(selectedScene===i?' selected':'');
    const top=document.createElement('div');top.className='scene-card-top';const label=document.createElement('small');label.textContent=`SCENE ${String(i+1).padStart(2,'0')}`;const remove=document.createElement('button');remove.className='mini-delete';remove.textContent='Delete';remove.addEventListener('click',e=>{e.stopPropagation();scenes.splice(i,1);if(selectedScene===i)selectedScene=-1;else if(selectedScene>i)selectedScene--;renderScenes();saveProject();});top.append(label,remove);
    const desc=document.createElement('textarea');desc.rows=2;desc.value=sc.text;desc.placeholder='Describe what happens in this scene';desc.addEventListener('input',()=>{sc.text=desc.value;renderTimeline();});
    const controls=document.createElement('div');controls.className='scene-controls';
    const charLabel=document.createElement('label');charLabel.textContent='Characters';const charSelect=document.createElement('select');charSelect.multiple=true;charSelect.size=Math.min(3,Math.max(1,characters.length));characters.forEach(ch=>{const o=document.createElement('option');o.value=ch.id;o.textContent=ch.name||'Unnamed character';o.selected=sc.characterIds.includes(ch.id);charSelect.append(o);});charSelect.addEventListener('change',()=>{sc.characterIds=[...charSelect.selectedOptions].map(o=>o.value);});charLabel.append(charSelect);
    const motionLabel=makeSelect('Motion',motions,sc.motion,v=>sc.motion=v);const emotionLabel=makeSelect('Expression',emotions,sc.emotion,v=>sc.emotion=v);
    const durationLabel=document.createElement('label');durationLabel.textContent='Duration (seconds)';const duration=document.createElement('input');duration.type='number';duration.min='1';duration.max='30';duration.value=sc.duration;duration.addEventListener('change',()=>{sc.duration=Math.max(1,Math.min(30,Number(duration.value)||4));duration.value=sc.duration;renderTimeline();});durationLabel.append(duration);
    controls.append(charLabel,motionLabel,emotionLabel,durationLabel);card.append(top,desc,controls);card.addEventListener('click',()=>{selectedScene=i;renderScenes();});list.append(card);
    const block=document.createElement('button');block.className='timeline-block'+(selectedScene===i?' chosen':'');block.style.flexGrow=Math.max(1,Number(sc.duration)||4);block.textContent=`${i+1}. ${sc.motion}`;block.title=sc.text;block.addEventListener('click',()=>{selectedScene=i;renderScenes();});timeline.append(block);
  });
  renderPreview();
  renderActionTrack();
}
function makeSelect(title,values,current,onChange){const label=document.createElement('label');label.textContent=title;const select=document.createElement('select');values.forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;o.selected=v===current;select.append(o);});select.addEventListener('change',()=>{onChange(select.value);renderTimeline();if(selectedScene>=0)renderPreview();});label.append(select);return label;}
function renderTimeline(){const t=$('timeline');t.innerHTML='';scenes.forEach((sc,i)=>{const b=document.createElement('button');b.className='timeline-block'+(selectedScene===i?' chosen':'');b.style.flexGrow=Math.max(1,Number(sc.duration)||4);b.textContent=`${i+1}. ${sc.motion}`;b.title=sc.text;b.addEventListener('click',()=>{selectedScene=i;renderScenes();});t.append(b);});}
function renderPreview(){const box=$('previewScreen');if(selectedScene<0||!scenes[selectedScene]){box.innerHTML='<div class="preview-placeholder"><div class="play">▶</div><h3>Your story starts here</h3><p>Select a scene to inspect its planned action.</p></div>';$('previewInfo').textContent='No scene selected';$('sceneAction').textContent='Select a scene to inspect its animation plan.';$('motionBadge').textContent='NO MOTION SET';return;}
 const sc=scenes[selectedScene],ch=characters.filter(c=>sc.characterIds.includes(c.id));box.innerHTML='';if(ch.length){const strip=document.createElement('div');strip.className='preview-character-strip';ch.forEach(c=>{const im=document.createElement('img');im.src=c.src;im.alt=c.name;strip.append(im);});box.append(strip);}else{const placeholder=document.createElement('div');placeholder.className='preview-placeholder';placeholder.textContent='No character assigned to this scene';box.append(placeholder);}
 $('previewInfo').textContent=`Scene ${selectedScene+1} · ${sc.duration}s`;$('sceneAction').textContent=`${sc.motion} · ${sc.emotion} · ${ch.map(c=>c.name).join(', ')||'No character'}`;$('motionBadge').textContent=sc.motion.toUpperCase();
}
function renderActionTrack(){
 const charSelect=$('beatCharacter'), motionSelect=$('beatMotion'), list=$('actionBeatList');
 if(!charSelect||!motionSelect||!list)return;
 charSelect.innerHTML='';
 characters.forEach(ch=>{const o=document.createElement('option');o.value=ch.id;o.textContent=ch.name||'Character';charSelect.append(o);});
 motionSelect.innerHTML='';motions.forEach(m=>{const o=document.createElement('option');o.value=m;o.textContent=m;motionSelect.append(o);});
 if(selectedScene<0||!scenes[selectedScene]){list.innerHTML='<div class="empty">Select a scene to build its action track.</div>';return;}
 const scene=scenes[selectedScene];if(!Array.isArray(scene.actionBeats))scene.actionBeats=[];
 list.innerHTML='';
 if(!scene.actionBeats.length){list.innerHTML='<div class="empty">No timed action cues yet.</div>';return;}
 scene.actionBeats.sort((a,b)=>a.at-b.at).forEach((beat,i)=>{
  const row=document.createElement('div');row.className='action-beat';
  const info=document.createElement('span');const who=characters.find(c=>c.id===beat.characterId);
  info.textContent=`${Number(beat.at).toFixed(1)}s · ${who?.name||'Unknown character'} · ${beat.action}`;
  const remove=document.createElement('button');remove.className='mini-delete';remove.textContent='Remove';remove.addEventListener('click',()=>{scene.actionBeats.splice(i,1);renderActionTrack();saveProject();});
  row.append(info,remove);list.append(row);
 });
}
function addActionBeat(){
 if(selectedScene<0||!scenes[selectedScene]){alert('Select a scene first.');return;}
 if(!characters.length){alert('Upload at least one character image first.');return;}
 const characterId=$('beatCharacter').value;if(!characterId){alert('Choose a character.');return;}
 const at=Math.max(0,Math.min(Number(scenes[selectedScene].duration)||30,Number($('beatTime').value)||0));
 const scene=scenes[selectedScene];if(!Array.isArray(scene.actionBeats))scene.actionBeats=[];
 scene.actionBeats.push({characterId,action:$('beatMotion').value,at});renderActionTrack();saveProject();
}
function exportMotionPlan(){
 const payload={project:$('projectName').value,format:$('aspect').value,notice:'Motion-plan metadata only; this file does not contain rendered animation.',scenes:scenes.map((s,i)=>({scene:i+1,description:s.text,duration:s.duration,characterIds:s.characterIds||[],actionBeats:s.actionBeats||[]}))};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='storysoul_motion_plan.json';a.click();URL.revokeObjectURL(url);
}

function splitStoryIntoDraftScenes(){const raw=$('storyText').value.trim();if(!raw){alert('First write your story.');return;}const chunks=raw.split(/(?<=[.!?।])\s+|\n+/).map(x=>x.trim()).filter(Boolean);if(!chunks.length){alert('Could not find story sentences.');return;}scenes=chunks.map((sentence,i)=>{const sc=createScene(sentence,i);const lower=sentence.toLowerCase();if(/run|రుగు|పరుగెత్త/.test(lower))sc.motion='Run';else if(/walk|నడుచ|నడిచ/.test(lower))sc.motion='Walk';else if(/jump|దూక/.test(lower))sc.motion='Jump';else if(/sit|కూర్చ/.test(lower))sc.motion='Sit';else if(/talk|సpeak|మాట్లాడ/.test(lower))sc.motion='Talk';else if(/laugh|నవ్వ/.test(lower))sc.motion='Laugh';else if(/cry|ఏడవ/.test(lower))sc.motion='Cry';else if(/sleep|నిద్ర/.test(lower))sc.motion='Sleep';else if(/dance|నృత్య/.test(lower))sc.motion='Dance';if(/happy|సంతోష/.test(lower))sc.emotion='Happy';else if(/sad|బాధ|దుఃఖ/.test(lower))sc.emotion='Sad';else if(/angry|కోప/.test(lower))sc.emotion='Angry';else if(/fear|భయ/.test(lower))sc.emotion='Fear';return sc;});selectedScene=scenes.length?0:-1;renderScenes();$('plannerNote').textContent=`Created ${scenes.length} draft scene(s) using simple sentence and keyword rules. Review and correct them; this is not AI story comprehension.`;saveProject();}

async function generateAiClip(){
  const status=$('generationStatus'), btn=$('generateBtn');
  if(selectedScene<0 || !scenes[selectedScene]){status.textContent='Select a scene first.';status.className='muted tiny generation-error';return;}
  const scene=scenes[selectedScene];
  const character=characters.find(c=>(scene.characterIds||[]).includes(c.id));
  if(!character){status.textContent='Assign at least one uploaded character image to this scene.';status.className='muted tiny generation-error';return;}
  if(!character.src || !character.src.startsWith('data:image/')){status.textContent='The selected character image is unavailable. Upload it again.';status.className='muted tiny generation-error';return;}
  btn.disabled=true;btn.textContent='Generating…';status.className='muted tiny';status.textContent='Sending image to your local AI engine. This may take several minutes on a GPU computer.';
  try{
    const blob=await (await fetch(character.src)).blob();
    const form=new FormData();
    form.append('image',blob,`${(character.name||'character').replace(/[^a-z0-9_-]/gi,'_')}.png`);
    form.append('motion_bucket_id','127');form.append('noise_aug_strength','0.02');form.append('fps','7');
    form.append('scene_text',scene.text||'');form.append('motion',scene.motion||'Idle / Stand');form.append('emotion',scene.emotion||'Neutral');
    const response=await fetch('http://127.0.0.1:8000/api/generate', {method:'POST',body:form});
    if(!response.ok){let msg=`Backend error (${response.status})`;try{const j=await response.json();msg=j.detail||msg;}catch{}throw new Error(msg);}
    const videoBlob=await response.blob();const videoUrl=URL.createObjectURL(videoBlob);
    const box=$('previewScreen');box.innerHTML='';const video=document.createElement('video');video.className='generated-video';video.controls=true;video.autoplay=true;video.loop=true;video.src=videoUrl;box.append(video);
    $('previewInfo').textContent=`AI clip ready · Scene ${selectedScene+1}`;
    status.textContent='Clip generated by the local image-to-video model. Note: this model animates the image; it does not guarantee exact story actions or facial acting.';status.className='muted tiny generation-ok';
  }catch(err){status.textContent=`Could not generate: ${err.message}. Check that the local backend is running and the model is installed.`;status.className='muted tiny generation-error';}
  finally{btn.disabled=false;btn.textContent='Generate AI clip';}
}


async function generateFullFilm(){
  const status=$('generationStatus'), btn=$('filmBtn');
  if(!scenes.length){status.textContent='Create at least one scene first.';status.className='muted tiny generation-error';return;}
  const chosen=scenes.map((scene,i)=>{const ch=characters.find(c=>(scene.characterIds||[]).includes(c.id));return {scene,character:ch,index:i};});
  const missing=chosen.find(x=>!x.character || !x.character.src || !x.character.src.startsWith('data:image/'));
  if(missing){status.textContent=`Assign an uploaded character image to scene ${missing.index+1}.`;status.className='muted tiny generation-error';return;}
  btn.disabled=true;btn.textContent='Generating film…';$('generateBtn').disabled=true;
  status.className='muted tiny';status.textContent=`Preparing ${scenes.length} scenes. Each scene may take several minutes on a GPU computer.`;
  try{
    const form=new FormData();
    const manifest=chosen.map(x=>({text:x.scene.text,motion:x.scene.motion,emotion:x.scene.emotion,duration:x.scene.duration}));
    form.append('scenes_json',JSON.stringify(manifest));form.append('fps','7');
    for(let i=0;i<chosen.length;i++){const blob=await (await fetch(chosen[i].character.src)).blob();form.append('images',blob,`scene_${i+1}.png`);status.textContent=`Uploading scene ${i+1} of ${chosen.length}…`;}
    status.textContent='Generating scene clips and joining the final MP4. Keep this page open.';
    const response=await fetch('http://127.0.0.1:8000/api/generate-project',{method:'POST',body:form});
    if(!response.ok){let msg=`Backend error (${response.status})`;try{const j=await response.json();msg=j.detail||msg;}catch{}throw new Error(msg);}
    const videoBlob=await response.blob();const videoUrl=URL.createObjectURL(videoBlob);const box=$('previewScreen');box.innerHTML='';const video=document.createElement('video');video.className='generated-video';video.controls=true;video.autoplay=true;video.src=videoUrl;box.append(video);$('previewInfo').textContent=`Full film ready · ${scenes.length} scenes`;$('generationStatus').textContent='Full MP4 film generated. Note: Stable Video Diffusion animates each input image but does not guarantee the exact actions described in the story.';$('generationStatus').className='muted tiny generation-ok';
    const a=document.createElement('a');a.href=videoUrl;a.download='storysoul_film.mp4';a.textContent='Download generated MP4';a.className='button secondary';$('generationStatus').append(' ',a);
  }catch(err){status.textContent=`Could not generate film: ${err.message}`;status.className='muted tiny generation-error';}
  finally{btn.disabled=false;btn.textContent='Generate full film';$('generateBtn').disabled=false;}
}

$('imageInput').addEventListener('change',async e=>{for(const file of [...e.target.files].filter(f=>f.type.startsWith('image/'))){const src=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});characters.push({id:`char-${Date.now()}-${Math.random().toString(16).slice(2)}`,name:file.name.replace(/\.[^.]+$/,''),src});}renderCharacters();renderScenes();e.target.value='';saveProject();});
$('sceneBtn').addEventListener('click',()=>{scenes.push(createScene(`Describe the action in scene ${scenes.length+1}...`));selectedScene=scenes.length-1;renderScenes();saveProject();});
$('addBeatBtn').addEventListener('click',addActionBeat);$('exportPlanBtn').addEventListener('click',exportMotionPlan);$('generateBtn').addEventListener('click',generateAiClip);$('filmBtn').addEventListener('click',generateFullFilm);$('planBtn').addEventListener('click',splitStoryIntoDraftScenes);$('saveBtn').addEventListener('click',saveProject);$('aspect').addEventListener('change',saveProject);
document.querySelectorAll('.nav[data-scroll]').forEach(btn=>btn.addEventListener('click',()=>document.getElementById(btn.dataset.scroll).scrollIntoView({behavior:'smooth'})));
loadProject();


let analyzedPoseUrl = null;
let analyzedPoseData = null;
const motionVideoInput = $('motionVideoInput');
if (motionVideoInput) {
  motionVideoInput.addEventListener('change', () => {
    const file = motionVideoInput.files && motionVideoInput.files[0];
    $('motionVideoName').textContent = file ? `${file.name} · ${(file.size / 1024 / 1024).toFixed(1)} MB` : 'No reference video selected';
    $('analyzeMotionBtn').disabled = !file;
  });
}
$('analyzeMotionBtn')?.addEventListener('click', async () => {
  const file = motionVideoInput.files && motionVideoInput.files[0];
  if (!file) return;
  const btn = $('analyzeMotionBtn'), status = $('poseStatus'), summary = $('poseSummary');
  btn.disabled = true; btn.textContent = 'Analyzing…';
  status.textContent = 'Uploading reference video to your local backend and extracting body landmarks…';
  summary.textContent = 'Processing video. Please wait.';
  try {
    const form = new FormData(); form.append('reference_video', file, file.name); form.append('sample_interval', '0.25');
    const response = await fetch('http://127.0.0.1:8000/api/analyze-motion', { method: 'POST', body: form });
    if (!response.ok) { let msg = `Backend error (${response.status})`; try { const j = await response.json(); msg = j.detail || msg; } catch {} throw new Error(msg); }
    const blob = await response.blob();
    if (analyzedPoseUrl) URL.revokeObjectURL(analyzedPoseUrl);
    analyzedPoseUrl = URL.createObjectURL(blob);
    analyzedPoseData = JSON.parse(await blob.text());
    summary.className = 'pose-summary';
    summary.innerHTML = `<strong>Motion analysis complete</strong><br>Duration: ${analyzedPoseData.duration_seconds}s<br>Sampled frames: ${analyzedPoseData.sampled_frames}<br>Frames with detected person: ${analyzedPoseData.frames_with_person}<br>Landmark model: ${analyzedPoseData.landmark_model}<br><br><strong>Next stage:</strong> use these timed landmarks to drive a character rig. This phase does not yet render the character animation.`;
    $('downloadPoseBtn').hidden = false;
    status.textContent = 'Pose data created locally. Download the JSON motion capture file.';
  } catch (err) {
    status.textContent = `Motion analysis failed: ${err.message}. Check that the local backend is running and MediaPipe/OpenCV are installed.`;
    summary.className = 'pose-summary empty'; summary.textContent = 'No motion data generated.';
  } finally { btn.disabled = false; btn.textContent = 'Analyze body movement'; }
});
$('downloadPoseBtn')?.addEventListener('click', () => {
  if (!analyzedPoseUrl) return;
  const a = document.createElement('a'); a.href = analyzedPoseUrl; a.download = 'storysoul_pose_motion.json'; a.click();
});


// Phase 7: local 2D skeleton playback from Phase 6 MediaPipe pose JSON.
let posePreviewData = null;
let posePlayTimer = null;
const poseCanvas = $('poseCanvas');
const poseCtx = poseCanvas?.getContext('2d');
const poseConnections = [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[27,29],[29,31],[24,26],[26,28],[28,30],[30,32],[0,1],[1,2],[2,3],[3,7],[0,4],[4,5],[5,6],[6,8],[9,10]];
function drawPoseFrame(index=0){
  if(!poseCtx||!posePreviewData)return;
  const w=poseCanvas.width,h=poseCanvas.height;poseCtx.clearRect(0,0,w,h);
  const bg=poseCtx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#101b30');bg.addColorStop(1,'#080e1b');poseCtx.fillStyle=bg;poseCtx.fillRect(0,0,w,h);
  for(let x=0;x<=w;x+=w/12){poseCtx.strokeStyle='rgba(150,170,210,.07)';poseCtx.beginPath();poseCtx.moveTo(x,0);poseCtx.lineTo(x,h);poseCtx.stroke();}
  for(let y=0;y<=h;y+=h/8){poseCtx.beginPath();poseCtx.moveTo(0,y);poseCtx.lineTo(w,y);poseCtx.stroke();}
  const frame=posePreviewData.frames[index];
  poseCtx.fillStyle='#dce6ff';poseCtx.font='22px sans-serif';poseCtx.fillText(frame?.detected?'BODY TRACKING PREVIEW':'NO PERSON DETECTED IN THIS FRAME',24,38);
  if(frame?.detected&&Array.isArray(frame.landmarks)){
    const pts=new Map(frame.landmarks.map(p=>[p.id,p]));
    poseCtx.lineCap='round';poseCtx.lineJoin='round';
    for(const [a,b] of poseConnections){const p=pts.get(a),q=pts.get(b);if(!p||!q||p.visibility<.2||q.visibility<.2)continue;poseCtx.strokeStyle='#83a8ff';poseCtx.lineWidth=9;poseCtx.beginPath();poseCtx.moveTo(p.x*w,p.y*h);poseCtx.lineTo(q.x*w,q.y*h);poseCtx.stroke();}
    for(const p of frame.landmarks){if(p.visibility<.2)continue;poseCtx.beginPath();poseCtx.arc(p.x*w,p.y*h, p.id===0?10:6,0,Math.PI*2);poseCtx.fillStyle=p.id===0?'#ffd37a':'#9af0d0';poseCtx.fill();}
  }
  $('poseFrameLabel').textContent=`Frame ${index+1} / ${posePreviewData.frames.length} · ${Number(frame?.time||0).toFixed(2)}s`;
  $('poseScrubber').value=String(index);
}
function stopPosePlayback(){if(posePlayTimer){clearInterval(posePlayTimer);posePlayTimer=null;}if($('playPoseBtn'))$('playPoseBtn').textContent='▶ Play preview';}
$('poseJsonInput')?.addEventListener('change',async e=>{
  stopPosePlayback();const file=e.target.files?.[0];if(!file)return;
  try{const data=JSON.parse(await file.text());if(data.format!=='storysoul.pose.v1'||!Array.isArray(data.frames)||!data.frames.length)throw new Error('This is not a valid StorySoul Phase 6 pose file.');
    posePreviewData=data;$('poseJsonName').textContent=`${file.name} · ${data.frames.length} frames`;$('poseScrubber').max=String(data.frames.length-1);$('poseScrubber').value='0';$('poseScrubber').disabled=false;$('playPoseBtn').disabled=false;$('retargetStatus').textContent=`Loaded ${data.frames.length} frames · ${data.frames_with_person||0} frames contain a detected person.`;drawPoseFrame(0);
  }catch(err){posePreviewData=null;$('retargetStatus').textContent=`Could not load pose file: ${err.message}`;$('playPoseBtn').disabled=true;$('poseScrubber').disabled=true;}
});
$('poseScrubber')?.addEventListener('input',e=>{stopPosePlayback();drawPoseFrame(Number(e.target.value));});
$('playPoseBtn')?.addEventListener('click',()=>{
  if(!posePreviewData)return;if(posePlayTimer){stopPosePlayback();return;}
  $('playPoseBtn').textContent='Ⅱ Pause preview';let idx=Number($('poseScrubber').value)||0;
  posePlayTimer=setInterval(()=>{idx++;if(idx>=posePreviewData.frames.length){stopPosePlayback();idx=posePreviewData.frames.length-1;}drawPoseFrame(idx);},Math.max(40,250/Number($('poseSpeed').value||1)));
});
if(poseCtx){poseCtx.fillStyle='#101b30';poseCtx.fillRect(0,0,poseCanvas.width,poseCanvas.height);poseCtx.fillStyle='#dce6ff';poseCtx.font='24px sans-serif';poseCtx.fillText('Load Phase 6 pose JSON to preview motion',24,48);}

// Phase 8: manually place a reusable 2D joint rig over a character image.
const rigCanvas=$('characterRigCanvas');
const rigCtx=rigCanvas?.getContext('2d');
const rigJointDefs=[['head',.50,.12],['neck',.50,.23],['leftShoulder',.39,.29],['rightShoulder',.61,.29],['leftElbow',.31,.43],['rightElbow',.69,.43],['leftWrist',.25,.57],['rightWrist',.75,.57],['leftHip',.44,.55],['rightHip',.56,.55],['leftKnee',.43,.74],['rightKnee',.57,.74],['leftAnkle',.42,.94],['rightAnkle',.58,.94]];
const rigLinks=[['head','neck'],['neck','leftShoulder'],['neck','rightShoulder'],['leftShoulder','leftElbow'],['leftElbow','leftWrist'],['rightShoulder','rightElbow'],['rightElbow','rightWrist'],['neck','leftHip'],['neck','rightHip'],['leftHip','rightHip'],['leftHip','leftKnee'],['leftKnee','leftAnkle'],['rightHip','rightKnee'],['rightKnee','rightAnkle']];
let rigCharacter=null,rigImage=null,rigImageBox=null,dragRigJoint=null;
function getRigCharacter(){return characters.find(c=>c.id===$('rigCharacterSelect')?.value)||null;}
function defaultRig(){return Object.fromEntries(rigJointDefs.map(([n,x,y])=>[n,{x,y}]));}
function refreshRigCharacters(){const sel=$('rigCharacterSelect');if(!sel)return;const old=sel.value;sel.innerHTML='';characters.forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.name||'Character';sel.append(o);});if(characters.some(c=>c.id===old))sel.value=old;loadRigCharacter();}
function loadRigCharacter(){rigCharacter=getRigCharacter();if(!rigCtx)return;if(!rigCharacter){rigImage=null;$('rigStatus').textContent='Upload a character image first.';drawCharacterRig();return;}if(!rigCharacter.rig)rigCharacter.rig=defaultRig();rigImage=new Image();rigImage.onload=drawCharacterRig;rigImage.onerror=()=>{$('rigStatus').textContent='Could not load this character image.';};rigImage.src=rigCharacter.cutoutSrc||rigCharacter.src;$('rigStatus').textContent=`Editing rig: ${rigCharacter.name||'Character'} · drag the joint dots to align them with the body.`;}
function rigCanvasPoint(j){return {x:rigImageBox.x+j.x*rigImageBox.w,y:rigImageBox.y+j.y*rigImageBox.h};}
function drawCharacterRig(){if(!rigCtx)return;const w=rigCanvas.width,h=rigCanvas.height;rigCtx.clearRect(0,0,w,h);rigCtx.fillStyle='#080e1b';rigCtx.fillRect(0,0,w,h);rigImageBox=null;if(!rigImage){rigCtx.fillStyle='#dce6ff';rigCtx.font='22px sans-serif';rigCtx.fillText('Upload and select a character image',24,45);return;}const scale=Math.min((w-80)/rigImage.width,(h-50)/rigImage.height);const iw=rigImage.width*scale,ih=rigImage.height*scale;rigImageBox={x:(w-iw)/2,y:(h-ih)/2,w:iw,h:ih};rigCtx.drawImage(rigImage,rigImageBox.x,rigImageBox.y,iw,ih);const pts=rigCharacter.rig||defaultRig();rigCtx.lineWidth=7;rigCtx.lineCap='round';rigCtx.strokeStyle='rgba(120,165,255,.9)';for(const [a,b] of rigLinks){const p=rigCanvasPoint(pts[a]),q=rigCanvasPoint(pts[b]);rigCtx.beginPath();rigCtx.moveTo(p.x,p.y);rigCtx.lineTo(q.x,q.y);rigCtx.stroke();}for(const [name] of rigJointDefs){const p=rigCanvasPoint(pts[name]);rigCtx.beginPath();rigCtx.arc(p.x,p.y,10,0,Math.PI*2);rigCtx.fillStyle='#ffd37a';rigCtx.fill();rigCtx.strokeStyle='#18223a';rigCtx.lineWidth=3;rigCtx.stroke();rigCtx.fillStyle='#fff';rigCtx.font='12px sans-serif';rigCtx.fillText(name,p.x+12,p.y-9);}}
function pointerRigPos(e){const r=rigCanvas.getBoundingClientRect();return {x:(e.clientX-r.left)*rigCanvas.width/r.width,y:(e.clientY-r.top)*rigCanvas.height/r.height};}
$('rigCharacterSelect')?.addEventListener('change',loadRigCharacter);
$('segmentCharacterBtn')?.addEventListener('click',async()=>{
  if(!rigCharacter||!rigCharacter.src){$('rigStatus').textContent='Select a character image first.';return;}
  const btn=$('segmentCharacterBtn');btn.disabled=true;btn.textContent='Extracting…';$('rigStatus').textContent='Running local OpenCV foreground extraction…';
  try{
    const blob=await (await fetch(rigCharacter.src)).blob();
    const form=new FormData();form.append('image',blob,`${rigCharacter.name||'character'}.png`);
    const response=await fetch('http://127.0.0.1:8000/api/segment-character',{method:'POST',body:form});
    if(!response.ok){let detail=`HTTP ${response.status}`;try{detail=(await response.json()).detail||detail;}catch{}throw new Error(detail);}
    const png=await response.blob();const reader=new FileReader();
    reader.onload=()=>{rigCharacter.cutoutSrc=reader.result;rigImage=new Image();rigImage.onload=()=>{drawCharacterRig();saveProject();$('rigStatus').textContent='Foreground cutout created and saved. The whole subject is one layer; limbs are not separated yet.';};rigImage.src=reader.result;};reader.readAsDataURL(png);
  }catch(err){$('rigStatus').textContent=`Foreground extraction failed: ${err.message}. Start the local backend and install its requirements.`;}
  finally{btn.disabled=false;btn.textContent='Extract character foreground';}
});
$('resetRigBtn')?.addEventListener('click',()=>{if(!rigCharacter)return;rigCharacter.rig=defaultRig();drawCharacterRig();$('rigStatus').textContent='Joint positions reset. Drag them into place, then save.';});
$('saveRigBtn')?.addEventListener('click',()=>{if(!rigCharacter)return;saveProject();$('rigStatus').textContent=`Rig saved with ${rigJointDefs.length} joints for ${rigCharacter.name||'Character'}.`});
$('exportRigBtn')?.addEventListener('click',()=>{if(!rigCharacter)return;const payload={format:'storysoul.character-rig.v1',characterId:rigCharacter.id,characterName:rigCharacter.name||'Character',imageWidth:rigImage?.naturalWidth||null,imageHeight:rigImage?.naturalHeight||null,coordinateSpace:'normalized image coordinates (0..1)',joints:rigCharacter.rig||defaultRig(),links:rigLinks};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`${(rigCharacter.name||'character').replace(/[^a-z0-9-_]/gi,'_')}_rig.json`;a.click();URL.revokeObjectURL(url);});
rigCanvas?.addEventListener('pointerdown',e=>{if(!rigCharacter||!rigImageBox)return;const p=pointerRigPos(e),pts=rigCharacter.rig||defaultRig();let best=null,dist=24;for(const [name] of rigJointDefs){const q=rigCanvasPoint(pts[name]),d=Math.hypot(p.x-q.x,p.y-q.y);if(d<dist){best=name;dist=d;}}if(best){dragRigJoint=best;rigCanvas.setPointerCapture(e.pointerId);}});
rigCanvas?.addEventListener('pointermove',e=>{if(!dragRigJoint||!rigCharacter||!rigImageBox)return;const p=pointerRigPos(e);rigCharacter.rig=rigCharacter.rig||defaultRig();rigCharacter.rig[dragRigJoint]={x:Math.max(0,Math.min(1,(p.x-rigImageBox.x)/rigImageBox.w)),y:Math.max(0,Math.min(1,(p.y-rigImageBox.y)/rigImageBox.h))};drawCharacterRig();});
rigCanvas?.addEventListener('pointerup',()=>{dragRigJoint=null;});rigCanvas?.addEventListener('pointercancel',()=>{dragRigJoint=null;});
const originalRenderCharacters=renderCharacters;renderCharacters=function(){originalRenderCharacters();refreshRigCharacters();};
refreshRigCharacters();


// Phase 10: user-guided polygon masks that export independently movable PNG layers.
const layerCanvas=$('bodyLayerCanvas');
const layerCtx=layerCanvas?.getContext('2d');
let layerImage=null, layerImageBox=null, layerPoints=[];
function selectedLayerCharacter(){return characters.find(c=>c.id===$('layerCharacterSelect')?.value)||null;}
function refreshLayerCharacters(){const sel=$('layerCharacterSelect');if(!sel)return;const old=sel.value;sel.innerHTML='';characters.forEach(ch=>{const o=document.createElement('option');o.value=ch.id;o.textContent=ch.name||'Character';sel.append(o);});if(characters.some(c=>c.id===old))sel.value=old;loadLayerCharacter();}
function loadLayerCharacter(){const ch=selectedLayerCharacter();layerPoints=[];if(!ch){layerImage=null;drawLayerCanvas();renderBodyLayers();return;}layerImage=new Image();layerImage.onload=drawLayerCanvas;layerImage.onerror=()=>{$('bodyLayerStatus').textContent='Could not load selected character image.';};layerImage.src=ch.cutoutSrc||ch.src;renderBodyLayers();}
function drawLayerCanvas(){if(!layerCtx)return;const w=layerCanvas.width,h=layerCanvas.height;layerCtx.clearRect(0,0,w,h);layerCtx.fillStyle='#080e1b';layerCtx.fillRect(0,0,w,h);layerImageBox=null;if(!layerImage){layerCtx.fillStyle='#dce6ff';layerCtx.font='22px sans-serif';layerCtx.fillText('Select or upload a character image',24,45);return;}const scale=Math.min((w-60)/layerImage.width,(h-50)/layerImage.height),iw=layerImage.width*scale,ih=layerImage.height*scale;layerImageBox={x:(w-iw)/2,y:(h-ih)/2,w:iw,h:ih};layerCtx.drawImage(layerImage,layerImageBox.x,layerImageBox.y,iw,ih);if(layerPoints.length){layerCtx.beginPath();layerPoints.forEach((pt,i)=>{const x=layerImageBox.x+pt.x*layerImageBox.w,y=layerImageBox.y+pt.y*layerImageBox.h;i?layerCtx.lineTo(x,y):layerCtx.moveTo(x,y);});layerCtx.strokeStyle='#ffd37a';layerCtx.lineWidth=3;layerCtx.stroke();layerPoints.forEach((pt,i)=>{const x=layerImageBox.x+pt.x*layerImageBox.w,y=layerImageBox.y+pt.y*layerImageBox.h;layerCtx.beginPath();layerCtx.arc(x,y,5,0,Math.PI*2);layerCtx.fillStyle=i===0?'#58e0b5':'#ffd37a';layerCtx.fill();});}}
function layerPointer(e){const r=layerCanvas.getBoundingClientRect();return{x:(e.clientX-r.left)*layerCanvas.width/r.width,y:(e.clientY-r.top)*layerCanvas.height/r.height};}
function renderBodyLayers(){const ch=selectedLayerCharacter(),box=$('bodyLayerList');if(!box)return;const layers=ch?.partLayers||[];box.classList.toggle('empty',!layers.length);box.innerHTML='';if(!layers.length){box.textContent='No body-part layers created.';return;}layers.forEach((layer,i)=>{const row=document.createElement('div');row.className='action-beat';const label=document.createElement('span');label.textContent=`${layer.name} · transparent PNG`;const dl=document.createElement('button');dl.className='button secondary';dl.textContent='Download';dl.addEventListener('click',()=>downloadBodyLayer(layer));const del=document.createElement('button');del.className='mini-delete';del.textContent='Delete';del.addEventListener('click',()=>{ch.partLayers.splice(i,1);saveProject();renderBodyLayers();});row.append(label,dl,del);box.append(row);});}
function downloadBodyLayer(layer){const a=document.createElement('a');a.href=layer.dataUrl;a.download=`${(selectedLayerCharacter()?.name||'character').replace(/[^a-z0-9-_]/gi,'_')}_${layer.name.replace(/[^a-z0-9-_]/gi,'_')}.png`;a.click();}
layerCanvas?.addEventListener('pointerdown',e=>{if(!layerImage||!layerImageBox)return;const p=layerPointer(e);if(p.x<layerImageBox.x||p.x>layerImageBox.x+layerImageBox.w||p.y<layerImageBox.y||p.y>layerImageBox.y+layerImageBox.h)return;const norm={x:(p.x-layerImageBox.x)/layerImageBox.w,y:(p.y-layerImageBox.y)/layerImageBox.h};if(layerPoints.length>=3){const first=layerPoints[0],d=Math.hypot((norm.x-first.x)*layerImageBox.w,(norm.y-first.y)*layerImageBox.h);if(d<16){$('bodyLayerStatus').textContent='Outline closed. Press Create PNG layer.';return;}}layerPoints.push(norm);drawLayerCanvas();$('bodyLayerStatus').textContent=`${layerPoints.length} outline points · add points around the selected ${$('bodyPartSelect').value}.`;});
$('undoLayerPointBtn')?.addEventListener('click',()=>{layerPoints.pop();drawLayerCanvas();});
$('clearLayerPointsBtn')?.addEventListener('click',()=>{layerPoints=[];drawLayerCanvas();$('bodyLayerStatus').textContent='Outline cleared.';});
$('saveBodyLayerBtn')?.addEventListener('click',()=>{const ch=selectedLayerCharacter();if(!ch||!layerImage){alert('Select a character first.');return;}if(layerPoints.length<3){alert('Add at least 3 points around the body part.');return;}const out=document.createElement('canvas');out.width=layerImage.naturalWidth;out.height=layerImage.naturalHeight;const ctx=out.getContext('2d');ctx.save();ctx.beginPath();layerPoints.forEach((pt,i)=>{const x=pt.x*out.width,y=pt.y*out.height;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.closePath();ctx.clip();ctx.drawImage(layerImage,0,0,out.width,out.height);ctx.restore();const dataUrl=out.toDataURL('image/png');ch.partLayers=ch.partLayers||[];const name=$('bodyPartSelect').value;ch.partLayers.push({name,dataUrl,width:out.width,height:out.height,mask:layerPoints.map(pt=>({...pt}))});saveProject();renderBodyLayers();layerPoints=[];drawLayerCanvas();$('bodyLayerStatus').textContent=`Created ${name} PNG layer (${out.width} × ${out.height}). Download it below.`;});
$('layerCharacterSelect')?.addEventListener('change',loadLayerCharacter);
const priorRenderCharacters=renderCharacters;renderCharacters=function(){priorRenderCharacters();refreshLayerCharacters();};


// Phase 11: local rigid-layer 2D articulation preview.
const deformCanvas=$('deformCanvas'), deformCtx=deformCanvas?.getContext('2d');
let deformCharacter=null, deformLayers=[], deformImages=[], deformAngles={}, deformTimer=null, deformTick=0;
function selectedDeformCharacter(){return characters.find(c=>c.id===$('deformCharacterSelect')?.value)||null;}
function refreshDeformCharacters(){const sel=$('deformCharacterSelect');if(!sel)return;const old=sel.value;sel.innerHTML='';characters.forEach(ch=>{const o=document.createElement('option');o.value=ch.id;o.textContent=ch.name||'Character';sel.append(o);});if(characters.some(c=>c.id===old))sel.value=old;loadDeformCharacter();}
function loadDeformCharacter(){stopDeform();deformCharacter=selectedDeformCharacter();deformLayers=deformCharacter?.partLayers||[];deformImages=[];deformAngles={};if(!deformCharacter||!deformLayers.length){$('deformControls').classList.add('empty');$('deformControls').textContent='No saved PNG layers. Create them in Phase 10 first.';drawDeform();return;}
  $('deformControls').classList.remove('empty');$('deformControls').innerHTML='';deformLayers.forEach((layer,i)=>{deformAngles[i]=0;const row=document.createElement('div');row.className='action-beat';const label=document.createElement('label');label.style.flex='1';label.textContent=`${layer.name} · Rotation `;const value=document.createElement('span');value.textContent='0°';const slider=document.createElement('input');slider.type='range';slider.min='-90';slider.max='90';slider.step='1';slider.value='0';slider.style.width='min(280px,45%)';slider.addEventListener('input',()=>{deformAngles[i]=Number(slider.value);value.textContent=`${slider.value}°`;drawDeform();});label.append(slider,value);row.append(label);$('deformControls').append(row);
    const img=new Image();img.onload=drawDeform;img.src=layer.dataUrl;deformImages[i]=img;
  });drawDeform();$('deformStatus').textContent=`Loaded ${deformLayers.length} body-part layer(s). Adjust the rotation sliders to pose the cutouts.`;
}
function drawDeform(){if(!deformCtx)return;const w=deformCanvas.width,h=deformCanvas.height;deformCtx.clearRect(0,0,w,h);deformCtx.fillStyle='#080e1b';deformCtx.fillRect(0,0,w,h);if(!deformLayers.length){deformCtx.fillStyle='#dce6ff';deformCtx.font='22px sans-serif';deformCtx.fillText('Create Phase 10 body-part layers first',24,48);return;}
  const iw=deformLayers[0].width||900,ih=deformLayers[0].height||650,scale=Math.min((w-60)/iw,(h-40)/ih),dw=iw*scale,dh=ih*scale,ox=(w-dw)/2,oy=(h-dh)/2;
  // Render each same-sized transparent PNG around the centroid of its polygon mask.
  deformLayers.forEach((layer,i)=>{const img=deformImages[i];if(!img?.complete||!img.naturalWidth)return;const mask=layer.mask||[];let cx=.5,cy=.5;if(mask.length){cx=mask.reduce((a,p)=>a+p.x,0)/mask.length;cy=mask.reduce((a,p)=>a+p.y,0)/mask.length;}
    const px=ox+cx*dw,py=oy+cy*dh;deformCtx.save();deformCtx.translate(px,py);deformCtx.rotate((deformAngles[i]||0)*Math.PI/180);deformCtx.drawImage(img,-cx*dw,-cy*dh,dw,dh);deformCtx.restore();
  });
  deformCtx.fillStyle='rgba(220,230,255,.75)';deformCtx.font='13px sans-serif';deformCtx.fillText('Rigid 2D layer preview · pivots estimated from mask polygon center',16,h-14);
}
function stopDeform(){if(deformTimer){clearInterval(deformTimer);deformTimer=null;}if($('playDeformBtn'))$('playDeformBtn').textContent='▶ Preview movement';}
$('deformCharacterSelect')?.addEventListener('change',loadDeformCharacter);
$('resetDeformBtn')?.addEventListener('click',()=>{stopDeform();Object.keys(deformAngles).forEach(k=>deformAngles[k]=0);$('deformControls')?.querySelectorAll('input[type=range]').forEach(el=>{el.value='0';const v=el.parentElement.querySelector('span');if(v)v.textContent='0°';});drawDeform();});
$('playDeformBtn')?.addEventListener('click',()=>{if(!deformLayers.length)return;if(deformTimer){stopDeform();return;}$('playDeformBtn').textContent='Ⅱ Stop preview';deformTick=0;deformTimer=setInterval(()=>{deformTick+=.08;deformLayers.forEach((layer,i)=>{const amp=/arm|forearm|hand/i.test(layer.name)?32:/leg|thigh|foot/i.test(layer.name)?24:/head/i.test(layer.name)?7:3;deformAngles[i]=Math.sin(deformTick+(i*.7))*amp;});$('deformControls')?.querySelectorAll('input[type=range]').forEach((el,i)=>{el.value=String(Math.round(deformAngles[i]||0));const v=el.parentElement.querySelector('span');if(v)v.textContent=`${el.value}°`;});drawDeform();},50);});
$('exportDeformBtn')?.addEventListener('click',()=>{if(!deformLayers.length)return;drawDeform();const a=document.createElement('a');a.href=deformCanvas.toDataURL('image/png');a.download=`${(deformCharacter?.name||'character').replace(/[^a-z0-9-_]/gi,'_')}_deformed_pose.png`;a.click();});
const previousRenderForDeform=renderCharacters;renderCharacters=function(){previousRenderForDeform();refreshDeformCharacters();};refreshDeformCharacters();

// Phase 12: interactive two-bone inverse kinematics demonstrator.
(()=>{
 const canvas=$('ikCanvas'),ctx=canvas?.getContext('2d'); if(!canvas||!ctx)return;
 const state={limb:'arm',target:{x:650,y:230},drag:false,elbow:{x:0,y:0},root:{x:0,y:0},lengths:[175,155]};
 const configs={arm:{root:{x:330,y:190},target:{x:620,y:300},lengths:[180,160],labels:['Shoulder','Elbow','Hand']},leg:{root:{x:420,y:210},target:{x:650,y:490},lengths:[190,180],labels:['Hip','Knee','Foot']}};
 function solve(root,target,l1,l2){let dx=target.x-root.x,dy=target.y-root.y,d=Math.hypot(dx,dy)||.001;const min=Math.abs(l1-l2)+.001,max=l1+l2-.001,clamped=Math.max(min,Math.min(max,d));const ux=dx/d,uy=dy/d,px=-uy,py=ux;const along=(l1*l1-l2*l2+clamped*clamped)/(2*clamped);const height=Math.sqrt(Math.max(0,l1*l1-along*along));const sign=state.limb==='arm'?-1:1;return{x:root.x+ux*along+px*height*sign,y:root.y+uy*along+py*height*sign,reachable:d<=max&&d>=min,clampedTarget:{x:root.x+ux*clamped,y:root.y+uy*clamped}};}
 function update(){const c=configs[state.limb];state.root={...c.root};const r=solve(state.root,state.target,...c.lengths);state.elbow={x:r.x,y:r.y};draw(r,c);$('ikStatus').textContent=`${c.labels[0]} → ${c.labels[1]} → ${c.labels[2]} · ${r.reachable?'Target reachable':'Target outside limb reach; solver clamps the joint chain'}. Segment lengths: ${c.lengths[0]}px + ${c.lengths[1]}px.`;}
 function draw(r,c){ctx.clearRect(0,0,900,600);ctx.fillStyle='#080e1b';ctx.fillRect(0,0,900,600);ctx.strokeStyle='rgba(180,200,235,.12)';ctx.lineWidth=1;for(let x=30;x<900;x+=30){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,600);ctx.stroke();}for(let y=30;y<600;y+=30){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(900,y);ctx.stroke();}
 ctx.strokeStyle='#8aa0c8';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(state.root.x,state.root.y);ctx.lineTo(state.elbow.x,state.elbow.y);ctx.lineTo(r.clampedTarget.x,r.clampedTarget.y);ctx.stroke();
 [[state.root,'#62a8ff',c.labels[0]],[state.elbow,'#ffc66d',c.labels[1]],[state.target,'#55e0ad',c.labels[2]]].forEach(([p,color,label])=>{ctx.beginPath();ctx.arc(p.x,p.y,10,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.fillStyle='#e8efff';ctx.font='14px sans-serif';ctx.fillText(label,p.x+14,p.y-12);});
 ctx.setLineDash([6,6]);ctx.strokeStyle='rgba(85,224,173,.45)';ctx.beginPath();ctx.moveTo(state.root.x,state.root.y);ctx.lineTo(state.target.x,state.target.y);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#b9c8e6';ctx.font='13px sans-serif';ctx.fillText('Drag the green target • 2D two-bone IK',18,26);
 }
 function pointer(e){const b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)*canvas.width/b.width,y:(e.clientY-b.top)*canvas.height/b.height};}
 canvas.addEventListener('pointerdown',e=>{const p=pointer(e);if(Math.hypot(p.x-state.target.x,p.y-state.target.y)<32){state.drag=true;canvas.setPointerCapture(e.pointerId);}});
 canvas.addEventListener('pointermove',e=>{if(!state.drag)return;const p=pointer(e);state.target={x:Math.max(20,Math.min(880,p.x)),y:Math.max(40,Math.min(570,p.y))};update();});
 canvas.addEventListener('pointerup',()=>state.drag=false);canvas.addEventListener('pointercancel',()=>state.drag=false);
 $('ikLimbSelect')?.addEventListener('change',()=>{state.limb=$('ikLimbSelect').value;state.target={...configs[state.limb].target};update();});
 $('ikResetBtn')?.addEventListener('click',()=>{state.target={...configs[state.limb].target};update();});
 $('ikExportBtn')?.addEventListener('click',()=>{const c=configs[state.limb],r=solve(state.root,state.target,...c.lengths);const data={format:'storysoul-ik-pose-v1',limb:state.limb,root:state.root,joints:{middle:state.elbow,endEffector:state.target},segmentLengths:c.lengths,targetReachable:r.reachable,createdAt:new Date().toISOString(),note:'2D two-bone IK skeleton data; not bound to character image layers.'};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`storysoul_${state.limb}_ik_pose.json`;a.click();URL.revokeObjectURL(url);});
 update();
})();


// Phase 13: bind manually cut transparent layers to manually placed skeleton pivots.
const bindCanvas=$('bindingCanvas'), bindCtx=bindCanvas?.getContext('2d');
let bindCharacter=null, bindImages=[], bindAngles={};
const bindJointMap={
 'Head':'head','Torso':'neck','Left upper arm':'leftShoulder','Left forearm':'leftElbow','Left hand':'leftWrist',
 'Right upper arm':'rightShoulder','Right forearm':'rightElbow','Right hand':'rightWrist',
 'Left thigh':'leftHip','Left lower leg':'leftKnee','Left foot':'leftAnkle',
 'Right thigh':'rightHip','Right lower leg':'rightKnee','Right foot':'rightAnkle','Other':'neck'
};
function bindSelectCharacter(){return characters.find(c=>c.id===$('bindingCharacter')?.value)||null;}
function refreshBindingCharacters(){const sel=$('bindingCharacter');if(!sel)return;const old=sel.value;sel.innerHTML='';characters.forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.name||'Character';sel.append(o);});if(characters.some(c=>c.id===old))sel.value=old;loadBindingCharacter();}
function bindingRig(){return bindCharacter?.rig||defaultRig();}
function loadBindingCharacter(){bindCharacter=bindSelectCharacter();bindImages=[];if(!bindCharacter){renderBindingControls();drawBinding();return;}const layers=bindCharacter.partLayers||[];layers.forEach((layer,i)=>{const im=new Image();im.onload=drawBinding;im.src=layer.dataUrl;bindImages[i]={layer,img:im};if(!bindCharacter.layerBindings)bindCharacter.layerBindings={};if(!bindCharacter.layerBindings[layer.name])bindCharacter.layerBindings[layer.name]={joint:bindJointMap[layer.name]||'neck',angle:0};});renderBindingControls();drawBinding();}
function bindingBox(){const w=bindCanvas.width,h=bindCanvas.height,src=bindCharacter?.cutoutSrc||bindCharacter?.src;const im=bindCharacter?bindImages.find(x=>x?.img?.complete)?.img:null;const iw=im?.naturalWidth||bindCharacter?.imageWidth||900,ih=im?.naturalHeight||bindCharacter?.imageHeight||650;const sc=Math.min((w-60)/iw,(h-50)/ih);return{x:(w-iw*sc)/2,y:(h-ih*sc)/2,w:iw*sc,h:ih*sc,scale:sc};}
function drawBinding(){if(!bindCtx)return;const c=bindCanvas;bindCtx.clearRect(0,0,c.width,c.height);bindCtx.fillStyle='#080e1b';bindCtx.fillRect(0,0,c.width,c.height);if(!bindCharacter){bindCtx.fillStyle='#dce6ff';bindCtx.font='20px sans-serif';bindCtx.fillText('Add a character and create body-part PNG layers',20,40);return;}const layers=bindCharacter.partLayers||[];if(!layers.length){bindCtx.fillStyle='#dce6ff';bindCtx.font='18px sans-serif';bindCtx.fillText('No saved body-part PNG layers found',20,40);return;}const first=bindImages.find(x=>x?.img?.complete)?.img;if(!first)return;const b=bindingBox();
 // Base character is shown faintly to reveal cutout alignment and gaps.
 const baseSrc=bindCharacter.cutoutSrc||bindCharacter.src; if(drawBinding.baseSrc!==baseSrc){drawBinding.baseSrc=baseSrc;drawBinding.baseImg=new Image();drawBinding.baseImg.onload=()=>drawBinding();drawBinding.baseImg.src=baseSrc;}
 if(drawBinding.baseImg?.complete&&drawBinding.baseImg.naturalWidth){bindCtx.globalAlpha=.28;bindCtx.drawImage(drawBinding.baseImg,b.x,b.y,b.w,b.h);bindCtx.globalAlpha=1;}
 layers.forEach((layer,i)=>{const entry=bindImages[i];if(!entry?.img?.complete)return;const binding=bindCharacter.layerBindings?.[layer.name]||{joint:bindJointMap[layer.name]||'neck',angle:0};const joint=bindingRig()[binding.joint]||{x:.5,y:.5};const px=b.x+joint.x*b.w,py=b.y+joint.y*b.h;bindCtx.save();bindCtx.translate(px,py);bindCtx.rotate((Number(binding.angle)||0)*Math.PI/180);bindCtx.drawImage(entry.img,b.x-px,b.y-py,b.w,b.h);bindCtx.restore();});
 bindCtx.fillStyle='#ffd37a';Object.entries(bindingRig()).forEach(([name,p])=>{const x=b.x+p.x*b.w,y=b.y+p.y*b.h;bindCtx.beginPath();bindCtx.arc(x,y,5,0,Math.PI*2);bindCtx.fill();});}
function renderBindingControls(){const box=$('bindingControls');if(!box)return;box.innerHTML='';const layers=bindCharacter?.partLayers||[];box.classList.toggle('empty',!layers.length);if(!layers.length){box.textContent='No layers available. Create transparent PNG layers in Phase 10.';return;}layers.forEach(layer=>{const row=document.createElement('div');row.className='binding-row';const title=document.createElement('strong');title.textContent=layer.name;const select=document.createElement('select');select.className='rig-select';Object.keys(bindingRig()).forEach(j=>{const o=document.createElement('option');o.value=j;o.textContent=j;o.selected=(bindCharacter.layerBindings[layer.name]?.joint||bindJointMap[layer.name]||'neck')===j;select.append(o);});select.addEventListener('change',()=>{bindCharacter.layerBindings[layer.name].joint=select.value;drawBinding();});const range=document.createElement('input');range.type='range';range.min='-180';range.max='180';range.value=bindCharacter.layerBindings[layer.name]?.angle||0;range.addEventListener('input',()=>{bindCharacter.layerBindings[layer.name].angle=Number(range.value);value.textContent=`${range.value}°`;drawBinding();});const value=document.createElement('span');value.textContent=`${range.value}°`;row.append(title,select,range,value);box.append(row);});}
$('bindingCharacter')?.addEventListener('change',loadBindingCharacter);
$('bindingSave')?.addEventListener('click',()=>{if(!bindCharacter)return;saveProject();$('bindingStatus').textContent=`Saved ${Object.keys(bindCharacter.layerBindings||{}).length} layer-to-joint bindings for ${bindCharacter.name||'Character'}.`;});
$('bindingReset')?.addEventListener('click',()=>{if(!bindCharacter)return;Object.values(bindCharacter.layerBindings||{}).forEach(v=>v.angle=0);renderBindingControls();drawBinding();});
$('bindingExport')?.addEventListener('click',()=>{if(!bindCharacter)return;const payload={format:'storysoul.rig-binding.v1',characterId:bindCharacter.id,characterName:bindCharacter.name||'Character',coordinateSpace:'normalized image coordinates',bindings:bindCharacter.layerBindings||{},note:'Manual rigid-layer pivot binding; no mesh deformation or automatic motion transfer.'};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='storysoul_rig_bindings.json';a.click();URL.revokeObjectURL(url);});


window.addEventListener('load',()=>refreshBindingCharacters());


// Phase 14: procedural 2D animation cycles for manually bound rigid PNG layers.
const animCanvas=$('animCanvas'), animCtx=animCanvas?.getContext('2d');
let animCharacter=null, animLayerImages=[], animPlaying=false, animStart=0, animElapsed=0, animRaf=0;
const animJointMap={
 'Head':'head','Torso':'neck','Left upper arm':'leftShoulder','Left forearm':'leftElbow','Left hand':'leftWrist',
 'Right upper arm':'rightShoulder','Right forearm':'rightElbow','Right hand':'rightWrist',
 'Left thigh':'leftHip','Left lower leg':'leftKnee','Left foot':'leftAnkle',
 'Right thigh':'rightHip','Right lower leg':'rightKnee','Right foot':'rightAnkle','Other':'neck'
};
function animDuration(){return Number($('animDuration')?.value)||4;}
let animManualAngles={};
function animKeyframes(){return Array.isArray(animCharacter?.animationKeyframes)?animCharacter.animationKeyframes:[]}
function interpolatedAngles(time){const frames=[...animKeyframes()].sort((a,b)=>a.time-b.time);if(!frames.length)return null;if(time<=frames[0].time)return frames[0].angles||{};if(time>=frames[frames.length-1].time)return frames[frames.length-1].angles||{};let left=frames[0],right=frames[frames.length-1];for(let i=0;i<frames.length-1;i++){if(time>=frames[i].time&&time<=frames[i+1].time){left=frames[i];right=frames[i+1];break;}}const span=Math.max(.0001,right.time-left.time),u=(time-left.time)/span,out={};const names=new Set([...Object.keys(left.angles||{}),...Object.keys(right.angles||{})]);names.forEach(n=>{const a=Number(left.angles?.[n]??0),b=Number(right.angles?.[n]??a);out[n]=a+(b-a)*u;});return out;}
function animPhase(){return Math.max(0,Math.min(1,animElapsed/animDuration()));}
function animOffsets(name,t,preset){
 const s=Math.sin(t*Math.PI*2), c=Math.cos(t*Math.PI*2), side=name.startsWith('Left')?1:name.startsWith('Right')?-1:0;
 const arm=name.includes('arm')||name.includes('forearm')||name.includes('hand');
 const leg=name.includes('thigh')||name.includes('lower leg')||name.includes('foot');
 const head=name==='Head', torso=name==='Torso';
 let a=0;
 if(preset==='idle') a=torso?Math.sin(t*Math.PI*4)*1.8:head?Math.sin(t*Math.PI*2)*1.5:arm?side*Math.sin(t*Math.PI*2)*1.2:0;
 if(preset==='walk') a=arm?side*s*24:leg?side*s*28:torso?Math.abs(s)*2:head?Math.sin(t*Math.PI*4)*2:0;
 if(preset==='run') a=arm?side*s*42:leg?side*s*48:torso?Math.abs(s)*5:head?Math.sin(t*Math.PI*4)*3:0;
 if(preset==='wave') a=name==='Right upper arm'?-42+Math.sin(t*Math.PI*8)*18:name==='Right forearm'?-58+Math.sin(t*Math.PI*8)*24:arm&&side===1?-12:torso?Math.sin(t*Math.PI*2)*2:0;
 if(preset==='jump') a=arm?side*(-22+Math.sin(t*Math.PI*2)*8):leg?side*(18+Math.sin(t*Math.PI*2)*10):torso?Math.sin(t*Math.PI*2)*3:0;
 if(preset==='dance') a=arm?side*(28+Math.sin(t*Math.PI*4)*25):leg?side*Math.sin(t*Math.PI*4)*22:torso?Math.sin(t*Math.PI*4)*9:head?Math.sin(t*Math.PI*4)*7:0;
 return a;
}
function animBox(){const first=animLayerImages.find(x=>x?.img?.complete)?.img;const iw=first?.naturalWidth||animCharacter?.imageWidth||900,ih=first?.naturalHeight||animCharacter?.imageHeight||650;const sc=Math.min((animCanvas.width-60)/iw,(animCanvas.height-50)/ih);return{x:(animCanvas.width-iw*sc)/2,y:(animCanvas.height-ih*sc)/2,w:iw*sc,h:ih*sc};}
// Phase 16: lightweight procedural facial-expression overlay (preview only).
const faceDefaults={x:50,y:22,eyes:70,mouth:10,smile:0,brow:0,preset:'neutral'};
function faceConfig(){return {...faceDefaults,...(animCharacter?.faceSetup||{}),x:Number($('faceX')?.value??animCharacter?.faceSetup?.x??50),y:Number($('faceY')?.value??animCharacter?.faceSetup?.y??22),eyes:Number($('faceEyes')?.value??animCharacter?.faceSetup?.eyes??70),mouth:Number($('faceMouth')?.value??animCharacter?.faceSetup?.mouth??10),smile:Number($('faceSmile')?.value??animCharacter?.faceSetup?.smile??0),brow:Number($('faceBrow')?.value??animCharacter?.faceSetup?.brow??0),preset:$('facePreset')?.value||animCharacter?.faceSetup?.preset||'neutral'};}
function setFacePreset(name){const presets={neutral:[70,10,0,0],happy:[78,22,72,-4],sad:[55,16,-48,18],angry:[62,18,-12,-28],surprised:[100,78,0,0],laugh:[82,88,82,-3],cry:[48,25,-35,20]};const v=presets[name]||presets.neutral;[['faceEyes',v[0]],['faceMouth',v[1]],['faceSmile',v[2]],['faceBrow',v[3]]].forEach(([id,val])=>{if($(id))$(id).value=val;});}
function drawFaceOverlay(b){if(!animCharacter||!animCtx)return;const f=faceConfig();if(speechFrames.length&&speechAudioEl&&!speechAudioEl.paused){const sf=sampleSpeechFrame(speechAudioEl.currentTime);f.mouth=sf.mouth;f.viseme=sf.viseme;}const cx=b.x+f.x/100*b.w,cy=b.y+f.y/100*b.h;const scale=Math.max(0.45,Math.min(1.8,b.w/600)),eyeGap=17*scale,eyeW=7*scale,eyeH=(2+f.eyes/100*5)*scale,mouthW=(5+Math.abs(f.smile)*.12+f.mouth*.12)*scale,mouthH=(1+f.mouth*.12)*scale;animCtx.save();animCtx.lineCap='round';animCtx.strokeStyle='#24151a';animCtx.fillStyle='#24151a';animCtx.lineWidth=2.4*scale;
 // Eyes
 [-1,1].forEach(side=>{const ex=cx+side*eyeGap,ey=cy;animCtx.beginPath();animCtx.ellipse(ex,ey,eyeW,eyeH,0,0,Math.PI*2);animCtx.fill();animCtx.fillStyle='#fff';animCtx.beginPath();animCtx.arc(ex+side*1.5*scale,ey,Math.max(1,1.6*scale),0,Math.PI*2);animCtx.fill();animCtx.fillStyle='#24151a';});
 // Eyebrows
 [-1,1].forEach(side=>{const ex=cx+side*eyeGap,ey=cy-11*scale;animCtx.beginPath();animCtx.moveTo(ex-7*scale,ey+f.brow*.08*scale);animCtx.lineTo(ex+7*scale,ey-f.brow*.08*scale);animCtx.stroke();});
 // Mouth: smile bends up; negative smile bends down.
 const my=cy+17*scale;const v=f.viseme||'rest';const shape={rest:[.75,.35],closed:[.35,.25],wide:[1.25,.45],open:[.85,1.2],round:[.62,1.0],teeth:[1.0,.38],pucker:[.42,.65],mid:[.9,.72]}[v]||[.85,.7];animCtx.beginPath();if(f.mouth>45||['open','round','pucker','mid'].includes(v)){animCtx.ellipse(cx,my,mouthW*shape[0],Math.max(2,mouthH*shape[1]+(f.mouth>45?2*scale:0)),0,0,Math.PI*2);animCtx.fillStyle='#702b3a';animCtx.fill();if(v==='teeth'||v==='wide'){animCtx.fillStyle='#fff';animCtx.fillRect(cx-mouthW*.55,my-mouthH*.18,mouthW*1.1,Math.max(1,1.8*scale));}}else{animCtx.moveTo(cx-mouthW*shape[0],my);animCtx.quadraticCurveTo(cx,my+f.smile*.10*scale+mouthH*shape[1],cx+mouthW*shape[0],my);animCtx.stroke();}
 if(f.preset==='cry'){[-1,1].forEach(side=>{animCtx.fillStyle='#66bce9';animCtx.beginPath();animCtx.ellipse(cx+side*eyeGap,cy+9*scale,2.3*scale,5*scale,0,0,Math.PI*2);animCtx.fill();});}
 animCtx.restore();}
function loadFaceControls(){const f={...faceDefaults,...(animCharacter?.faceSetup||{})};[['faceX','x'],['faceY','y'],['faceEyes','eyes'],['faceMouth','mouth'],['faceSmile','smile'],['faceBrow','brow']].forEach(([id,key])=>{if($(id))$(id).value=f[key];});if($('facePreset'))$('facePreset').value=f.preset||'neutral';}
function drawAnimation(){if(!animCtx)return;const c=animCanvas;animCtx.clearRect(0,0,c.width,c.height);animCtx.fillStyle='#080e1b';animCtx.fillRect(0,0,c.width,c.height);
 if(!animCharacter){animCtx.fillStyle='#dce6ff';animCtx.font='18px sans-serif';animCtx.fillText('Select a character with saved PNG body layers',22,42);return;}
 const layers=animCharacter.partLayers||[];if(!layers.length){animCtx.fillStyle='#dce6ff';animCtx.font='18px sans-serif';animCtx.fillText('No body-part PNG layers. Create them in Phase 10 first.',22,42);return;}
 if(!animLayerImages.length||animLayerImages.length!==layers.length)return;
 const b=animBox(),rig=animCharacter.rig||defaultRig(),preset=$('animPreset')?.value||'idle',t=animElapsed/animDuration();
 const baseSrc=animCharacter.cutoutSrc||animCharacter.src;
 if(drawAnimation.baseSrc!==baseSrc){drawAnimation.baseSrc=baseSrc;drawAnimation.baseImg=new Image();drawAnimation.baseImg.onload=drawAnimation;drawAnimation.baseImg.src=baseSrc;}
 // A faint base image helps show the cutout alignment; hide it when playback is paused only if desired.
 if(drawAnimation.baseImg?.complete&&drawAnimation.baseImg.naturalWidth){animCtx.globalAlpha=.18;animCtx.drawImage(drawAnimation.baseImg,b.x,b.y,b.w,b.h);animCtx.globalAlpha=1;}
 layers.forEach((layer,i)=>{const im=animLayerImages[i]?.img;if(!im?.complete)return;const binding=animCharacter.layerBindings?.[layer.name]||{joint:animJointMap[layer.name]||'neck',angle:0};const joint=rig[binding.joint]||{x:.5,y:.5};const px=b.x+joint.x*b.w,py=b.y+joint.y*b.h;const custom=interpolatedAngles(animElapsed);const extra=custom?Number(custom[layer.name]||0):animOffsets(layer.name,t,preset);animCtx.save();animCtx.translate(px,py);animCtx.rotate(((Number(binding.angle)||0)+extra)*Math.PI/180);animCtx.drawImage(im,b.x-px,b.y-py,b.w,b.h);animCtx.restore();});
 animCtx.fillStyle='#ffd37a';Object.values(rig).forEach(p=>{animCtx.beginPath();animCtx.arc(b.x+p.x*b.w,b.y+p.y*b.h,3.5,0,Math.PI*2);animCtx.fill();});
 drawFaceOverlay(b);
}
function loadAnimCharacter(){const id=$('animCharacter')?.value;animCharacter=characters.find(c=>c.id===id)||null;animManualAngles={};animLayerImages=[];if(animCharacter){(animCharacter.partLayers||[]).forEach((layer,i)=>{const img=new Image();img.onload=drawAnimation;img.src=layer.dataUrl;animLayerImages[i]={img,layer};});const saved=animCharacter.animationSetup;if(saved){$('animPreset').value=saved.preset||'idle';$('animDuration').value=String(saved.duration||4);}}animElapsed=0;$('animScrubber').value=0;updateAnimTime();renderAnimLayerControls();renderAnimKeyframes();loadFaceControls();drawAnimation();}
function refreshAnimCharacters(){const sel=$('animCharacter');if(!sel)return;const old=sel.value;sel.innerHTML='';characters.forEach(ch=>{const o=document.createElement('option');o.value=ch.id;o.textContent=ch.name||'Character';sel.append(o);});if(characters.some(c=>c.id===old))sel.value=old;loadAnimCharacter();}
function updateAnimTime(){const d=animDuration();$('animScrubber').value=Math.round(animElapsed/d*1000);$('animTimeLabel').textContent=`${animElapsed.toFixed(2)} / ${d.toFixed(2)} sec`;}
function animTick(now){if(!animPlaying)return;if(!animStart)animStart=now-animElapsed*1000;animElapsed=((now-animStart)/1000)%animDuration();updateAnimTime();drawAnimation();animRaf=requestAnimationFrame(animTick);}
function stopAnim(){animPlaying=false;cancelAnimationFrame(animRaf);animStart=0;}
// Phase 15: editable, time-based keyframes for each rigid PNG layer.
function renderAnimLayerControls(){const box=$('animLayerControls');if(!box)return;box.innerHTML='';const layers=animCharacter?.partLayers||[];if(!layers.length){box.innerHTML='<div class="empty">Create body-part PNG layers first.</div>';return;}layers.forEach(layer=>{const row=document.createElement('div');row.className='binding-row';const label=document.createElement('strong');label.textContent=layer.name;const range=document.createElement('input');range.type='range';range.min='-180';range.max='180';range.step='1';range.value=animManualAngles[layer.name]??0;const value=document.createElement('span');value.textContent=`${range.value}°`;range.addEventListener('input',()=>{animManualAngles[layer.name]=Number(range.value);value.textContent=`${range.value}°`;drawAnimation();});row.append(label,range,value);box.append(row);});}
function renderAnimKeyframes(){const box=$('animKeyframeList');if(!box)return;box.innerHTML='';const frames=animKeyframes().slice().sort((a,b)=>a.time-b.time);if(!frames.length){box.innerHTML='<div class="empty">No custom keyframes yet. Add one at the current time.</div>';return;}frames.forEach((frame,index)=>{const row=document.createElement('div');row.className='action-beat';const info=document.createElement('span');info.textContent=`${index+1}. ${Number(frame.time).toFixed(2)}s · ${Object.keys(frame.angles||{}).length} layer angles`;const go=document.createElement('button');go.className='button secondary';go.textContent='Go';go.addEventListener('click',()=>{stopAnim();animElapsed=Math.max(0,Math.min(animDuration(),Number(frame.time)));updateAnimTime();const a=frame.angles||{};Object.keys(a).forEach(k=>animManualAngles[k]=a[k]);renderAnimLayerControls();drawAnimation();});const del=document.createElement('button');del.className='button secondary';del.textContent='Delete';del.addEventListener('click',()=>{animCharacter.animationKeyframes.splice(animCharacter.animationKeyframes.indexOf(frame),1);renderAnimKeyframes();drawAnimation();});row.append(info,go,del);box.append(row);});}
$('animAddKeyframe')?.addEventListener('click',()=>{if(!animCharacter?.partLayers?.length){$('animStatus').textContent='Select a character with body-part layers first.';return;}const angles={};(animCharacter.partLayers||[]).forEach(layer=>{angles[layer.name]=Number(animManualAngles[layer.name]||0);});if(!animCharacter.animationKeyframes)animCharacter.animationKeyframes=[];const frame={time:Number(animElapsed.toFixed(3)),angles};const at=animCharacter.animationKeyframes.findIndex(k=>Math.abs(k.time-frame.time)<.001);if(at>=0)animCharacter.animationKeyframes[at]=frame;else animCharacter.animationKeyframes.push(frame);animCharacter.animationKeyframes.sort((a,b)=>a.time-b.time);renderAnimKeyframes();drawAnimation();$('animStatus').textContent=`Keyframe added at ${frame.time.toFixed(2)} seconds.`;});
$('animClearKeyframes')?.addEventListener('click',()=>{if(!animCharacter)return;animCharacter.animationKeyframes=[];renderAnimKeyframes();drawAnimation();$('animStatus').textContent='Custom keyframes cleared.';});
$('animExportKeyframes')?.addEventListener('click',()=>{if(!animCharacter)return;const data={format:'storysoul.keyframes.v1',characterId:animCharacter.id,characterName:animCharacter.name||'Character',durationSeconds:animDuration(),interpolation:'linear angle interpolation',keyframes:animKeyframes(),note:'Rigid PNG layer pivot rotations only; not mesh/skin deformation or rendered video.'};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='storysoul_keyframes.json';a.click();URL.revokeObjectURL(url);});
$('animCharacter')?.addEventListener('change',loadAnimCharacter);
$('animPreset')?.addEventListener('change',()=>{drawAnimation();});
$('animDuration')?.addEventListener('change',()=>{animElapsed=Math.min(animElapsed,animDuration());updateAnimTime();drawAnimation();});
$('animPlay')?.addEventListener('click',()=>{if(!animCharacter?.partLayers?.length){$('animStatus').textContent='Create body-part PNG layers and select a character first.';return;}if(animPlaying)return;animPlaying=true;animStart=0;animRaf=requestAnimationFrame(animTick);$('animStatus').textContent='Playing procedural 2D layer animation.';});
$('animPause')?.addEventListener('click',()=>{stopAnim();$('animStatus').textContent='Paused.';});
$('animReset')?.addEventListener('click',()=>{stopAnim();animElapsed=0;updateAnimTime();drawAnimation();});
$('animScrubber')?.addEventListener('input',()=>{stopAnim();animElapsed=Number($('animScrubber').value)/1000*animDuration();updateAnimTime();drawAnimation();});
$('animSave')?.addEventListener('click',()=>{if(!animCharacter)return;animCharacter.animationSetup={preset:$('animPreset').value,duration:animDuration()};saveProject();$('animStatus').textContent=`Saved ${animCharacter.animationSetup.preset} setup for ${animCharacter.name||'Character'}.`;});
$('animExport')?.addEventListener('click',()=>{if(!animCharacter){$('animStatus').textContent='Select a character first.';return;}const payload={format:'storysoul.procedural-animation.v1',characterId:animCharacter.id,characterName:animCharacter.name||'Character',preset:$('animPreset').value,durationSeconds:animDuration(),bindings:animCharacter.layerBindings||{},motionModel:'procedural rigid-layer pivot rotation',note:'Animation recipe only. This JSON is not a rendered video; no mesh deformation or hidden-pixel reconstruction.'};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='storysoul_animation_setup.json';a.click();URL.revokeObjectURL(url);});
// Phase 16 facial controls
['faceX','faceY','faceEyes','faceMouth','faceSmile','faceBrow'].forEach(id=>$(id)?.addEventListener('input',drawAnimation));
$('facePreset')?.addEventListener('change',()=>{setFacePreset($('facePreset').value);drawAnimation();$('faceStatus').textContent=`Previewing ${$('facePreset').value} expression overlay.`;});
$('faceApply')?.addEventListener('click',()=>{drawAnimation();$('faceStatus').textContent='Expression overlay applied to the 2D preview.';});
$('faceSave')?.addEventListener('click',()=>{if(!animCharacter){$('faceStatus').textContent='Select a character first.';return;}const f=faceConfig();animCharacter.faceSetup=f;saveProject();$('faceStatus').textContent=`Saved ${f.preset} face setup for ${animCharacter.name||'Character'}.`;});
$('faceExport')?.addEventListener('click',()=>{if(!animCharacter){$('faceStatus').textContent='Select a character first.';return;}const payload={format:'storysoul.face-overlay.v1',characterId:animCharacter.id,characterName:animCharacter.name||'Character',face:faceConfig(),note:'Procedural 2D facial overlay settings only; does not modify source face pixels or provide AI facial animation/lip-sync.'};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='storysoul_face_setup.json';a.click();URL.revokeObjectURL(url);});
window.addEventListener('load',()=>refreshAnimCharacters());


// Phase 17: local audio-energy lip-sync approximation (not phoneme recognition).
const speechAudioEl=$('speechAudio');
let speechFrames=[],speechObjectUrl='',speechRaf=0,speechAudioBuffer=null,speechFrameStep=.04;
function sampleSpeechFrame(time){if(!speechFrames.length)return {mouth:10,viseme:'sil'};const i=Math.max(0,Math.min(speechFrames.length-1,Math.floor(time/speechFrameStep)));return speechFrames[i]||{mouth:10,viseme:'sil'};}
function updateSpeechScrubber(){if(!speechAudioEl||!Number.isFinite(speechAudioEl.duration)||speechAudioEl.duration<=0)return;$('speechScrubber').value=Math.round(speechAudioEl.currentTime/speechAudioEl.duration*1000);$('speechTime').textContent=`${speechAudioEl.currentTime.toFixed(2)} / ${speechAudioEl.duration.toFixed(2)} sec`;}
function speechPreviewTick(){if(!speechAudioEl||speechAudioEl.paused)return;updateSpeechScrubber();drawAnimation();speechRaf=requestAnimationFrame(speechPreviewTick);}
$('speechAudioInput')?.addEventListener('change',()=>{const file=$('speechAudioInput').files?.[0];if(!file)return;if(speechObjectUrl)URL.revokeObjectURL(speechObjectUrl);speechObjectUrl=URL.createObjectURL(file);speechAudioEl.src=speechObjectUrl;$('speechAudioName').textContent=file.name;speechFrames=[];$('speechAnalyze').disabled=false;$('speechTranscribe').disabled=false;$('speechBuildVisemes').disabled=false;speechWordTimings=[];$('speechPlayPreview').disabled=true;$('speechExport').disabled=true;$('speechStatus').textContent='Audio loaded. Press Analyze audio to create mouth-motion frames.';});
$('speechAnalyze')?.addEventListener('click',async()=>{const file=$('speechAudioInput')?.files?.[0];if(!file)return;try{$('speechAnalyze').disabled=true;$('speechStatus').textContent='Analyzing audio locally…';const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)throw new Error('This browser does not support Web Audio analysis.');const ctx=new Ctx();const buffer=await ctx.decodeAudioData(await file.arrayBuffer());speechAudioBuffer=buffer;const rate=buffer.sampleRate,step=Math.max(1,Math.floor(rate*.04));speechFrameStep=.04;const _unusedStep=step;/* audio energy pass retained for fallback */const channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i));speechFrames=[];for(let start=0;start<buffer.length;start+=step){let sum=0,count=0;for(const ch of channels){const end=Math.min(buffer.length,start+step);for(let j=start;j<end;j+=4){sum+=ch[j]*ch[j];count++;}}const rms=Math.sqrt(sum/Math.max(1,count));const mouth=Math.max(8,Math.min(100,Math.round(8+Math.pow(Math.min(1,rms*5),.72)*88)));const viseme=rms<.012?'sil':mouth<30?'closed':mouth<55?'mid':'open';speechFrames.push({time:Number((start/rate).toFixed(3)),mouth,viseme,energy:Number(rms.toFixed(5))});}await ctx.close();$('speechPlayPreview').disabled=false;$('speechExport').disabled=false;$('speechBuildVisemes').disabled=false;$('speechStatus').textContent=`Created ${speechFrames.length} audio-driven mouth frames (${buffer.duration.toFixed(2)} sec). This is a volume-based fallback. Enter the transcript and use Build transcript visemes for estimated mouth shapes.`;updateSpeechScrubber();drawAnimation();}catch(e){$('speechStatus').textContent=`Audio analysis failed: ${e.message}`;}finally{$('speechAnalyze').disabled=false;}});
// Phase 18: approximate transcript-to-viseme mapper (English + Telugu script).
function charViseme(ch){
 const c=ch.toLowerCase();
 if(/[\s,.;!?।]/u.test(c))return 'rest';
 if(/[bmp]|[పబమ]/u.test(c))return 'closed';
 if(/[fv]|[ఫవ]/u.test(c))return 'teeth';
 if(/[uūoō]|[ఉఊఒఓూ]/u.test(c))return 'round';
 if(/[aā]|[అఆా]/u.test(c))return 'open';
 if(/[iīeē]|[ఇఈఎఏెేిీ]/u.test(c))return 'wide';
 if(/[w]|[వ]/u.test(c))return 'pucker';
 return 'mid';
}
function buildTranscriptVisemes(){
 const raw=$('speechTranscript')?.value?.trim();if(!raw){$('speechStatus').textContent='Enter the spoken transcript first.';return;}
 const duration=speechAudioBuffer?.duration||speechAudioEl.duration||0;if(!duration){$('speechStatus').textContent='Load and analyze the audio first so its duration is known.';return;}
 const chars=Array.from(raw);const weights=chars.map(ch=>/\s/u.test(ch)?1.5:/[,.;!?।]/u.test(ch)?3:1);const total=weights.reduce((a,b)=>a+b,0);const step=.04;speechFrameStep=step;speechFrames=[];
 for(let t=0;t<duration;t+=step){const progress=t/duration*total;let acc=0,idx=0;for(;idx<weights.length-1;idx++){acc+=weights[idx];if(progress<acc)break;}const viseme=charViseme(chars[idx]);const mouth={rest:8,closed:12,teeth:38,wide:52,open:82,round:66,pucker:48,mid:58}[viseme]||40;speechFrames.push({time:Number(t.toFixed(3)),mouth,viseme,sourceChar:chars[idx]});}
 $('speechPlayPreview').disabled=false;$('speechExport').disabled=false;$('speechStatus').textContent=`Built ${speechFrames.length} estimated viseme frames for ${duration.toFixed(2)} sec. Timing is distributed across transcript characters, not measured from speech acoustics.`;updateSpeechScrubber();drawAnimation();
}

// Phase 19: local faster-whisper ASR with word timestamps. The model is self-hosted.
let speechWordTimings=[];
$('speechTranscribe')?.addEventListener('click',async()=>{
 const file=$('speechAudioInput')?.files?.[0];if(!file)return;
 try{ $('speechTranscribe').disabled=true;$('speechStatus').textContent='Transcribing on the local StorySoul backend…';
  const fd=new FormData();fd.append('audio',file);fd.append('language','auto');
  const response=await fetch('http://127.0.0.1:8000/api/transcribe-audio',{method:'POST',body:fd});
  const data=await response.json();if(!response.ok)throw new Error(data.detail||'Local transcription failed.');
  $('speechTranscript').value=data.transcript||'';speechWordTimings=Array.isArray(data.words)?data.words:[];
  $('speechStatus').textContent=`Recognized ${speechWordTimings.length} words · ${data.language||'unknown'} · ${data.duration_seconds||0}s. Build visemes to create a word-timed preview.`;
  $('speechBuildVisemes').disabled=!speechWordTimings.length;
 }catch(e){$('speechStatus').textContent=`Transcription unavailable: ${e.message}. Check the local backend and install the Whisper model files.`;}
 finally{$('speechTranscribe').disabled=false;}
});
function buildWordTimedVisemes(){
 const duration=speechAudioBuffer?.duration||speechAudioEl.duration||0;if(!duration||!speechWordTimings.length){buildTranscriptVisemes();return;}
 const step=.04;speechFrameStep=step;speechFrames=[];let wi=0;
 for(let t=0;t<duration;t+=step){while(wi<speechWordTimings.length-1&&t>speechWordTimings[wi].end)wi++;const w=speechWordTimings[wi];
  if(!w||t<w.start||t>w.end){speechFrames.push({time:Number(t.toFixed(3)),mouth:8,viseme:'rest'});continue;}
  const chars=Array.from((w.text||'').trim());const span=Math.max(.04,w.end-w.start);const ci=Math.min(chars.length-1,Math.floor(((t-w.start)/span)*Math.max(1,chars.length)));const ch=chars[Math.max(0,ci)]||'';const viseme=charViseme(ch);const mouth={rest:8,closed:12,teeth:38,wide:52,open:82,round:66,pucker:48,mid:58}[viseme]||40;
  speechFrames.push({time:Number(t.toFixed(3)),mouth,viseme,sourceChar:ch,word:w.text,wordStart:w.start,wordEnd:w.end});
 }
 $('speechPlayPreview').disabled=false;$('speechExport').disabled=false;$('speechStatus').textContent=`Built ${speechFrames.length} frames using ${speechWordTimings.length} ASR word timestamps. Viseme shapes inside each word are estimated, not phoneme-aligned.`;updateSpeechScrubber();drawAnimation();
}
$('speechBuildVisemes')?.addEventListener('click',()=>{if(speechWordTimings.length)buildWordTimedVisemes();else buildTranscriptVisemes();});
$('speechPlayPreview')?.addEventListener('click',async()=>{if(!speechFrames.length)return;try{await speechAudioEl.play();cancelAnimationFrame(speechRaf);speechPreviewTick();$('speechStatus').textContent='Playing audio with synchronized 2D mouth-opening preview.';}catch(e){$('speechStatus').textContent=`Playback could not start: ${e.message}`;}});
$('speechStopPreview')?.addEventListener('click',()=>{speechAudioEl?.pause();if(speechAudioEl)speechAudioEl.currentTime=0;cancelAnimationFrame(speechRaf);updateSpeechScrubber();drawAnimation();});
speechAudioEl?.addEventListener('timeupdate',()=>{updateSpeechScrubber();drawAnimation();});
speechAudioEl?.addEventListener('pause',()=>{cancelAnimationFrame(speechRaf);drawAnimation();});
speechAudioEl?.addEventListener('ended',()=>{cancelAnimationFrame(speechRaf);drawAnimation();});
$('speechScrubber')?.addEventListener('input',()=>{if(!speechAudioEl||!Number.isFinite(speechAudioEl.duration))return;speechAudioEl.currentTime=Number($('speechScrubber').value)/1000*speechAudioEl.duration;updateSpeechScrubber();drawAnimation();});
$('speechExport')?.addEventListener('click',()=>{if(!speechFrames.length)return;const payload={format:'storysoul.phoneme-viseme-estimate.v1',characterId:animCharacter?.id||null,audioFileName:$('speechAudioName').textContent,sampleIntervalSeconds:speechFrameStep,durationSeconds:speechAudioBuffer?.duration||speechAudioEl.duration||0,analysis:speechWordTimings.length?'Local faster-whisper ASR word timestamps; viseme sequence within each word is heuristic, not phoneme-aligned.':'Manual transcript timing distributed by text length; not ASR or phoneme alignment.',frames:speechFrames};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='storysoul_lipsync_motion.json';a.click();URL.revokeObjectURL(url);});
