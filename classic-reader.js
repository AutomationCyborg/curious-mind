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
    const body=match[1].trim(),pages=[];let page="";
    for(const para of body.split(/\n\s*\n/)){if(page.length+para.length>4200&&page){pages.push(page);page=""}page+=(page?"\n\n":"")+para}if(page)pages.push(page);
    let index=0;try{index=Math.max(0,Math.min(pages.length-1,Number(localStorage.getItem("cm-classic-page-"+book.id))||0))}catch{}
    const title=document.createElement("h3");title.textContent=book.title;if(book.id===25){const edition=document.createElement("small");edition.textContent=" · 1906 edition, illustrated by Wallace Goldsmith";title.append(edition);}
    const text=document.createElement("div");text.className="prose";text.style.whiteSpace="pre-wrap";
    const nav=document.createElement("div");nav.className="row";const previous=document.createElement("button"),next=document.createElement("button"),count=document.createElement("span");previous.textContent="Previous page";next.textContent="Next page";count.setAttribute("aria-live","polite");nav.append(previous,count,next);
    const credit=document.createElement("p"),source=document.createElement("a");source.href="./texts/"+book.id+".txt";source.textContent="Original edition and Project Gutenberg terms";source.target="_blank";source.rel="noopener noreferrer";credit.append(source);
    function render(){text.textContent=pages[index];count.textContent="Page "+(index+1)+" of "+pages.length;previous.disabled=index===0;next.disabled=index===pages.length-1;try{localStorage.setItem("cm-classic-page-"+book.id,String(index))}catch{}}
    previous.onclick=()=>{if(index>0){index--;render();title.scrollIntoView({block:"start"})}};next.onclick=()=>{if(index<pages.length-1){index++;render();title.scrollIntoView({block:"start"})}};
    host.replaceChildren(title,nav,text,credit);render();title.scrollIntoView({block:"start"});
   }catch(e){if(host.isConnected){status.textContent="Could not load the local edition. Open the free source below or retry.";open.disabled=false}}
 };
};
})();