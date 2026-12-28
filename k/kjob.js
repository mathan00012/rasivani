(function(){
const B='https://raw.githubusercontent.com/mathan00012/rasivani/1a18fac07f09dd5218dc3545847931d038c06467/k/';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
window.kStat={};
window.kJob=async(o)=>{kStat={step:'fetch',L:o.L,kind:o.kind};try{
 const KM=await (await fetch(B+'meta.json')).json(); const m=KM[o.L][o.kind];
 const bs=[];for(const p of o.parts){const r=await fetch(B+p);if(!r.ok)throw new Error(p+r.status);bs.push(await r.blob());kStat.got=(kStat.got||0)+1}
 const f=new File(bs,o.name,{type:'video/mp4'});kStat.step='put';
 for(let i=0;i<20&&!document.querySelector('ytcp-uploads-file-picker input[type=file]');i++)await sl(500);
 let inp=document.querySelector('ytcp-uploads-file-picker input[type=file]');let dt=new DataTransfer();dt.items.add(f);inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));
 let d;for(let i=0;i<40;i++){d=document.querySelector('ytcp-uploads-dialog');if(d&&d.querySelector('#title-textarea #textbox'))break;await sl(500)}
 await sl(2500);
 const set=(el,t)=>{el.focus();document.execCommand('selectAll');document.execCommand('insertText',false,t);el.dispatchEvent(new Event('input',{bubbles:true}));return el.innerText.trim()};
 const title=m.titles[o.t||0]; let desc=m.desc; if(o.link)desc=desc.replace('[LONG VIDEO LINK]',o.link);
 const a=set(d.querySelector('#title-textarea #textbox'),title);const b=set(d.querySelector('#description-textarea #textbox'),desc);
 kStat.titleOK=a===title;kStat.descOK=b.replace(/\s+/g,' ')===desc.replace(/\s+/g,' ');
 if(o.thumb){const tb=await (await fetch(B+o.thumb)).blob();const ti=[...d.querySelectorAll('input[type=file]')].find(i=>(i.accept||'').includes('image'));if(ti){dt=new DataTransfer();dt.items.add(new File([tb],'t.jpg',{type:'image/jpeg'}));ti.files=dt.files;ti.dispatchEvent(new Event('change',{bubbles:true}));kStat.thumb=true}}
 const tg=d.querySelector('#toggle-button');if(tg&&/more/i.test(tg.innerText))tg.click();await sl(1500);
 for(const drop of o.drop||[]){const c=[...d.querySelectorAll('ytcp-chip')].find(c=>c.innerText.trim()===drop);if(c){(c.querySelector('#delete-icon')||c.querySelector('tp-yt-iron-icon')).click();await sl(400)}}
 const ti2=d.querySelector('input[aria-label="Tags"]');ti2.focus();ti2.value=m.tags.join(',')+',';ti2.dispatchEvent(new Event('input',{bubbles:true}));await sl(800);ti2.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',keyCode:13,bubbles:true}));await sl(800);
 kStat.chips=[...d.querySelectorAll('ytcp-chip')].map(c=>c.innerText.trim());
 for(const n of ['VIDEO_MADE_FOR_KIDS_NOT_MFK','VIDEO_PAID_PRODUCT_PLACEMENT_NO','VIDEO_HAS_ALTERED_CONTENT_YES']){const r=d.querySelector(`tp-yt-paper-radio-button[name="${n}"]`);if(r&&r.getAttribute('aria-checked')!=='true'){r.click();await sl(300)}}
 kStat.radios=[...d.querySelectorAll('tp-yt-paper-radio-button[aria-checked="true"]')].map(r=>r.getAttribute('name'));
 for(let i=0;i<60;i++){const ln=[...d.querySelectorAll('a')].find(a=>/youtu\.be\/|\/shorts\//.test(a.href));if(ln){kStat.link=ln.href;break}await sl(1000)}
 for(let i=0;i<600;i++){const t=(d.querySelector('.progress-label, ytcp-video-upload-progress')||{}).innerText||'';kStat.prog=t;if(/complete|Checking|Processing|SD|HD/i.test(t)&&!/Uploading/i.test(t))break;await sl(2000)}
 kStat.step='filled'}catch(e){kStat.err=String(e)}};
})();
