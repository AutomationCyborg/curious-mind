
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
const base="https://github.com/AutomationCyborg/curious-mind/releases/download/cm-audio-v1/";
let active=null;
function stop(){if(active){active.pause();active.removeAttribute("src");active.load();active=null}}
window.cmStopNeural=stop;
window.cmAttachNeural=function(book){
 const panel=document.getElementById("audioPanel");if(!panel||!book.body)return;
 panel.innerHTML='<div class="eyebrow">Listen to this book</div><strong>Choose your narrator</strong><label for="neuralVoice">English voice</label><select id="neuralVoice"></select><label for="neuralRate">Playback speed</label><select id="neuralRate"><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select><div class="audio-actions"><button type="button" id="neuralPreview">Preview voice</button><button type="button" class="primary" id="neuralPlay">▶ Listen to book</button><button type="button" id="neuralStop">Stop</button></div><audio id="neuralAudio" controls preload="none" style="width:100%" aria-label="Book narration"></audio><p id="neuralStatus" role="status" class="muted">Choose a voice and press Listen. No AI model download is needed.</p><small>English narration generated using Kokoro-82M. AI-generated audio may occasionally mispronounce words.</small>';
 const $=id=>document.getElementById(id),selector=$("neuralVoice"),rate=$("neuralRate"),audio=$("neuralAudio"),status=$("neuralStatus");
 for(const [id,label] of voices)selector.add(new Option(label,id));
 try{const pref=localStorage.getItem("cm-listen-voice");selector.value=voices.some(v=>v[0]===pref)?pref:"af_bella";const speed=localStorage.getItem("cm-listen-rate");if([...rate.options].some(o=>o.value===speed))rate.value=speed}catch{selector.value="af_bella"}
 let mode=null,loadedVoice=null;
 function clear(){audio.pause();audio.removeAttribute("src");audio.load();mode=null;loadedVoice=null}
 selector.onchange=()=>{clear();try{localStorage.setItem("cm-listen-voice",selector.value)}catch{}status.textContent="Voice selected. Preview it or listen to the book."};
 rate.onchange=()=>{audio.playbackRate=Number(rate.value);try{localStorage.setItem("cm-listen-rate",rate.value)}catch{}};
 audio.onloadedmetadata=()=>{audio.playbackRate=Number(rate.value)};
 audio.onplaying=()=>{status.textContent=mode==="preview"?"Playing voice sample.":"Playing book narration."};
 audio.onended=()=>{status.textContent=mode==="preview"?"Voice sample finished.":"Narration complete."};
 audio.onerror=()=>{if(mode)status.textContent="This recording is not available yet or could not load. Please try again after the audio files are published. You can still read the book."};
 function play(kind){
  const id=selector.value;
  if(!voices.some(v=>v[0]===id))return;
  if(active&&active!==audio)stop();
  active=audio;
  if(mode!==kind||loadedVoice!==id||!audio.getAttribute("src")){
   mode=kind;loadedVoice=id;audio.src=base+(kind==="preview"?"preview-"+id:"book-"+book.id+"-"+id)+".mp3";audio.playbackRate=Number(rate.value);
  }
  status.textContent="Loading recording…";
  const p=audio.play();if(p&&p.catch)p.catch(()=>{if(!audio.error&&mode)status.textContent="Press Play on the audio controls to start."});
 }
 $("neuralPreview").onclick=()=>play("preview");$("neuralPlay").onclick=()=>play("book");$("neuralStop").onclick=()=>{clear();status.textContent="Playback stopped."};
};
})();
