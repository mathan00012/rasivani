(function(){
const sl=ms=>new Promise(r=>setTimeout(r,ms));
window.kS={};
// open draft by video id from the content list, then schedule
window.kSched=async(o)=>{kS={step:'find',id:o.id};try{
 let d0=null;for(let i=0;i<10;i++){d0=document.querySelector('ytcp-uploads-dialog');if(d0&&d0.offsetParent&&d0.querySelector('#next-button'))break;d0=null;await sl(500)}
 if(!d0){let row;for(let i=0;i<30;i++){row=[...document.querySelectorAll('ytcp-video-row')].find(r=>r.innerHTML.includes(o.id));if(row)break;await sl(500)}
 if(!row)throw new Error('row not found');
 const btn=[...row.querySelectorAll('ytcp-button, button')].find(b=>/Edit draft/i.test(b.innerText));if(!btn)throw new Error('no edit draft button: '+row.innerText.slice(0,80));btn.click();}
 let d;for(let i=0;i<40;i++){d=document.querySelector('ytcp-uploads-dialog');if(d&&d.querySelector('#next-button')&&d.offsetParent!==null)break;await sl(500)}
 await sl(2000);kS.step='steps';
 for(let i=0;i<3;i++){const st=d.querySelector('#second-container');if(st&&st.offsetParent)break;d.querySelector('#next-button').click();await sl(1500)}
 const ex=d.querySelector('#second-container-expand-button');if(ex&&ex.offsetParent)ex.click();await sl(1200);
 const sc=d.querySelector('#second-container');
 // date
 sc.querySelector('#datepicker-trigger').click();await sl(1000);
 const di=[...document.querySelectorAll('input')].find(i=>i.getAttribute('aria-label')==='Enter date'&&i.offsetParent);
 di.focus();di.select();document.execCommand('insertText',false,o.date);di.dispatchEvent(new Event('input',{bubbles:true}));await sl(400);
 di.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',keyCode:13,bubbles:true}));await sl(1000);
 // time
 const ti=sc.querySelector('#time-of-day-container input')||sc.querySelector('input');
 (sc.querySelector('#time-of-day-trigger')||ti).click();await sl(1000);
 const opt=[...document.querySelectorAll('tp-yt-paper-item')].find(i=>i.offsetParent&&i.innerText.replace(/\s/g,'')===o.time.replace(/\s/g,''));
 if(!opt)throw new Error('time option missing');opt.scrollIntoView({block:'center'});opt.click();await sl(800);
 {const b=[...sc.querySelectorAll('ytcp-button, button, ytcp-dropdown-trigger, [role=button]')].find(x=>/Time zone|GMT/i.test(x.innerText)&&x.offsetParent);if(b&&!/GMT\+0530/.test(sc.innerText)){b.click();await sl(1000);const it=[...document.querySelectorAll('tp-yt-paper-item')].find(i=>i.offsetParent&&/GMT\+0530\) Local Time/.test(i.innerText));it&&it.click();await sl(800)}}
 kS.set=sc.innerText.replace(/\s+/g,' ').slice(0,160)+' | '+[...sc.querySelectorAll('input')].map(i=>i.value).join(',');
 kS.title=(d.querySelector('#dialog-title, .dialog-title, h1')||{}).innerText;
 kS.step='set';
 // wait for checks
 for(let i=0;i<900;i++){const t=(d.querySelector('.progress-label')||{}).innerText||'';kS.prog=t;if(/Checks complete/i.test(t))break;await sl(2000)}
 kS.step='checked';
 if(!/GMT\+0530/.test(sc.innerText))throw new Error('timezone not IST: '+sc.innerText.slice(0,120));
 if(o.go){d.querySelector('#done-button').click();await sl(4000);const pop=document.querySelector('ytcp-video-share-dialog, ytcp-uploads-still-processing-dialog');kS.done=(document.body.innerText.match(/will be set to public on[^\n]*/)||[''])[0];const cl=[...document.querySelectorAll('ytcp-button, button')].find(b=>b.offsetParent&&/^Close$/i.test(b.innerText.trim()));cl&&cl.click();kS.step='done'}
 }catch(e){kS.err=String(e)}};
})();
