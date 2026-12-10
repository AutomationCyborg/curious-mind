import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,mkdtemp,writeFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {chromium} from 'playwright';
const dir=await mkdtemp(path.join(tmpdir(),'cm-native-test-'));
let server,browser;
try{
 const chapter=(n,text)=>({id:'c000'+n,number:n,title:'Chapter '+n,blocks:[{id:'block-'+n,type:'paragraph',text}]});
 const book={id:99999,version:'1234567890abcdef',status:'published',title:'Original QA fixture',author:'Test author',chapters:[chapter(1,'First chapter. <script>Not executable text</script>'),chapter(2,'Second chapter. A separate passage.')],illustrations:[]};
 const data=JSON.stringify(book);
 const index={schemaVersion:1,books:[{id:book.id,version:book.version,sha256:createHash('sha256').update(data).digest('hex')}]};
 await mkdir(path.join(dir,'native-books',String(book.id),book.version),{recursive:true});
 await writeFile(path.join(dir,'native-books','manifest.json'),JSON.stringify(index));
 await writeFile(path.join(dir,'native-books',String(book.id),book.version,'book.json'),data);
 for(const f of ['read.html','native-reader.js'])await writeFile(path.join(dir,f),await readFile(f));
 server=http.createServer(async(req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;const f=path.join(dir,p);if(!f.startsWith(dir+path.sep))throw Error('invalid path');const bytes=await readFile(f);res.writeHead(200,{'Content-Type':p.endsWith('.html')?'text/html':p.endsWith('.js')?'text/javascript':'application/json'});res.end(bytes)}catch{res.writeHead(404);res.end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true});
 for(const viewport of [{width:1366,height:768},{width:390,height:844}]){
   // Real independent browser contexts with no admin cookies or credentials.
   const context=await browser.newContext({viewport});const page=await context.newPage();
   await page.goto(base+'/read.html?book=99999');
   await page.waitForFunction(()=>document.querySelector('#heading').textContent==='Chapter 1');
   assert((await page.locator('#content').innerText()).includes('<script>Not executable text</script>'));
   assert.equal(await page.locator('#content script').count(),0);
   await page.locator('#next').click();await page.waitForFunction(()=>document.querySelector('#heading').textContent==='Chapter 2');
   assert(page.url().includes('chapter=c0002'));
   await page.reload();await page.waitForFunction(()=>document.querySelector('#heading').textContent==='Chapter 2');
   await page.locator('#bookmark').click();assert.equal(await page.locator('#bookmark').innerText(),'Remove bookmark');
   await page.locator('#theme').click();await page.locator('#larger').click();await page.locator('#eyeComfort').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'comfort');assert.equal(await page.locator('#eyeComfort').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(243, 232, 210)');await page.reload();await page.waitForFunction(()=>document.querySelector('#heading').textContent==='Chapter 2');assert.equal(await page.locator('html').getAttribute('data-theme'),'comfort');assert.equal(await page.locator('#chapterLabel').innerText(),'Chapter 2 of 2');await page.locator('#eyeComfort').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
   await page.goto(base+'/read.html?book=99999&chapter=c0001');await page.waitForFunction(()=>document.querySelector('#heading').textContent==='Chapter 1');
   await page.goto(base+'/read.html?book=99998');await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('No approved native edition'));
   assert.equal(await page.locator('#content').innerText(),'');
   await context.close();
 }
 // Tamper with the manifest-pinned bytes, then verify the actual browser refuses to render them.
 await writeFile(path.join(dir,'native-books',String(book.id),book.version,'book.json'),data+' ');
 const context=await browser.newContext();const page=await context.newPage();await page.goto(base+'/read.html?book=99999');
 await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('integrity check failed'));
 assert.equal(await page.locator('#content').innerText(),'');await context.close();
 console.log('Passed desktop/mobile guest browser fixture: chapter navigation, direct URL, reload, bookmarks, typography, theme, text escaping, draft exclusion and tamper rejection. No authenticated production account tested.');
}finally{if(browser)await browser.close();if(server)await new Promise(resolve=>server.close(resolve));await rm(dir,{recursive:true,force:true})}
