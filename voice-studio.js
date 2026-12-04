
(function(){
"use strict";
const voices=[
["am_michael","Michael · Male · US · Documentary",1],
["am_fenrir","Fenrir · Male · US · Thriller",0.9],
["am_puck","Puck · Male · US · Conversational",1],
["bm_george","George · Male · UK · Classic narration",0.95],
["bm_fable","Fable · Male · UK · Storytelling",1],
["af_heart","Heart · Female · US · Soft storytelling",0.95],
["af_bella","Bella · Female · US · Expressive fiction",1],
["af_nicole","Nicole · Female · US · Quiet narration",0.9],
["bf_emma","Emma · Female · UK · Documentary",1]
];
let enginePromise=null,run=0,player=null,objectURL=null;
const byId=id=>document.getElementById(id);
function status(t){const e=byId("neuralStatus");if(e)e.textContent=t}
function release(){if(player){player.pause();player.removeAttribute("src");player.load();player=null}if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}}
function stop(){run++;release()}
window.cmStopNeural=stop;
function getModel(){
 if(!enginePromise)enginePromise=import("https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm").then(({KokoroTTS})=>KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX",{dtype:"q8",device:"wasm"})).catch(e=>{enginePromise=null;throw e});
 return enginePromise;
}
function chunks(text){const out=[];let part="";for(const word of text.match(/\S+\s*/g)||[]){if(part.length+word.length>280&&part){out.push(part.trim());part=""}part+=word;if(/[.!?]["’”']?\s*$/.test(word)&&part.length>130){out.push(part.trim());part=""}}if(part.trim())out.push(part.trim());return out;}
window.cmAttachNeural=function(book,stopDevice){
 const panel=byId("audioPanel");if(!panel||!book.body)return;
 const section=document.createElement("section");section.className="audio-panel";section.setAttribute("aria-label","Experimental neural narration");
 section.innerHTML='<div class="eyebrow">Voice studio · Experimental</div><strong>Choose an English AI narrator</strong><p class="muted">Style labels are suggested uses, not guaranteed emotional acting. First use downloads a substantial model and may be slow on mobile. Device narration above remains available.</p><label for="neuralVoice">Narration voice</label><select id="neuralVoice"></select><label for="neuralRate">Playback speed</label><select id="neuralRate"><option value="0.8">0.8×</option><option value="1" selected>1×</option><option value="1.2">1.2×</option><option value="1.5">1.5×</option></select><div class="audio-actions"><button id="neuralPreview">Preview voice</button><button class="primary" id="neuralPlay">Listen to this book</button><button id="neuralStop">Stop AI narration</button></div><audio id="neuralAudio" controls preload="none" style="width:100%" aria-label="Neural narration playback"></audio><p id="neuralStatus" role="status" class="muted">Ready. Choose a voice and preview it.</p><p><a href="https://huggingface.co/spaces/hexgrad/Kokoro-TTS" target="_blank" rel="noopener noreferrer">Official Kokoro voice demo ↗</a></p><small>Model: Kokoro-82M, Apache 2.0. Audio generated on demand on your device; external model and runtime downloads are required.</small>';
 panel.insertAdjacentElement("afterend",section);
 const selector=byId("neuralVoice");for(const [id,label] of voices)selector.add(new Option(label,id));
 let pref="";try{pref=localStorage.getItem("cm-neural-voice")||""}catch{}
 selector.value=voices.some(v=>v[0]===pref)?pref:book.genre==="Dark romance"?"am_fenrir":book.genre==="Thriller & mystery"?"bm_george":"af_heart";
 selector.onchange=()=>{stop();try{localStorage.setItem("cm-neural-voice",selector.value)}catch{}status("Voice selected. Press Preview or Listen.")};
 const rate=byId("neuralRate");rate.onchange=()=>{if(player)player.playbackRate=Number(rate.value)};
 async function start(preview){
  stopDevice();stop();const token=run;const id=selector.value;const preset=voices.find(v=>v[0]===id)||voices[0];const parts=chunks(preview?"The night was quiet, and the last light in the window revealed a story waiting to be told. Every new idea begins with a little curiosity.":book.title+". "+book.body);
  status("Loading AI voice engine. First use may take time; you can stop or return to device narration.");
  try{
   const model=await getModel();if(token!==run)return;
   let index=0;
   async function next(){
    if(token!==run)return;
    if(index>=parts.length){status("Narration complete.");return}
    status("Generating section "+(index+1)+" of "+parts.length+"…");
    try{
     const audio=await model.generate(parts[index],{voice:id,speed:preset[2]});if(token!==run)return;
     const blob=audio.toBlob();release();player=byId("neuralAudio");if(!player)return;objectURL=URL.createObjectURL(blob);player.src=objectURL;player.playbackRate=Number(rate.value);
     player.onended=()=>{if(token===run){index++;next()}};
     player.onerror=()=>{if(token===run)status("Audio could not play. Try another browser or device narration.")};
     status("Section "+(index+1)+" of "+parts.length+". Use audio controls to pause or resume.");
     try{await player.play()}catch{if(token===run)status("Audio is ready. Press Play on the audio controls.")}
    }catch(e){if(token===run)status("AI narration failed. Try another voice or use device narration above.")}
   }
   await next();
  }catch(e){if(token===run)status("Could not load AI model. Check your connection or use device narration above.")}
 }
 byId("neuralPreview").onclick=()=>start(true);byId("neuralPlay").onclick=()=>start(false);byId("neuralStop").onclick=()=>{stop();status("AI narration stopped.")};
};
})();
