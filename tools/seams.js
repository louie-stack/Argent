// node tools/seams.js <url> [w] [h]: hides content and measures the brightness step at every section join (max channel, averaged over 6 rows each side)
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async()=>{const [u,W=1440,H=900]=process.argv.slice(2);
const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
const p=await(await b.newContext({viewport:{width:+W,height:+H}})).newPage();await p.goto(u,{waitUntil:'load'});await p.waitForTimeout(3000);
await p.addStyleTag({content:'.nav,.rail,.coin3d,main>section>*:not(.bd),.pin-spacer{visibility:hidden!important}main>section .bd *{visibility:visible}'});
const q=await(await b.newContext()).newPage();
for(const s of ['try','ltc','story','do','trust','detail','engine','earn','native','supply','faq']){
 const y=await p.evaluate(s=>document.getElementById(s).getBoundingClientRect().top+scrollY,s);
 await p.evaluate(v=>window.__lenis?window.__lenis.scrollTo(v,{immediate:true}):scrollTo(0,v),y-H/2);await p.waitForTimeout(500);
 const top=await p.evaluate(s=>document.getElementById(s).getBoundingClientRect().top,s);
 const img=(await p.screenshot()).toString('base64');
 const r=await q.evaluate(async([d,t])=>{const i=new Image();i.src='data:image/png;base64,'+d;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);
  const m=(y,X,w)=>{const a=x.getImageData(X,y,w,6).data,o=[0,0,0];for(let k=0;k<a.length;k+=4)for(let j=0;j<3;j++)o[j]+=a[k+j];return o.map(v=>v/(a.length/4))};
  let worst=0,n=8,w=Math.floor(i.width/n);for(let k=0;k<n;k++){const A=m(Math.round(t)-7,k*w,w),B=m(Math.round(t)+1,k*w,w);worst=Math.max(worst,...A.map((v,j)=>Math.abs(v-B[j])))}
  return [worst.toFixed(2),m(Math.round(t)+1,0,i.width).map(Math.round).join()]},[img,top]);
 console.log(s.padEnd(8),'step',r[0],'rgb',r[1]);}
await b.close();})();
