
(function(){
"use strict";
const voices=[
  [
    "af_bella",
    "Bella — US female"
  ],
  [
    "af_kore",
    "Kore — US female"
  ],
  [
    "af_aoede",
    "Aoede — US female"
  ],
  [
    "af_sarah",
    "Sarah — US female"
  ],
  [
    "af_river",
    "River — US female"
  ],
  [
    "bf_isabella",
    "Isabella — UK female"
  ],
  [
    "af_heart",
    "Heart — US female"
  ],
  [
    "am_michael",
    "Michael — US male"
  ],
  [
    "am_fenrir",
    "Fenrir — US male · Suspense"
  ],
  [
    "am_eric",
    "Eric — US male"
  ],
  [
    "am_liam",
    "Liam — US male"
  ],
  [
    "am_onyx",
    "Onyx — US male · Low register"
  ],
  [
    "am_santa",
    "Santa — US male"
  ],
  [
    "bm_fable",
    "Fable — UK male"
  ],
  [
    "bm_lewis",
    "Lewis — UK male"
  ],
  [
    "bm_daniel",
    "Daniel — UK male"
  ],
  [
    "bm_george",
    "George — UK male"
  ],
  [
    "am_adam",
    "Adam — US male · Deep voice candidate"
  ]
];
const base=new URL("./audio/",document.baseURI);
let active=null, playbackTimer=null;const manifestAbort=new AbortController();const manifestTimeout=setTimeout(()=>manifestAbort.abort(),8000);const manifest=fetch(new URL('manifest.json',base),{cache:'no-cache',signal:manifestAbort.signal}).then(r=>{if(!r.ok)throw Error('Audio manifest unavailable');return r.json()}).then(m=>new Set(Array.isArray(m.files)?m.files:[])).catch(()=>new Set()).finally(()=>clearTimeout(manifestTimeout));window.cmAudioManifest=manifest;function clearTimer(){clearTimeout(playbackTimer);playbackTimer=null}
function stop(){clearTimer();if(active){active.pause();active.removeAttribute("src");active.load();active=null}}
window.cmStopNeural=stop;
window.cmAttachNeural=function(book){
 const panel=document.getElementById("audioPanel");if(!panel||!(book.body||book.gutenberg))return;
 panel.innerHTML='<div class="eyebrow">Listen to this book</div><strong>Choose your narrator</strong><label for="neuralVoice">English voice</label><select id="neuralVoice"></select><label for="neuralRate">Playback speed</label><select id="neuralRate"><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select><div class="audio-actions"><button type="button" id="neuralPreview">Preview voice</button><button type="button" class="primary" id="neuralPlay">▶ Listen to book</button><button type="button" id="neuralStop">Stop</button></div><audio id="neuralAudio" controls preload="none" style="width:100%" aria-label="Book narration"></audio><p id="neuralStatus" role="status" class="muted">Checking available recordings…</p><small>English narration generated using Kokoro-82M. AI-generated audio may occasionally mispronounce words.</small>';
 const $=id=>document.getElementById(id),selector=$("neuralVoice"),rate=$("neuralRate"),audio=$("neuralAudio"),status=$("neuralStatus");
 for(const [id,label] of voices)selector.add(new Option(label,id));
 try{const pref=localStorage.getItem("cm-listen-voice");selector.value=voices.some(v=>v[0]===pref)?pref:"af_bella";const speed=localStorage.getItem("cm-listen-rate");if([...rate.options].some(o=>o.value===speed))rate.value=speed}catch{selector.value="af_bella"}
 let mode=null,loadedVoice=null,available=new Set();const previewButton=$('neuralPreview'),playButton=$('neuralPlay');previewButton.disabled=true;playButton.disabled=true;function fileFor(kind){return (kind==='preview'?'preview-'+selector.value:'book-'+book.id+'-'+selector.value)+'.mp3'}function refresh(){previewButton.disabled=!available.has(fileFor('preview'));playButton.disabled=!available.has(fileFor('book'));status.textContent=playButton.disabled?(previewButton.disabled?'This voice is not published yet. Choose an available narrator or read the book.':'Voice preview ready; full book recording is not published yet.'):'Recording ready. Press Listen.';for(const opt of selector.options){const ready=available.has('book-'+book.id+'-'+opt.value+'.mp3'),sample=available.has('preview-'+opt.value+'.mp3');opt.textContent=voices.find(v=>v[0]===opt.value)[1]+(ready?' · Ready':sample?' · Preview only':' · Not ready')}}manifest.then(files=>{available=files;if(!available.has(fileFor('book'))){const ready=voices.find(v=>available.has('book-'+book.id+'-'+v[0]+'.mp3'));if(ready)selector.value=ready[0]}refresh()});
 function clear(){clearTimer();audio.pause();audio.removeAttribute("src");audio.load();mode=null;loadedVoice=null}
 selector.onchange=()=>{clear();try{localStorage.setItem("cm-listen-voice",selector.value)}catch{}refresh()};
 rate.onchange=()=>{audio.playbackRate=Number(rate.value);try{localStorage.setItem("cm-listen-rate",rate.value)}catch{}};
 audio.onloadedmetadata=()=>{audio.playbackRate=Number(rate.value)};
 audio.onplaying=()=>{clearTimer();status.textContent=mode==="preview"?"Playing voice sample.":"Playing book narration."};
 audio.onended=()=>{clearTimer();status.textContent=mode==="preview"?"Voice sample finished.":"Narration complete."};
 audio.onerror=()=>{clearTimer();if(mode)status.textContent="Recording could not load. Try again or choose another available voice."};
 function play(kind){
  const id=selector.value;
  if(!voices.some(v=>v[0]===id)||!available.has(fileFor(kind)))return;
  if(active&&active!==audio)stop();
  active=audio;
  if(mode!==kind||loadedVoice!==id||!audio.getAttribute("src")){
   mode=kind;loadedVoice=id;audio.src=new URL(fileFor(kind),base).href;audio.playbackRate=Number(rate.value);
  }
  status.textContent="Loading recording…";clearTimer();playbackTimer=setTimeout(()=>{if(active===audio&&mode){clear();status.textContent="Connection timed out. Press Listen to retry or choose another voice."}},12000);
  const p=audio.play();if(p&&p.catch)p.catch(()=>{if(!audio.error&&mode){clearTimer();status.textContent="Press Play on the audio controls to start."}});
 }
 $("neuralPreview").onclick=()=>play("preview");$("neuralPlay").onclick=()=>play("book");$("neuralStop").onclick=()=>{clear();status.textContent="Playback stopped."};
};

const attachWhole=window.cmAttachNeural;
window.cmAttachNeural=function(book){
 const panel=document.getElementById("audioPanel");if(!panel)return;
 if(book.body||book.gutenberg)attachWhole(book);
 manifest.then(files=>{
  if(!panel.isConnected||document.getElementById("audioPanel")!==panel)return;
  const groups=new Map();
  for(const name of files){const m=/^part-(\d+)-((?:af|am|bf|bm)_[a-z]+)-(\d{4})-of-(\d{4})\.mp3$/.exec(name);if(!m||Number(m[1])!==book.id)continue;const k=m[2]+":"+m[4];if(!groups.has(k))groups.set(k,{voice:m[2],total:Number(m[4]),parts:new Map()});groups.get(k).parts.set(Number(m[3]),name)}
  const group=[...groups.values()].filter(g=>g.parts.has(1)).sort((a,b)=>b.parts.size-a.parts.size)[0];if(!group)return;
  const complete=group.parts.size===group.total&&Array.from({length:group.total},(_,i)=>group.parts.has(i+1)).every(Boolean);
  panel.innerHTML='<div class="eyebrow">Audiobook · English</div><strong id="partVoice"></strong><p class="muted" id="partProgress"></p><label for="partSelect">Select part</label><select id="partSelect"></select><label for="partRate">Playback speed</label><select id="partRate"><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select><div class="audio-actions"><button type="button" id="partPrev">Previous</button><button type="button" class="primary" id="partPlay">Play part</button><button type="button" id="partNext">Next</button></div><audio id="partAudio" controls preload="none" style="width:100%"></audio><p id="partStatus" role="status"></p><small id="partCredit"></small>';
  const q=id=>panel.querySelector("#"+id),select=q("partSelect"),audio=q("partAudio"),rate=q("partRate"),status=q("partStatus"),key=(window.cmReadingKey||((k)=>k))("cm-part-"+book.id+"-"+group.voice);
  q("partVoice").textContent=voices.find(v=>v[0]===group.voice)?.[1]||group.voice;
  q("partCredit").textContent=book.editorial?"AI narration of the original Curious Mind article.":"AI-narrated public-domain edition; the selected Drive PDF may use a different edition.";
  q("partProgress").textContent=complete?"Complete audiobook · "+group.total+" parts":group.parts.size+" of "+group.total+" parts available · recording in progress";
  for(let i=1;i<=group.total;i++){const opt=new Option("Part "+i+(group.parts.has(i)?"":" · pending"),String(i));opt.disabled=!group.parts.has(i);select.add(opt)}
  let saved={};try{saved=JSON.parse(localStorage.getItem(key)||"{}");const speed=localStorage.getItem("cm-listen-rate");if([...rate.options].some(o=>o.value===speed))rate.value=speed}catch{}
  select.value=group.parts.has(Number(saved.part))?String(saved.part):"1";
  let loaded=0,pendingSeek=0;
  function save(){if(loaded)try{localStorage.setItem(key,JSON.stringify({part:loaded,time:audio.currentTime||0}))}catch{}}
  function buttons(){const n=Number(select.value);q("partPrev").disabled=!group.parts.has(n-1);q("partNext").disabled=!group.parts.has(n+1)}
  function loadPart(play,resume=false){const n=Number(select.value);if(!group.parts.has(n))return;if(active&&active!==audio)stop();active=audio;
   if(loaded!==n||!audio.getAttribute("src")){save();loaded=n;pendingSeek=resume&&Number(saved.part)===n?Math.max(0,Number(saved.time)||0):0;audio.src="https://github.com/AutomationCyborg/curious-mind/releases/download/cm-audio-parts-v1/"+encodeURIComponent(group.parts.get(n));audio.playbackRate=Number(rate.value)}
   buttons();status.textContent="Part "+n+" of "+group.total;if(play)audio.play().catch(()=>{status.textContent="Press Play on the audio controls to resume."})
  }
  audio.onloadedmetadata=()=>{audio.playbackRate=Number(rate.value);if(pendingSeek&&pendingSeek<audio.duration)audio.currentTime=pendingSeek;pendingSeek=0};
  audio.ontimeupdate=save;audio.onpause=save;
  audio.onended=()=>{const next=loaded+1;if(group.parts.has(next)){select.value=String(next);loadPart(true)}else{status.textContent=loaded===group.total?"Narration complete.":"Next part is not published yet.";save()}};
  audio.onerror=()=>{status.textContent="Audio could not load. Press Play to retry.";loaded=0};
  select.onchange=()=>{loadPart(false);buttons()};rate.onchange=()=>{audio.playbackRate=Number(rate.value);try{localStorage.setItem("cm-listen-rate",rate.value)}catch{}};
  q("partPlay").onclick=()=>loadPart(true,loaded===0);q("partPrev").onclick=()=>{select.value=String(Number(select.value)-1);loadPart(true)};q("partNext").onclick=()=>{select.value=String(Number(select.value)+1);loadPart(true)};buttons();status.textContent="Press Play to stream the selected part.";
 });
};
})();
