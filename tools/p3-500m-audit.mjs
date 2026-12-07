import fs from 'node:fs';
import vm from 'node:vm';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';
const file=path.resolve('voxel-horizon-p3-500m-test.html');
const html=fs.readFileSync(file,'utf8');
const findings=[],checks=[];
const check=(name,ok,detail='')=>{checks.push({name,status:ok?'PASS':'FAIL',detail});if(!ok)findings.push({name,detail});};
check('HTML document shell',/<!doctype html>/i.test(html)&&/<html[\s>]/i.test(html)&&/<\/html>/i.test(html));
check('Three.js embedded bundle',/THREE\.REVISION|REVISION:/.test(html)&&/WebGLRenderer/.test(html));
check('P500 bootstrap',/VH\.P500Main\s*=\s*\(/.test(html)&&/VH\.P500Main\.init/.test(html));
check('Enter key shortcut is implemented',/e\.code\s*===\s*['\"]Enter['\"]|e\.key\s*===\s*['\"]Enter['\"]/.test(html),'The UI advertises Enter, but the P500 key handler does not implement it.');
check('terrain API declared',/VH\.P500Terrain\s*=/.test(html));
check('physics bridge declared',/makeWorldContract|ground\s*\(|contact\s*\(/.test(html));
check('chunk manager declared',/ChunkManager/.test(html));
check('LOD evidence',/LOD|lod/i.test(html));
check('worker evidence',/new\s+Worker|Blob\s*\(/.test(html));
check('P500 greedy meshing evidence',/P500[^\n]{0,80}Greedy|Greedy[^\n]{0,80}P500|function\s+greedy/i.test(html));
check('integer voxel-column source',!/function\s+rawHeight\(x,\s*z\)[\s\S]{0,2500}return\s+h;/.test(html),'Terrain is generated from a continuous floating-point height field.');
check('side faces are not height-capped',!/Math\.min\(step,\s*h\s*-\s*nh\)/.test(html),'Side faces are capped to one LOD step, leaving larger height differences incomplete.');
check('Worker uses real Transferable list',!/self\.postMessage\(\s*\{\s*id\s*,\s*result\s*:\s*r\s*,\s*transfer\s*:/.test(html),'Transfer list is embedded in the message payload instead of being the second postMessage argument.');
check('road segment orientation formula',!/rotation\.y\s*=\s*-Math\.atan2\(bz\s*-\s*az,\s*bx\s*-\s*ax\)/.test(html),'BoxGeometry length axis is Z, but the current rotation formula misaligns road segments.');
check('P2 vehicle model visual is reused',!/new THREE\.BoxGeometry\(2\.0,\s*1\.1,\s*4\.4\)/.test(html),'P500 drive mode renders a placeholder box car rather than the selected P2 vehicle model.');
check('required P500 DOM nodes',['p500-container','p500-panel','p500-info','p500-status'].every(id=>html.includes('id="'+id+'"')));
check('placeholder script src',!/<script\s+src=["']\/\*\s*three bundled below\s*\*\/["']\s*><\/script>/i.test(html),'A script element points to a comment-like URL rather than a real resource.');
check('24-car catalogue marker',/Cars\s*=\s*\[/.test(html)&&/collectionPosition/.test(html));
let inline=0,syntaxErrors=[];
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(/\bsrc\s*=/.test(m[1])||!m[2].trim())continue;inline++;try{new vm.Script(m[2],{filename:'inline-script-'+inline+'.js'});}catch(e){syntaxErrors.push({script:inline,error:e.message});}}
check('inline JavaScript syntax',syntaxErrors.length===0,JSON.stringify(syntaxErrors));
const server=http.createServer((req,res)=>{if(req.url==='/'||req.url.startsWith('/voxel-horizon-p3-500m-test.html')){res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});res.end(html);}else{res.writeHead(404);res.end('not found');}});
await new Promise(resolve=>server.listen(4173,'127.0.0.1',resolve));
let browser;
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 const page=await browser.newPage({viewport:{width:1365,height:768},deviceScaleFactor:1});
 await page.addInitScript(()=>{const NativeWorker=window.Worker;window.__auditWorker={created:0,errors:[],messages:0};window.Worker=new Proxy(NativeWorker,{construct(target,args){const w=new target(...args);window.__auditWorker.created++;w.addEventListener('error',e=>window.__auditWorker.errors.push(e.message||'worker error'));w.addEventListener('message',()=>window.__auditWorker.messages++);return w;}});});
 const pageErrors=[],consoleErrors=[],badResponses=[],failedRequests=[];
 page.on('pageerror',e=>pageErrors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')consoleErrors.push(m.text());});
 page.on('response',r=>{if(r.status()>=400)badResponses.push({status:r.status(),url:r.url()});});
 page.on('requestfailed',r=>failedRequests.push({url:r.url(),error:r.failure()?.errorText}));
 await page.goto('http://127.0.0.1:4173/voxel-horizon-p3-500m-test.html',{waitUntil:'domcontentloaded',timeout:30000});
 await page.waitForTimeout(9000);
 const initial=await page.evaluate(()=>({title:document.title,status:document.querySelector('#p500-status')?.textContent||'missing',info:document.querySelector('#p500-info')?.textContent||'missing',canvas:[...document.querySelectorAll('canvas')].map(c=>({id:c.id,width:c.width,height:c.height,rect:{w:c.getBoundingClientRect().width,h:c.getBoundingClientRect().height}})),buttons:[...document.querySelectorAll('#p500-panel button')].map(b=>({id:b.id,text:b.textContent.trim(),disabled:b.disabled})),threeRevision:window.THREE?.REVISION||null,vhKeys:window.VH?Object.keys(window.VH).filter(k=>/^P500/.test(k)):[],webgl:!!document.querySelector('canvas')?.getContext('webgl2')||!!document.querySelector('canvas')?.getContext('webgl')}));
 check('browser document loaded',initial.title.includes('P3 500m'));
 check('P500 initialization status',/初期化完了/.test(initial.status),initial.status);
 check('canvas created',initial.canvas.length>0,JSON.stringify(initial.canvas));
 check('WebGL context available',initial.webgl);
 check('P500 entry button exists',initial.buttons.some(b=>b.id==='p500-enter'),JSON.stringify(initial.buttons));
 await page.screenshot({path:'audit-desktop.png',fullPage:false});
 const voxelProbe=await page.evaluate(()=>{const t=window.VH?.P500Terrain;if(!t)return null;let nonInteger=0,total=0;for(let x=-240;x<=240;x+=24)for(let z=-240;z<=240;z+=24){const h=t.rawHeight(x,z);total++;if(Math.abs(h-Math.round(h))>1e-6)nonInteger++;}return{nonInteger,total};});
 check('runtime integer-height voxel probe',!!voxelProbe&&voxelProbe.nonInteger===0,JSON.stringify(voxelProbe));
 check('terrain chunks actually loaded',/chunk\s+[1-9]/i.test(initial.info),initial.info);
 const workerProbe=await page.evaluate(()=>window.__auditWorker||null);
 check('Worker was created',!!workerProbe&&workerProbe.created>0,JSON.stringify(workerProbe));
 check('Worker produced chunk results',!!workerProbe&&workerProbe.messages>0,JSON.stringify(workerProbe));
 check('Worker has no runtime errors',!!workerProbe&&workerProbe.errors.length===0,JSON.stringify(workerProbe));
 if(initial.buttons.some(b=>b.id==='p500-enter')){
  await page.keyboard.press('Enter');await page.waitForTimeout(500);
  const enterKeyStatus=await page.locator('#p500-status').textContent();
  check('Enter key starts driving as advertised',/^ドライブ開始。/.test(enterKeyStatus||''),enterKeyStatus||'');
  if(!/^ドライブ開始。/.test(enterKeyStatus||'')){await page.locator('#p500-enter').click();await page.waitForTimeout(1200);}
  else {await page.waitForTimeout(700);}
  const entered=await page.locator('#p500-status').textContent();
  check('vehicle enter interaction',/^ドライブ開始。/.test(entered||''),entered||'');
  await page.keyboard.press('c');await page.waitForTimeout(200);await page.keyboard.press('r');await page.waitForTimeout(200);await page.keyboard.press('Escape');await page.waitForTimeout(900);
  const exited=await page.locator('#p500-status').textContent();
  const infoAfterExit=await page.locator('#p500-info').textContent();
  check('Escape actually exits vehicle',/drive off/i.test(infoAfterExit||''),infoAfterExit||'');
  check('Escape provides visible exit feedback',/降車しました/.test(exited||''),exited||'');
 }
 await page.screenshot({path:'audit-after-controls.png',fullPage:false});
 check('no uncaught page errors',pageErrors.length===0,JSON.stringify(pageErrors));
 const appBad=badResponses.filter(x=>!x.url.includes('/cdn-cgi/rum'));
 check('no application HTTP 4xx/5xx responses',appBad.length===0,JSON.stringify(appBad));
 const appFailed=failedRequests.filter(x=>!x.url.includes('/cdn-cgi/rum'));
 check('no failed application network requests',appFailed.length===0,JSON.stringify(appFailed));
 fs.writeFileSync('browser-observations.json',JSON.stringify({initial,pageErrors,consoleErrors,badResponses,failedRequests},null,2));
}catch(e){findings.push({name:'browser execution',detail:e.stack||String(e)});checks.push({name:'browser execution',status:'FAIL',detail:e.message});}
finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
const report={file,bytes:Buffer.byteLength(html),checks,findings,summary:{passed:checks.filter(x=>x.status==='PASS').length,failed:checks.filter(x=>x.status==='FAIL').length}};
fs.writeFileSync('audit-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));if(report.summary.failed>0)process.exitCode=1;
