(() => {
"use strict";
const $=id=>document.getElementById(id);
const storage={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
let book=null,index=0,size=Math.min(29,Math.max(15,Number(storage.get("cm-native-font"))||19));
const validTheme=t=>["light","dark","comfort"].includes(t);const sharedTheme=()=>storage.get("cm-reading-theme-v2");let theme=validTheme(sharedTheme())?sharedTheme():storage.get("cm-native-theme")==="dark"?"dark":"light";
function applyTheme(t){theme=t;document.documentElement.dataset.theme=t;$("theme").textContent=t==="dark"?"☀ Light":"☾ Dark";$("eyeComfort").setAttribute("aria-pressed",String(t==="comfort"))}applyTheme(theme);
function chooseTheme(t){applyTheme(t);storage.set("cm-reading-theme-v2",t);storage.set("cm-native-theme",t)}
window.addEventListener("storage",e=>{if(e.key==="cm-reading-theme-v2"&&validTheme(e.newValue))applyTheme(e.newValue)});
const applySize=()=>{document.documentElement.style.setProperty("--size",size+"px");storage.set("cm-native-font",String(size))};applySize();
$("theme").onclick=()=>chooseTheme(theme==="dark"?"light":"dark");$("eyeComfort").onclick=()=>chooseTheme(theme==="comfort"?"light":"comfort");
$("smaller").onclick=()=>{size=Math.max(15,size-1);applySize()};$("larger").onclick=()=>{size=Math.min(29,size+1);applySize()};
const params=new URLSearchParams(location.search),id=Number(params.get("book"));
const key=()=> "cm-native-progress-"+id+"-"+book.version;
function figure(item){if(!item||typeof item.src!=="string"||!/^illustrations\/[a-zA-Z0-9_/-]+\.(webp|png|jpe?g|svg)$/.test(item.src)||typeof item.alt!=="string"||!item.alt.trim())return null;
 const fig=document.createElement("figure"),img=document.createElement("img");img.src="./"+item.src;img.alt=item.alt;img.loading="lazy";img.decoding="async";img.onerror=()=>fig.remove();fig.append(img);
 if(item.caption){const cap=document.createElement("figcaption");cap.textContent=item.caption;fig.append(cap)}return fig}
function draw(i,focus=false){if(!book||!Number.isInteger(i)||i<0||i>=book.chapters.length)return;index=i;const c=book.chapters[i];
 $("chapterLabel").textContent="Chapter "+(i+1)+" of "+book.chapters.length;$("heading").textContent=c.title||"Chapter "+c.number;$("content").replaceChildren();const art=figure(c.headerImage);if(art)$("content").append(art);
 for(const b of c.blocks){const el=document.createElement(b.type==="heading"?"h3":"p");el.className="block";el.id=b.id;el.textContent=b.text;$("content").append(el);
 for(const img of (book.illustrations||[]).filter(x=>x.afterBlock===b.id)){const f=figure(img);if(f)$("content").append(f)}}
 $("toc").value=c.id;$("prev").disabled=i===0;$("next").disabled=$("nextBottom").disabled=i===book.chapters.length-1;
 $("status").textContent="Chapter "+(i+1)+" of "+book.chapters.length+" · "+Math.round((i+1)/book.chapters.length*100)+"% chapters opened";
 storage.set(key(),c.id);const url=new URL(location.href);url.searchParams.set("chapter",c.id);history.replaceState(null,"",url);
 $("bookmark").textContent=storage.get(key()+"-bookmark")===c.id?"Remove bookmark":"Bookmark chapter";
 if(focus){$("chapter").focus();$("chapter").scrollIntoView({block:"start"})}
}
$("bookmark").onclick=()=>{if(!book)return;const c=book.chapters[index];storage.set(key()+"-bookmark",storage.get(key()+"-bookmark")===c.id?"":c.id);draw(index)};
$("prev").onclick=()=>draw(index-1,true);$("next").onclick=$("nextBottom").onclick=()=>draw(index+1,true);$("toc").onchange=()=>draw(book.chapters.findIndex(c=>c.id===$("toc").value),true);
(async()=>{try{if(!Number.isSafeInteger(id)||id<1)throw Error("Select a book from the library.");
 const m=await fetch("./native-books/manifest.json",{cache:"no-cache"});if(!m.ok)throw Error("Edition index unavailable");
 const manifest=await m.json(),entry=manifest.books.find(b=>b.id===id);if(!entry||!/^[a-f0-9]{16,64}$/.test(entry.version))throw Error("No approved native edition is available. Return to the library for other editions.");
 const r=await fetch("./native-books/"+id+"/"+entry.version+"/book.json",{cache:"no-cache"});if(!r.ok)throw Error("Edition unavailable");
 const bytes=await r.arrayBuffer();const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");if(hash!==entry.sha256)throw Error("Edition integrity check failed");
 book=JSON.parse(new TextDecoder().decode(bytes));if(book.id!==id||book.version!==entry.version||book.status!=="published"||!book.chapters?.length)throw Error("Edition not approved");
 $("title").textContent=book.title;$("author").textContent=book.author;const source=$("sourceEdition");if(book.source?.localText==="texts/25.txt"){source.href="./texts/25.txt";source.hidden=false;}if(typeof book.frontMatterText==="string"&&book.frontMatterText.trim()){$("frontMatterText").textContent=book.frontMatterText;$("frontMatter").hidden=false;}document.title=book.title+" | The Curious Mind";
 for(const c of book.chapters)$("toc").add(new Option(c.title||"Chapter "+c.number,c.id));
 const requested=params.get("chapter")||storage.get(key());const i=book.chapters.findIndex(c=>c.id===requested);if(params.has("chapter")&&i<0)throw Error("Chapter not found");draw(Math.max(0,i))
 }catch(e){book=null;$("content").replaceChildren();$("status").textContent=e.message;$("prev").disabled=$("next").disabled=$("nextBottom").disabled=$("toc").disabled=$("bookmark").disabled=true}})();
})();