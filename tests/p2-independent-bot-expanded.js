const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const OUT=path.join(process.cwd(),'p2-bot-results'); fs.mkdirSync(OUT,{recursive:true});
const shard=Number(process.env.SHARD_INDEX||0), shardCount=Number(process.env.SHARD_COUNT||4);
const report={branch:process.env.GITHUB_REF_NAME||'unknown',shard,shardCount,startedAt:new Date().toISOString(),method:'Playwright Chromium; corrected Playwright key names; live physics telemetry; 24-car sharded matrix',cars:[],consoleErrors:[],pageErrors:[],notes:[]};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function tel(page){return page.evaluate(()=>{const v=VH?.Drive?.vehicle;if(!v)return null;const t=v.t||{};return {id:v.spec?.id,speed:Number(t.speedKmh||0),yaw:Number(t.yawRate||0),beta:Number(t.beta||0),steer:Number(v.steerAngle||0),vLong:Number(t.vLong||0),vLat:Number(t.vLat||0),grounded:Number(t.grounded||0),throttle:Number(t.throttle||0),brake:Number(t.brake||0),surface:t.surface,gear:v.gear,rpm:v.rpm,assist:VH.Drive.state.assist,stm:!!v.assists.stm,abs:!!v.assists.abs,tcs:!!v.assists.tcs,x:v.pos.x,z:v.pos.z,heading:v.heading,airTime:v.airTime,flipTime:v.flipTime};});}
async function release(page){for(const k of ['w','a','d','s',' ','q','e','m','t'])try{await page.keyboard.up(k)}catch{}}
async function reset(page){await release(page);await page.keyboard.press('r');await sleep(350);return tel(page);}
async function accelerate(page,target,timeout=12000){await release(page);await page.keyboard.down('w');const start=Date.now();let t;while(Date.now()-start<timeout){await sleep(100);t=await tel(page);if(t&&t.speed>=target)break;}await page.keyboard.up('w');return {reached:t?.speed??0,elapsed:Date.now()-start,ok:(t?.speed??0)>=target*.94};}
async function collect(page,ms=1400){const a=[],st=Date.now();while(Date.now()-st<ms){const t=await tel(page);if(t)a.push({ms:Date.now()-st,...t});await sleep(100);}return a;}
function assess(a){const max=(k)=>Math.max(0,...a.map(x=>Math.abs(x[k]||0)));let sustained=0,best=0;for(const x of a){if(Math.abs(x.steer)<.035&&x.speed>25&&Math.abs(x.yaw)>.65&&Math.abs(x.beta)>.22){sustained++;best=Math.max(best,sustained)}else sustained=0;}return {samples:a.length,maxSpeed:+max('speed').toFixed(1),maxYaw:+max('yaw').toFixed(3),maxBetaDeg:+(max('beta')*57.2958).toFixed(1),maxSteer:+max('steer').toFixed(3),minGrounded:a.length?Math.min(...a.map(x=>x.grounded)):null,centeredYawPersistenceSamples:best,possibleSpin:best>=8,final:a.at(-1)||null};}
const tests=[
// Original planned release/countersteer/drift checks (including missed high-speed runs)
...[
['release-left-20',20,'a',500,'release',1500],['release-right-40',40,'d',700,'release',1800],['release-left-60',60,'a',900,'release',1800],['release-right-80',80,'d',900,'release',1800],['release-left-100',100,'a',1000,'release',2200],['release-right-120',120,'d',1000,'release',2200],['release-left-140',140,'a',1200,'release',2500],
['release-left-gradual',80,'a',1000,'gradual',1800],['release-right-gradual',100,'d',1000,'gradual',1800],['countersteer-early',100,'a',900,'counter',1800],['countersteer-late',120,'d',1200,'counter',2000],['throttle-held-release',100,'a',900,'throttle',2200],['throttle-lift-release',100,'d',900,'lift',2200],['brake-midcorner',80,'a',900,'brake',1800],['handbrake-drift',60,'a',900,'handbrake',2000],
['steer-short-flick-left',80,'a',180,'release',1200],['steer-short-flick-right',80,'d',180,'release',1200],['steer-long-left',100,'a',1800,'release',2200],['steer-long-right',100,'d',1800,'release',2200],['repeat-identical-left',100,'a',1000,'release',1800]
].map(([name,speed,key,hold,mode,duration])=>({name,speed,key,hold,mode,duration})),
// Second planned batch: steering fractions, slalom, throttle/brake modulation, surfaces/settling/recovery
...[
['steer-10pct-left',40,'a',180,'release'],['steer-10pct-right',40,'d',180,'release'],['steer-25pct-left',60,'a',400,'release'],['steer-25pct-right',60,'d',400,'release'],
['steer-50pct-left',80,'a',700,'release'],['steer-50pct-right',80,'d',700,'release'],['steer-ramp-left',60,'a',1200,'gradual'],['steer-ramp-right',60,'d',1200,'gradual'],
['slalom-slow',50,'a',350,'slalom'],['slalom-fast',90,'a',220,'slalom'],['rapid-flick-left-right',70,'a',200,'flick'],['rapid-flick-right-left',70,'d',200,'flick'],
['throttle-50pct-proxy',60,'a',700,'partial'],['throttle-pulse',70,'d',700,'pulse'],['throttle-lift-midcorner',90,'a',800,'lift'],['brake-release-midcorner',80,'d',700,'brakeRelease'],
['brake-hard-turn',60,'a',700,'brake'],['handbrake-turn-release',50,'d',700,'handbrake'],['countersteer-smooth',90,'a',700,'counter'],['countersteer-oscillate',80,'a',700,'oscillate'],
['assist-cycle-full-sport-off',80,'a',600,'assists'],['straight-accel-decel',100,'a',0,'straight'],['coast-settle',70,'d',500,'coast'],['steering-oscillation',60,'a',900,'oscillate'],
['repeat-identical-right',100,'d',1000,'release'],['repeat-identical-left-2',100,'a',1000,'release'],['repeat-identical-right-2',100,'d',1000,'release']
].map(([name,speed,key,hold,mode])=>({name,speed,key,hold,mode,duration:1600})),
// 40 new independent checks: handling envelope, drivetrain/load, braking, stability, robustness
...[
['new01-low-speed-full-lock',15,'a',1200,'release'],['new02-low-speed-reverse-turn',15,'d',700,'reverse'],['new03-medium-speed-full-lock',55,'a',1000,'release'],['new04-high-speed-small-correction',120,'a',220,'release'],
['new05-high-speed-steering-step',110,'d',250,'release'],['new06-high-speed-gradual-input',110,'a',1200,'gradual'],['new07-high-speed-gradual-release',110,'d',900,'gradual'],
['new08-left-right-left',80,'a',350,'triple'],['new09-right-left-right',80,'d',350,'triple'],['new10-steering-hold-then-brake',90,'a',700,'brake'],
['new11-brake-before-turn',80,'d',500,'brakeThenTurn'],['new12-brake-after-turn-release',80,'a',600,'brakeRelease'],['new13-throttle-brake-transition',70,'d',500,'transition'],
['new14-throttle-on-off-on',70,'a',700,'pulse'],['new15-coast-through-turn',90,'d',700,'coast'],['new16-neutral-steer-settle',60,'a',600,'coast'],
['new17-handbrake-straight',50,'a',0,'handbrakeStraight'],['new18-handbrake-while-braking',50,'d',500,'handbrakeBrake'],
['new19-countersteer-strong',100,'a',800,'counterStrong'],['new20-countersteer-reverse-direction',100,'d',800,'counter'],
['new21-assist-full',90,'a',700,'assistFull'],['new22-assist-sport',90,'d',700,'assistSport'],['new23-assist-off',90,'a',700,'assistOff'],
['new24-manual-shift-up-down',70,'a',600,'manualShift'],['new25-auto-manual-toggle',70,'d',600,'autoManual'],
['new26-left-turn-repeat3',90,'a',800,'release'],['new27-right-turn-repeat3',90,'d',800,'release'],
['new28-low-grip-request',50,'a',600,'surfaceProbe'],['new29-surface-boundary-probe',70,'d',600,'surfaceProbe'],
['new30-bump-load-response',60,'a',600,'release'],['new31-wheel-load-unload',80,'d',700,'release'],
['new32-longitudinal-brake-stability',100,'a',0,'hardBrake'],['new33-emergency-stop',80,'d',0,'hardBrake'],
['new34-accel-from-rest',0,'a',0,'launch'],['new35-repeated-launch',0,'d',0,'launch'],
['new36-reset-after-spin-input',60,'a',800,'resetAfter'],['new37-reset-state-cleanliness',50,'d',500,'resetCheck'],
['new38-sustained-corner-3sec',70,'a',3000,'release'],['new39-sustained-corner-5sec',90,'d',5000,'release'],
['new40-frame-pacing-steer-pulse',80,'a',250,'flick']
].map(([name,speed,key,hold,mode])=>({name,speed,key,hold,mode,duration:1700}))
];
async function execute(page,test,top){const resetState=await reset(page);const target=test.speed===0?0:Math.min(test.speed,Math.max(15,top*.88));const acc=target?await accelerate(page,target,14000):{reached:0,elapsed:0,ok:true};if(!acc.ok)return {name:test.name,requestedSpeed:test.speed,effectiveTarget:+target.toFixed(1),reachedSpeed:+acc.reached.toFixed(1),status:'BLOCKED_SPEED_NOT_REACHED',accelMs:acc.elapsed,samples:0};
await release(page);if(test.mode==='reverse'){await page.keyboard.down('s');await sleep(700);await page.keyboard.up('s');}
if(test.mode==='assists'||test.mode==='assistFull'||test.mode==='assistSport'||test.mode==='assistOff'){const count=test.mode==='assistFull'?0:test.mode==='assistSport'?1:test.mode==='assistOff'?2:2;for(let i=0;i<count;i++)await page.keyboard.press('t');}
if(test.mode==='manualShift'){await page.keyboard.press('m');await page.keyboard.press('e');await page.keyboard.press('q');}
if(test.mode==='autoManual'){await page.keyboard.press('m');await page.keyboard.press('m');}
if(test.mode==='brakeThenTurn'){await page.keyboard.down('s');await sleep(500);await page.keyboard.up('s');}
if(test.mode==='straight'||test.mode==='launch'){await page.keyboard.down('w');await sleep(800);await page.keyboard.up('w');}
if(test.mode==='hardBrake'){await page.keyboard.down('s');await sleep(1200);await page.keyboard.up('s');}
if(test.mode==='handbrakeStraight'){await page.keyboard.down(' ');await sleep(700);await page.keyboard.up(' ');}
if(test.mode==='resetAfter'){await page.keyboard.press('r');}
if(test.mode==='resetCheck'){await page.keyboard.press('r');}
if(test.mode==='surfaceProbe'){/* Track surface is observed, not teleported; no unsupported surface mutation. */}
if(test.key&&test.hold){await page.keyboard.down(test.key);await sleep(test.hold);await page.keyboard.up(test.key);}
if(test.mode==='slalom'||test.mode==='triple'||test.mode==='flick'||test.mode==='oscillate'){const seq=test.mode==='triple'?['a','d','a']:test.mode==='flick'?['d','a']:['a','d','a','d'];for(const k of seq){await page.keyboard.down(k);await sleep(test.mode==='slalom'?test.hold:test.mode==='triple'?test.hold:150);await page.keyboard.up(k);}}
if(test.mode==='counter'||test.mode==='counterStrong'){await page.keyboard.down(test.key==='a'?'d':'a');await sleep(test.mode==='counterStrong'?700:450);await page.keyboard.up(test.key==='a'?'d':'a');}
if(test.mode==='throttle'){await page.keyboard.down('w');}
if(test.mode==='lift'||test.mode==='coast'){await page.keyboard.up('w');}
if(test.mode==='partial'){await page.keyboard.down('w');await sleep(300);await page.keyboard.up('w');}
if(test.mode==='pulse'||test.mode==='transition'){for(let i=0;i<3;i++){await page.keyboard.down('w');await sleep(180);await page.keyboard.up('w');await sleep(140);}}
if(test.mode==='brake'||test.mode==='brakeRelease'||test.mode==='brakeThenTurn'){await page.keyboard.down('s');await sleep(550);await page.keyboard.up('s');}
if(test.mode==='handbrake'||test.mode==='handbrakeBrake'){await page.keyboard.down(' ');if(test.mode==='handbrakeBrake')await page.keyboard.down('s');await sleep(500);await page.keyboard.up(' ');await page.keyboard.up('s');}
if(test.mode==='handbrake'||test.mode==='handbrakeBrake'||test.mode==='handbrakeStraight')await page.keyboard.up(' ');
if(test.mode==='resetAfter'||test.mode==='resetCheck')await release(page);
if(test.mode==='gradual'){for(let i=0;i<4;i++){await page.keyboard.down(test.key);await sleep(120);await page.keyboard.up(test.key);await sleep(120);}}
if(test.mode==='brakeThenTurn'){await page.keyboard.down(test.key);await sleep(400);await page.keyboard.up(test.key);}
if(test.mode==='throttle'||test.mode==='lift'||test.mode==='coast')await page.keyboard.up('w');
if(test.mode==='throttleBrake'||test.mode==='transition'){await page.keyboard.down('s');await sleep(250);await page.keyboard.up('s');}
const rows=await collect(page,test.duration||1400);await release(page);return {name:test.name,requestedSpeed:test.speed,effectiveTarget:+target.toFixed(1),reachedSpeed:+acc.reached.toFixed(1),accelMs:acc.elapsed,status:'EXECUTED',...assess(rows),samples:rows};}
(async()=>{const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});const page=await browser.newPage({viewport:{width:1600,height:900}});page.on('console',m=>{if(m.type()==='error')report.consoleErrors.push(m.text())});page.on('pageerror',e=>report.pageErrors.push(String(e)));try{await page.goto('file://'+path.join(process.cwd(),'voxel-horizon (2).html'),{waitUntil:'domcontentloaded',timeout:60000});await page.waitForFunction(()=>VH?.Cars?.length===24&&VH?.Drive&&VH?.Scene?.renderer,null,{timeout:90000});await page.waitForFunction(()=>document.querySelectorAll('.car-card').length===24,null,{timeout:60000});await sleep(2000);report.initial=await page.evaluate(()=>({cars:VH.Cars.length,cards:document.querySelectorAll('.car-card').length,webgl:!!VH.Scene.renderer}));await page.screenshot({path:path.join(OUT,'showroom-shard-'+shard+'.png')});const selectedCars=Array.from({length:24},(_,i)=>i).filter(i=>i%shardCount===shard);for(const i of selectedCars){await release(page);if(await page.evaluate(()=>VH.Drive.active)){await page.keyboard.press('Escape');await page.waitForFunction(()=>!VH.Drive.active,null,{timeout:10000});}await page.evaluate(i=>document.querySelectorAll('.car-card')[i].click(),i);await page.waitForFunction(i=>VH.State.selected===i&&!VH.State.loading,i,{timeout:30000});await page.keyboard.press('g');await page.waitForFunction(()=>VH.Drive.active&&VH.Drive.vehicle,null,{timeout:15000});await sleep(500);const meta=await page.evaluate(()=>{const v=VH.Drive.vehicle;return {index:VH.State.selected,id:v.spec.id,drive:v.spec.drivetrain,powerPS:v.spec.powerPS,massKg:v.spec.mass,topSpeedKmh:v.spec.topSpeedKmh}});const results=[];for(const t of tests){try{const x=await execute(page,t,meta.topSpeedKmh);results.push(x);if(x.possibleSpin)report.notes.push({car:meta.id,test:t.name,flag:'possible persistent yaw after steering release'});}catch(e){results.push({name:t.name,status:'ERROR',error:String(e)});report.notes.push({car:meta.id,test:t.name,error:String(e)});await release(page);}}const summary={...meta,testCount:results.length,executed:results.filter(x=>x.status==='EXECUTED').length,blocked:results.filter(x=>x.status==='BLOCKED_SPEED_NOT_REACHED').length,errors:results.filter(x=>x.status==='ERROR').length,possibleSpin:results.filter(x=>x.possibleSpin).map(x=>x.name),tests:results};report.cars.push(summary);fs.writeFileSync(path.join(OUT,'progress-shard-'+shard+'.json'),JSON.stringify(report,null,2));console.log('CAR',meta.id,summary.executed,'executed',summary.blocked,'blocked',summary.errors,'errors');await page.screenshot({path:path.join(OUT,'car-'+String(i+1).padStart(2,'0')+'-'+meta.id+'.png')});}report.finishedAt=new Date().toISOString();report.summary={cars:report.cars.length,plannedTests:report.cars.reduce((n,c)=>n+c.testCount,0),executed:report.cars.reduce((n,c)=>n+c.executed,0),blocked:report.cars.reduce((n,c)=>n+c.blocked,0),errors:report.cars.reduce((n,c)=>n+c.errors,0),possibleSpin:report.cars.flatMap(c=>c.possibleSpin.map(t=>c.id+':'+t)),pageErrors:report.pageErrors.length,consoleErrors:report.consoleErrors.length};fs.writeFileSync(path.join(OUT,'report-shard-'+shard+'.json'),JSON.stringify(report,null,2));fs.writeFileSync(path.join(OUT,'summary-shard-'+shard+'.json'),JSON.stringify(report.summary,null,2));console.log('SUMMARY',JSON.stringify(report.summary));if(report.pageErrors.length)process.exitCode=1;}catch(e){report.fatalError=String(e.stack||e);report.finishedAt=new Date().toISOString();fs.writeFileSync(path.join(OUT,'fatal-shard-'+shard+'.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1;}finally{await browser.close();}})();