/* Standalone reader for imported public-domain editions. */
(function(){
const manifest=fetch("./texts/manifest.json",{cache:"no-cache",signal:AbortSignal.timeout(8000)}).then(r=>r.ok?r.json():{}).then(m=>new Set(m.books||[])).catch(()=>new Set());
window.cmAttachClassic=function(book){
 const host=document.getElementById("classicReader");if(!host||!book.gutenberg)return;
 const status=document.createElement("p");status.setAttribute("role","status");status.className="muted";status.textContent="Checking complete reading edition…";host.append(status);
 const open=document.createElement("button");open.className="primary";open.textContent="Read full book here";open.disabled=true;host.append(open);
 manifest.then(ready=>{if(!host.isConnected)return;open.disabled=!ready.has(book.id);status.textContent=open.disabled?"In-library edition not yet published. Use the free original edition below.":"Opening complete English edition…";if(ready.has(book.id))open.click();});
 open.onclick=async()=>{
   open.disabled=true;status.textContent="Opening book…";
   try{
    const response=await fetch("./texts/"+book.id+".txt",{signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error("Edition unavailable");
    const raw=await response.text();const match=raw.match(/\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\n([\s\S]*?)\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK/i);if(!match)throw Error("Incomplete edition");if(!host.isConnected)return;
    let body=match[1].trim();if(book.id===25){const first=/^\s*I\s*$/m.exec(body),last=/^\s*VII\s*$/m.exec(body);if(!first||!last||last.index<=first.index)throw Error("Canterville chapter boundaries missing");body=body.slice(first.index).trim();}const pages=[];let page="";
    for(const para of body.split(/\n\s*\n/)){if(page.length+para.length>4200&&page){pages.push(page);page=""}page+=(page?"\n\n":"")+para}if(page)pages.push(page);
    const key=window.cmReadingKey?window.cmReadingKey("cm-classic-page-"+book.id):"cm-classic-page-"+book.id;let index=0;try{index=Math.max(0,Math.min(pages.length-1,Number(localStorage.getItem(key))||0))}catch{}
    const title=document.createElement("h3");title.textContent=book.title;if(book.id===25){const edition=document.createElement("small");edition.textContent=" · 1906 edition, illustrated by Wallace Goldsmith";title.append(edition);}
    const pageBox=document.createElement("div");pageBox.className="reading-page";const text=document.createElement("div");text.className="prose";text.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.8";pageBox.append(text);
    const nav=document.createElement("div");nav.className="row reader-toolbar";const previous=document.createElement("button"),next=document.createElement("button"),count=document.createElement("span");previous.textContent="Previous";next.textContent="Next";count.setAttribute("aria-live","polite");const smaller=document.createElement("button"),larger=document.createElement("button"),jump=document.createElement("input");smaller.textContent="A−";larger.textContent="A+";jump.type="number";jump.min="1";jump.max=String(pages.length);jump.step="1";jump.style.width="85px";jump.setAttribute("aria-label","Page number");let zoom=1;smaller.onclick=()=>{zoom=Math.max(.65,zoom-.15);text.style.fontSize="calc(var(--reading-size,19px) * "+zoom+")"};larger.onclick=()=>{zoom=Math.min(2,zoom+.15);text.style.fontSize="calc(var(--reading-size,19px) * "+zoom+")"};jump.onchange=()=>{index=Math.max(0,Math.min(pages.length-1,Math.trunc(Number(jump.value)||1)-1));render()};nav.append(previous,next,smaller,larger,jump,count);
    const credit=document.createElement("p"),source=document.createElement("a");source.href="./texts/"+book.id+".txt";source.textContent="Original edition and Project Gutenberg terms";source.target="_blank";source.rel="noopener noreferrer";credit.append(source);
    function render(){text.textContent=pages[index];count.textContent="Page "+(index+1)+" of "+pages.length;jump.value=String(index+1);previous.disabled=index===0;next.disabled=index===pages.length-1;try{localStorage.setItem(key,String(index))}catch{}}
    previous.onclick=()=>{if(index>0){index--;render();title.scrollIntoView({block:"start"})}};next.onclick=()=>{if(index<pages.length-1){index++;render();title.scrollIntoView({block:"start"})}};
    host.replaceChildren(title,nav,pageBox,credit);render();title.scrollIntoView({block:"start"});
   }catch(e){if(host.isConnected){status.textContent="Could not load the local edition. Open the free source below or retry.";open.disabled=false}}
 };
};
})();