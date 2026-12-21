// drives the newcomer path: hero button, swap x2, drain, start over; and the theme toggle + memory
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');const U=process.env.U||'http://127.0.0.1:5291/';
const go=async(W,H,name)=>{const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
const p=await(await b.newContext({viewport:{width:W,height:H}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U,{waitUntil:'load'});await p.waitForTimeout(3200);await p.click('.hero .pill--ink');await p.waitForTimeout(2600);await p.screenshot({path:`qa/r8/${name}_1.png`});
const st=()=>p.evaluate(()=>['pIn','pOut','pPrice','pImpact','pBalL','pBalU','plX','plY','pSwap','pDone'].map(i=>document.getElementById(i).textContent).join(' | ')+' max='+pRange.max+' reset='+!pReset.hidden);
console.log(name,await st());await p.click('#pSwap');await p.waitForTimeout(2200);console.log(await st());
await p.evaluate(()=>{pRange.value=40;pRange.dispatchEvent(new Event('input'))});await p.screenshot({path:`qa/r8/${name}_2.png`});await p.click('#pSwap');await p.click('#pSwap').catch(()=>{});await p.waitForTimeout(2200);console.log(await st());
await p.evaluate(()=>{pRange.value=100;pRange.dispatchEvent(new Event('input'))});await p.click('#pSwap');await p.waitForTimeout(2200);console.log(await st(),'disabled',await p.isDisabled('#pSwap'));
await p.click('#pReset');console.log(await st());
await p.click('#themeBtn');await p.waitForTimeout(900);console.log('theme',await p.evaluate(()=>[document.documentElement.dataset.theme,getComputedStyle(document.body).backgroundColor,document.querySelector('video').currentSrc.slice(-24),themeBtn.getAttribute('aria-label')]));
await p.reload();await p.waitForTimeout(2500);console.log('after reload',await p.evaluate(()=>[document.documentElement.dataset.theme,scrollX,document.documentElement.scrollWidth-innerWidth]),'errors',errs);await b.close();};
Promise.all([go(1440,900,'desk'),go(390,844,'phone')]);
