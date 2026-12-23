// page behaviour check: swap flow, nav anchors, film player, faq, reduced motion, tab order
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
for(const [W,H] of [[1440,900],[390,844]]){const p=await(await b.newContext({viewport:{width:W,height:H},isMobile:W<700,hasTouch:W<700})).newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('http://127.0.0.1:5191/');await p.waitForTimeout(3500);
const tx=s=>p.$eval(s,e=>e.value!==undefined&&e.tagName==='INPUT'?e.value:e.textContent.trim());
await p.$eval('#swap',e=>{window.__lenis?__lenis.scrollTo(e,{immediate:true}):e.scrollIntoView()});await p.waitForTimeout(900);
const st=async l=>console.log(W,l,JSON.stringify({in:await tx('#pIn'),out:await tx('#pOut'),L:await tx('#pBalL'),U:await tx('#pBalU'),btn:await tx('#pSwap'),done:await tx('#pDone')}));
await st('start');await p.$eval('#pRange',e=>{e.value=e.max/2;e.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(500);await st('slid');await p.click('#pSwap');await p.waitForTimeout(2600);await st('swapped');await p.screenshot({path:`qa/r10/swap_${W}.png`});
await p.click('#flip',{force:true}).catch(e=>console.log('flip',e.message.slice(0,80)));await p.waitForTimeout(700);await st('flipped');
if(await p.$eval('#pReset',e=>e.offsetParent!==null)){await p.click('#pReset');await p.waitForTimeout(500);await st('reset');}
if(W>700)for(const a of await p.$$eval('header a[href^="#"], .nav a[href^="#"]',x=>[...new Set(x.map(e=>e.getAttribute('href')))])){if(a==='#')continue;await p.evaluate(h=>{const e=[...document.querySelectorAll(`.nav a[href="${h}"]`)].find(q=>q.offsetParent)||document.querySelector(`.nav a[href="${h}"]`);e.click()},a);await p.waitForTimeout(2200);console.log('nav',a,await p.$eval(a,e=>Math.round(e.getBoundingClientRect().top)));}
await p.evaluate(()=>document.querySelector('[data-film=trade]').click());await p.waitForTimeout(1500);console.log('player open',await p.$eval('#player',e=>e.open));await p.keyboard.press('Escape');await p.waitForTimeout(300);console.log('closed',!(await p.$eval('#player',e=>e.open)));
await p.$eval('.faq summary',e=>e.click());await p.waitForTimeout(600);console.log('faq',await p.$eval('.faq details',e=>e.open),'err',JSON.stringify(er));
if(W>700){await p.evaluate(()=>{scrollTo(0,0);document.activeElement.blur()});const seq=[];for(let i=0;i<14;i++){await p.keyboard.press('Tab');seq.push(await p.evaluate(()=>(document.activeElement.textContent||document.activeElement.id).trim().slice(0,22)));}console.log('tab',seq.join(' | '));}
await p.close();}
await b.close();})();
