// own browser per worker: background tabs pause rAF
// node r8.js <outdir> <light|dark> [w h] [sel,sel,...] : one tab per batch, shoots each section (parallel tabs)
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core'); const fs=require('fs');
(async()=>{const [o,th,W=1440,H=900,list]=process.argv.slice(2);fs.mkdirSync(o,{recursive:true});
const S=(list||'#top,#try,#ltc,#story,#do,#trust,#detail,#engine,#earn,#machine,#native,#supply,.ratio,#alloc,#faq,#end,.foot').split(',');
const bs=[];const mk=async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});bs.push(b);return b.newContext({viewport:{width:+W,height:+H},hasTouch:+W<700,isMobile:+W<700});};
const errs=[];let ov=0;const q=[...S.entries()];
const work=async()=>{const p=await(await mk()).newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto((process.env.U||'http://127.0.0.1:5291/')+'?theme='+th,{waitUntil:'load'});await p.waitForTimeout(3500);ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
let n;while(n=q.shift()){const [i,s]=n;const y=await p.evaluate(s=>document.querySelector(s).getBoundingClientRect().top+scrollY-(s=='#top'?0:70),s);
await p.evaluate(v=>window.__lenis?window.__lenis.scrollTo(v,{immediate:true}):scrollTo(0,v),y);await p.waitForTimeout(1900);await p.screenshot({path:`${o}/${String(i).padStart(2,'0')}.png`});}};
await Promise.all([work(),work()]);console.log(th,W,'overflow',ov,'errors',JSON.stringify([...new Set(errs)]));for(const b of bs)await b.close();})();
