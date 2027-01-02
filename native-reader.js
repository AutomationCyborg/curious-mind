(() => {
"use strict";
const $=id=>document.getElementById(id);
const storage={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
let book=null,index=0,size=Math.min(29,Math.max(15,Number(storage.get("cm-native-font"))||19));
const validTheme=t=>["light","dark","comfort"].includes(t);
const savedTheme=storage.get("cm-reading-theme-v2");
function applyTheme(t){document.documentElement.dataset.theme=t;$("eyeComfort").setAttribute("aria-pressed",String(t==="comfort"))}
function chooseTheme(t){applyTheme(t);storage.set("cm-reading-theme-v2",t)}
applyTheme(validTheme(savedTheme)?savedTheme:storage.get("cm-native-theme")==="dark"?"dark":"light");
const applySize=()=>{document.documentElement.style.setProperty("--size",size+"px");storage.set("cm-native-font",String(size))};applySize();
$("theme").onclick=()=>chooseTheme(document.documentElement.dataset.theme==="dark"?"light":"dark");
$("eyeComfort").onclick=()=>chooseTheme(document.documentElement.dataset.theme==="comfort"?"light":"comfort");
$("smaller").onclick=()=>{size=Math.max(15,size-1);applySize()};$("larger").onclick=()=>{size=Math.min(29,size+1);applySize()};
const params=new URLSearchParams(location.search),id=Number(params.get("book"));
const key=()=> "cm-native-progress-"+id;
// Carry over places saved by earlier releases, which used one key per book version.
function keepOldPlace(){for(const suffix of ["","-bookmark"]){const k=key()+suffix;if(storage.get(k)!==null)continue;try{const old=Object.keys(localStorage).filter(x=>x.startsWith(key()+"-")&&x.endsWith("-bookmark")===Boolean(suffix)).map(x=>localStorage.getItem(x)).filter(Boolean).sort();if(old.length)storage.set(k,old[old.length-1])}catch{}}}
// Book-specific backdrop and chapter artwork are data, never embedded in the prose.
const safeRaster=p=>typeof p==="string"&&/^illustrations\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(webp|png|jpe?g)$/i.test(p);
function setBackdrop(item){const host=$("bookHero");if(!safeRaster(item?.src))return;const img=document.createElement("img");img.className="backdrop";img.alt="";img.decoding="async";img.onerror=()=>{host.classList.remove("has-art");img.remove()};img.onload=()=>host.classList.add("has-art");img.src="./"+item.src;host.prepend(img)}
function figure(item,kind,anchor){
 const fig=document.createElement("figure");fig.className="art-slot "+(kind==="header"?"header-art":"inline-art");fig.dataset.artSlot=kind;if(anchor)fig.dataset.afterBlock=anchor;
 const fallback=()=>{fig.replaceChildren();const placeholder=document.createElement("div");placeholder.className="art-placeholder";placeholder.setAttribute("aria-hidden","true");fig.append(placeholder);fig.dataset.placeholder="true";fig.setAttribute("aria-hidden","true")};
 if(!safeRaster(item?.src)||typeof item.alt!=="string"||!item.alt.trim()){fallback();return fig}
 const img=document.createElement("img");img.alt=item.alt;img.loading=kind==="header"?"eager":"lazy";img.decoding="async";img.onerror=fallback;img.src="./"+item.src;
 if(Number.isSafeInteger(item.width)&&item.width>0&&Number.isSafeInteger(item.height)&&item.height>0){img.width=item.width;img.height=item.height}fig.append(img);
 if(item.caption){const cap=document.createElement("figcaption");cap.textContent=item.caption;fig.append(cap)}return fig
}
// Stable, responsive-independent anchors. For PDF imports use two source pages;
// for plain text use about 500 words, always at the end of a whole block.
function planSlots(chapter,artwork){
 const blocks=chapter.blocks,explicit=new Map();
 for(const item of artwork||[]){if(item&&typeof item.afterBlock==="string"&&blocks.some(b=>b.id===item.afterBlock)&&!explicit.has(item.afterBlock))explicit.set(item.afterBlock,item)}
 const paged=blocks.every((b,i)=>Number.isSafeInteger(b.sourcePage)&&b.sourcePage>0&&(i===0||b.sourcePage>=blocks[i-1].sourcePage));
 const words=b=>b.text.trim().split(/\s+/).length;
 let remaining=blocks.reduce((n,b)=>n+words(b),0),count=0,pages=new Set(),slots=new Map();
 for(let i=0;i<blocks.length;i++){const b=blocks[i],n=words(b);remaining-=n;count+=n;if(paged)pages.add(b.sourcePage);
   const manual=explicit.has(b.id);
   const boundary=i<blocks.length-1&&(paged?pages.size>=2&&blocks[i+1].sourcePage!==b.sourcePage:count>=500&&remaining>=120);
   if(manual||boundary){slots.set(b.id,manual?explicit.get(b.id):null);count=0;pages.clear()}
 }return slots
}
// One pre-recorded file per chapter and voice: nothing is synthesised while the reader waits.
const player=$("player"),voice=$("voice");
const audioUrl=c=>book.audio.base+"book"+book.id+"-"+c.id+"-"+voice.value+".mp3";
function loadAudio(c){if(!book.audio)return;player.pause();player.src=audioUrl(c);$("audioStatus").textContent="AI narration, one chapter at a time."}
function playAudio(){const p=player.play();if(p&&p.catch)p.catch(()=>{if(!player.error)$("audioStatus").textContent="Press play on the player to start."})}
function setupBook(){
 if(book.about){$("aboutBook").textContent=book.about.book;$("aboutAuthor").textContent=book.about.author;$("intro").hidden=false}
 $("startRead").onclick=()=>$("chapter").scrollIntoView({block:"start",behavior:"smooth"});
 if(!book.audio?.voices?.length)return;
 for(const v of book.audio.voices)voice.add(new Option(v.label,v.id));
 const pref=storage.get("cm-native-voice");if(book.audio.voices.some(v=>v.id===pref))voice.value=pref;
 $("listen").hidden=false;$("startListen").hidden=false;
 voice.onchange=()=>{const playing=!player.paused;storage.set("cm-native-voice",voice.value);loadAudio(book.chapters[index]);if(playing)playAudio()};
 $("startListen").onclick=()=>{$("listen").scrollIntoView({block:"center"});playAudio()};
 player.onerror=()=>{if(player.getAttribute("src"))$("audioStatus").textContent="This chapter has no recording yet. You can still read it."};
 player.onended=()=>{if(index<book.chapters.length-1){draw(index+1,true,"push");playAudio()}};
}
// Foreword, preface and similar keep their own name; only real chapters are numbered.
const numbered=()=>book.chapters.filter(c=>c.kind!=="front");
const isPlay=()=>book.id===23;
const place=c=>c.kind==="front"?c.title:c.part?c.part+": "+(c.partCount?"chapter "+c.partIndex+" of "+c.partCount:c.title):(isPlay()?"Act ":"Chapter ")+(numbered().indexOf(c)+1)+" of "+numbered().length;
// The source text marks italics as _words_: show them in italics, not with the marks.
function italic(el,text){text.split(/_([^_]+)_/).forEach((part,i)=>{if(!part)return;if(i%2){const em=document.createElement("em");em.textContent=part;el.append(em)}else el.append(part)})}
// Plays: bold the speaker name and show stage directions in italics. The words are not changed.
const SPEAKER=/^(Gwendolen and Cecily|Jack and Algernon|Algernon|Jack|Lane|Lady Bracknell|Gwendolen|Cecily|Miss Prism|Chasuble|Merriman)(\.(?=\s)|(?= \[))/;
function playLine(el,text){const m=text.match(SPEAKER);if(m){const who=document.createElement("strong");who.textContent=m[0];el.append(who);text=text.slice(m[0].length)}text.split(/(\[[^\]]*\])/).forEach((part,i)=>{if(!part)return;if(i%2){const s=document.createElement("em");s.className="stage";italic(s,part);el.append(s)}else italic(el,part)})}
function updateBookmark(){if(book)$("bookmark").textContent=storage.get(key()+"-bookmark")===book.chapters[index].id?"Remove bookmark":"Bookmark chapter"}
function draw(i,focus=false,historyMode="replace"){if(!book||!Number.isInteger(i)||i<0||i>=book.chapters.length)return;index=i;const c=book.chapters[i];
 $("chapter").hidden=false;$("chapterLabel").textContent=c.kind==="front"?(isPlay()?"Before act one":"Before chapter one"):place(c);$("heading").textContent=c.title||"Chapter "+c.number;
 $("chapterArt").replaceChildren(figure(c.headerImage,"header"));loadAudio(c);$("content").replaceChildren();
 const slots=planSlots(c,book.illustrations);
 for(const b of c.blocks){const el=document.createElement(b.type==="heading"?"h3":"p");el.className="block";el.id=b.id;(isPlay()&&c.kind!=="front"?playLine:italic)(el,b.text);$("content").append(el);
   if(slots.has(b.id))$("content").append(figure(slots.get(b.id),"inline",b.id))}
 $("toc").value=c.id;$("prev").disabled=$("prevBottom").disabled=i===0;$("next").disabled=$("nextBottom").disabled=i===book.chapters.length-1;
 $("endLabel").textContent="End of "+(c.kind==="front"?c.title:c.part?c.part+": "+(c.partCount?"chapter "+c.partIndex:c.title):(isPlay()?"act ":"chapter ")+(numbered().indexOf(c)+1));$("prevBottom").textContent=book.chapters[i-1]?.kind==="front"?"Previous: "+book.chapters[i-1].title:"Previous chapter";$("returnEnd").hidden=i!==book.chapters.length-1;
 $("status").textContent=place(c);
 storage.set(key(),c.id);const url=new URL(location.href);url.searchParams.set("chapter",c.id);
 if(historyMode==="push"&&url.href!==location.href)history.pushState(null,"",url);else if(historyMode!=="none")history.replaceState(null,"",url);
 updateBookmark();if(focus){$("chapter").focus({preventScroll:true});$("chapter").scrollIntoView({block:"start"})}
}
$("bookmark").onclick=()=>{if(!book)return;const c=book.chapters[index];storage.set(key()+"-bookmark",storage.get(key()+"-bookmark")===c.id?"":c.id);updateBookmark()};
$("prev").onclick=$("prevBottom").onclick=()=>draw(index-1,true,"push");
$("next").onclick=$("nextBottom").onclick=()=>draw(index+1,true,"push");
$("toc").onchange=()=>draw(book.chapters.findIndex(c=>c.id===$("toc").value),true,"push");
window.addEventListener("popstate",()=>{if(!book)return;const requested=new URLSearchParams(location.search).get("chapter");const i=book.chapters.findIndex(c=>c.id===requested);if(i>=0)draw(i,true,"none")});
(async()=>{try{if(!Number.isSafeInteger(id)||id<1)throw Error("Select a book from the library.");
 const m=await fetch("./native-books/manifest.json",{cache:"no-cache"});if(!m.ok)throw Error("Edition index unavailable");
 const manifest=await m.json(),entry=manifest.books.find(b=>b.id===id);if(!entry||!/^[a-f0-9]{16,64}$/.test(entry.version))throw Error("No approved native edition is available. Return to the library for other editions.");
 const r=await fetch("./native-books/"+id+"/"+entry.version+"/book.json",{cache:"no-cache"});if(!r.ok)throw Error("Edition unavailable");
 const bytes=await r.arrayBuffer();const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");if(hash!==entry.sha256)throw Error("Edition integrity check failed");
 book=JSON.parse(new TextDecoder().decode(bytes));if(book.id!==id||book.version!==entry.version||book.status!=="published"||!book.chapters?.length)throw Error("Edition not approved");
 $("title").textContent=book.title;$("author").textContent=book.author;setBackdrop([25,32,114,115,116,117,118,119,120,122,123,125,23,22,76,74,46,75].includes(id)?{src:"illustrations/cover-"+id+".webp"}:book.backgroundImage);const source=$("sourceEdition");if(book.source?.localText==="texts/25.txt"){source.href="./texts/25.txt";source.hidden=false;}if(typeof book.frontMatterText==="string"&&book.frontMatterText.trim()){$("frontMatterText").textContent=book.frontMatterText;$("frontMatter").hidden=false;}document.title=book.title+" | The Curious Mind";
 for(const c of book.chapters)$("toc").add(new Option(c.part?c.part+" · "+c.title:c.kind==="front"||!book.chapters.some(x=>x.kind==="front")?c.title||"Chapter "+c.number:c.number+". "+c.title,c.id));
 setupBook();
 keepOldPlace();
 const requested=params.get("chapter")||storage.get(key());const i=book.chapters.findIndex(c=>c.id===requested);if(params.has("chapter")&&i<0)throw Error("Chapter not found");draw(Math.max(0,i))
 }catch(e){book=null;$("chapter").hidden=true;$("content").replaceChildren();$("status").textContent=e.message;$("prev").disabled=$("prevBottom").disabled=$("next").disabled=$("nextBottom").disabled=$("toc").disabled=$("bookmark").disabled=true}})();
})();