// node r10.js <out dir> <w> <h> y1,y2,.. | sel@offsetVh,... : real-GPU shots, eased scroll so the coin and water behave
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');const fs=require('fs');
(async()=>{const [o,W,H,list]=process.argv.slice(2);fs.mkdirSync(o,{recursive:true});
const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
const p=await(await b.newContext({viewport:{width:+W,height:+H},deviceScaleFactor:+(process.env.DPR||1),isMobile:+W<700,hasTouch:+W<700})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});
await p.goto(process.env.U||'http://127.0.0.1:5191/',{waitUntil:'load'});await p.waitForTimeout(4200);let k=0,cur=0;
for(const it of list.split(',')){const y=await p.evaluate(s=>{const [q,o]=s.split('@');if(!isNaN(q))return +q*innerHeight;const e=document.querySelector(q);return e.getBoundingClientRect().top+scrollY+(+o||0)*innerHeight},it);
const n=Math.max(6,Math.min(40,Math.round(Math.abs(y-cur)/90)));for(let i=1;i<=n;i++){await p.evaluate(v=>{window.__lenis?__lenis.scrollTo(v,{immediate:true}):scrollTo(0,v)},cur+(y-cur)*i/n);await p.waitForTimeout(24);}cur=y;
await p.waitForTimeout(+(process.env.WAIT||500));await p.screenshot({path:`${o}/s${String(k++).padStart(2,'0')}.png`});}
console.log('height',await p.evaluate(()=>document.documentElement.scrollHeight/innerHeight),'overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'errors',JSON.stringify([...new Set(errs)]));await b.close();})();
