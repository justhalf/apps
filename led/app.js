(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),copy=x=>JSON.parse(JSON.stringify(x)),clamp=(x,l=0,h=100)=>Math.min(h,Math.max(l,x)),id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const paths={
history:'M3 11a9 9 0 1 1 2.4 7M3 4v7h6M12 7v5l3 2',gear:'M10 2h4l.6 2.5 2.2.9 2.3-1.2 2.7 2.7-1.2 2.3.9 2.2 2.2.5v3.4l-2.4.7-.9 2.1 1.1 2.1-2.7 2.7-2.2-1.2-2.1.8-.6 2.4h-3.8l-.7-2.4-2.1-.8-2.2 1.2-2.7-2.7 1.2-2.1L2.7 16l-2.4-.6V12l2.4-.6.9-2.2-1.2-2.3 2.7-2.7 2.2 1.2 2.1-.9Z M16 13.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
home:'M3 10 12 3l9 7v10H3ZM9 20v-7h6v7',close:'M6 6l12 12M6 18 18 6',plus:'M12 4v16M4 12h16',minus:'M4 12h16',left:'M20 12H4m6-6-6 6 6 6',right:'M4 12h16m-6-6 6 6-6 6',up:'M12 20V4m-6 6 6-6 6 6',down:'M12 4v16m-6-6 6 6 6-6',bounce:'M3 12h18m-5-5 5 5-5 5M8 7l-5 5 5 5',still:'M4 5v14m16-14v14M8 9h8m-8 6h8',caret:'m9 6 6 6-6 6',drop:'m6 9 6 6 6-6',back:'m15 6-6 6 6 6',plusbox:'M5 4h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM8 12.5h8M12 8.5v8',screen:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',pause:'M8 5v14m8-14v14',play:'m6 4 13 8-13 8Z',swap:'M3 8h17l-4-4M21 16H4l4 4',save:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z',folder:'M3 19V5h7l2 3h9v11H3ZM3 11h18',sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5v4h4V5ZM13 15v4h4v-4Z',type:'M4 7V4h16v3M12 4v16M8 20h8',layers:'m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',enter:'M20 5v10H4m6-6-6 6 6 6',share:'M9 7l3-4 3 4M12 3v12M7 10H4v11h16V10h-3',download:'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5',dots:'M5 12h.1M12 12h.1m6.9 0h.1',star:'m12 2 3.1 6.6 7 .8-5.2 5L18 22l-6-3.7L5.6 22l1.5-7.6-5.2-5 7-.8Z',edit:'m4 15 12-12 5 5-12 12-6 1Zm9-9 5 5',copy:'M4 16V3h12M8 8h13v13H8Z',trash:'M3 6h18m-15 0 1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',tick:'m4 13 5 5L20 6',restart:'M3 11a9 9 0 1 1 2 7M3 4v7h6',lock:'M5 10h14v11H5Zm3 0V7a4 4 0 0 1 8 0v3M12 14v3',unlock:'M5 10h14v11H5Zm3 0V7a4 4 0 0 1 8 0M12 14v3',next:'m5 5 11 7-11 7Zm14 0v14',prev:'m19 5-11 7 11 7ZM5 5v14',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5M4.2 19.8l1.5-1.5M18.3 5.7l1.5-1.5',speed:'M4 19a10 10 0 1 1 16 0H4ZM12 14l5-6',palette:'M13 2A10 10 0 1 0 12 22c4 0-.6-5.4 3-6 5 0 7-1 7-5a9 9 0 0 0-9-9M6 13h.2M8 8h.2M13 6h.2M17 10h.2',list:'M3 5h18M3 12h10M3 19h10m4-8 5 4-5 4Z',phone:'M5 2h14v20H5Zm5 17h4',pin:'m8 3 13 13m-12-12-3 7-3 2 8 8 2-3 7-3M7 17l-5 5',info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v6m0-10v.3',rotate:'M4 9 10 3l10 10-6 6ZM3 14v6h6m12-10V4h-5'};
function icon(n,s=21,fill=false){return '<svg width="'+s+'" height="'+s+'" viewBox="'+(n==='gear'?'-2 -1 28 28':'0 0 24 24')+'" aria-hidden="true" fill="'+(fill||n==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(n==='dots'?4:n==='pause'?3.4:1.85)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'}
function btn(act,label,cls='',arg='',tip='',extra=''){return '<button type="button" data-act="'+act+'" data-arg="'+esc(arg)+'" class="'+cls+'" '+(tip?'title="'+esc(tip)+'" aria-label="'+esc(tip)+'"':'')+' '+extra+'>'+label+'</button>'}
const ib=(a,n,t,arg='',s=21,cls='')=>btn(a,icon(n,s),'ico '+cls,arg,t),tail='<span class="tail">'+icon('caret',17)+'</span>',menu=(a,i,l,t='',v='',cl='')=>btn(a,icon(i,20)+'<span>'+esc(l)+(t?'<small>'+esc(t)+'</small>':'')+'</span>'+tail,'menuitem '+cl,v);
function gridPic(rows,s=24,r=1){let html='';rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')html+='<rect x="'+(x*4+.5)+'" y="'+(y*4+.5)+'" width="3.15" height="3.15" rx="'+r+'" fill="currentColor"/>'}));return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 '+(rows[0].length*4)+' '+(rows.length*4)+'" aria-hidden="true">'+html+'</svg>'}
const base={text:'HELLO!',style:'dots',fg:'#FFBB3B',fg2:'#FD4E81',bg:'#060708',bg2:'#202040',paint:'solid',bgGradient:false,angle:0,parts:[],font:'condensed',bold:true,italic:false,outline:0,outlineColor:'#FFFFFF',hollow:false,spacing:1,leading:10,align:'center',rtl:'auto',size:60,autoSize:false,dot:5,gap:23,unlit:true,fixedGrid:false,glow:35,dir:'left',speed:30,loopGap:15,delay:0,once:false,mirror:false,rotate:false,effect:'none',interval:1.5};
const VERSION='1.0.11';
const rootURL=new URL('./',location.href);
const STORE='led-banner:v1:'+rootURL.pathname;
// The camera belongs to this device, so keep its correction out of exported banners.
const cutoutKey=STORE+':cutout',cutout={edge:'auto',depth:32};
const cameraEdges={auto:'Automatic',top:'Top',right:'Right',bottom:'Bottom',left:'Left'};
try{
 const saved=JSON.parse(localStorage.getItem(cutoutKey));
 if(saved&&typeof saved.edge==='string'&&Object.hasOwn(cameraEdges,saved.edge)&&Number.isInteger(saved.depth)&&saved.depth>=1&&saved.depth<=96){
  cutout.edge=saved.edge;cutout.depth=saved.depth
 }
}catch{}
const defaults={draft:copy(base),demo:true,pref:{orientation:'landscape',bright:100,awake:true,startup:'editor',favourite:'',repeat:true,autoAdvance:true},items:[],history:[],queue:[],styles:[]};
const launchNames={editor:'Open editor',last:'Show last',favourite:'Show favourite',playlist:'Play playlist'};
let data=copy(defaults),durable=true,blocked=false,lastWrite=null,pendingRestore=null,stale=false;
const warning='Storage is unavailable. Export a backup before closing this session.';
const MAX_FILE=16*1024*1024;

// Rebuild only known fields. Imported labels remain text, never markup.
function checkedState(source) {
 const check=ok=>{if(!ok)throw Error('Invalid LED Banner backup')};
 function object(o){check(o&&typeof o==='object'&&!Array.isArray(o));return o}
 function bool(v){check(typeof v==='boolean');return v}
 function string(v,max){check(typeof v==='string'&&v.length<=max);return v}
 function bounded(v,a,b){check(Number.isFinite(v)&&v>=a&&v<=b);return v}
 function integer(v,a,b){check(Number.isInteger(v));return bounded(v,a,b)}
 function one(v,allowed){check(allowed.includes(v));return v}
 function colour(v){check(typeof v==='string'&&/^#[a-f\d]{6}$/i.test(v));return v}
 function list(v,max){check(Array.isArray(v)&&v.length<=max);return v}
 const limits={angle:[0,360],outline:[0,10],spacing:[-3,15],leading:[0,60],size:[20,100],dot:[2,14],gap:[0,60],glow:[0,100],speed:[1,100],loopGap:[0,100],delay:[0,5],interval:[.5,4]};
 const enums={style:['dots','pixel','retro','solid','neon'],paint:['solid','rainbow','flow','cycle','gradient','parts'],font:['sans','mono','serif','condensed','rounded'],align:['left','center','right'],rtl:['auto','ltr','rtl'],dir:['left','right','still','up','down','bounce'],effect:['none','pulse','blink']};
 function config(o,preset=false){
  object(o);
  const out={};
  for(const k of Object.keys(base)){
   const v=o[k];
   if(k==='text'){if(!preset)out.text=string(v,2048)}
   else if(k==='parts')continue;
   else if(enums[k])out[k]=one(v,enums[k]);
   else if(limits[k])out[k]=bounded(v,...limits[k]);
   else if(k==='fixedGrid'&&v===undefined)out[k]=false; // Banners and backups from before 1.0.10.
   else if(typeof base[k]==='boolean')out[k]=bool(v);
   else out[k]=colour(v);
  }
  if(preset)check(out.paint!=='parts');
  out.parts=preset?[]:list(o.parts,10000).map(p=>{object(p);let start=integer(p.start,0,out.text.length-1);return {start,end:integer(p.end,start+1,out.text.length),color:colour(p.color)}});
  return out;
 }
 const ids=new Set();
 function record(x,kind) {
  object(x);const id=string(x.id,60);
  check(/^[a-z0-9_-]+$/i.test(id)&&!ids.has(id));ids.add(id);
  const name=string(x.name,100),cfg=config(x.cfg,kind==='style');
  check(name.trim()&&(kind==='style'||cfg.text.trim()));
  const out={id,name,cfg};
  if(kind==='item')out.fav=bool(x.fav);
  if(kind==='history'&&x.draft!==undefined)out.draft=bool(x.draft);
  return out;
 }
 object(source);
 const items=list(source.items,10000).map(x=>record(x,'item'));
 const savedIds=new Set(items.map(x=>x.id));
 const p=object(source.pref);
 const pref={orientation:one(p.orientation,['portrait','landscape','auto']),bright:bounded(p.bright,10,100),
  awake:bool(p.awake),startup:one(p.startup,Object.keys(launchNames)),favourite:string(p.favourite,60),repeat:bool(p.repeat),autoAdvance:bool(p.autoAdvance)};
 check(!pref.favourite||items.some(x=>x.id===pref.favourite&&x.fav));
 return {draft:config(source.draft),demo:bool(source.demo),pref,items,
  history:list(source.history,35).map(x=>record(x,'history')),
  queue:list(source.queue,50000).map(x=>{object(x);check(savedIds.has(x.id));return {id:x.id,sec:integer(x.sec,1,600)}}),
  styles:list(source.styles,10000).map(x=>record(x,'style'))};
}
try {
 lastWrite=localStorage.getItem(STORE);
 if(lastWrite!==null)data=checkedState(JSON.parse(lastWrite));
} catch {durable=false;blocked=true}
let homeDraft=null;let c=data.draft,pref=data.pref,showing=false,previewPause=false,editingId='',sheet='',arg='',trail=[],toastTimer,pre=new BannerEngine($('#preview')),msg=$('#msg');
function snapshot(){return homeDraft?{...data,demo:homeDraft.demo,draft:homeDraft.cfg}:data}
function writeState(next){
 const raw=JSON.stringify(next);
 localStorage.setItem(STORE,raw);
 lastWrite=raw;durable=true;blocked=stale=false;
}
function persist(){
 if(blocked||stale)return;
 try{
  if(localStorage.getItem(STORE)!==lastWrite){stale=true;return}
  writeState(snapshot());
 }catch{if(durable)toast(warning);durable=false}
}
// A second tab or an Android share can have fresher data. Never overwrite
// it when leaving a live banner. Sync once the editor is active again.
function syncStorage(){
 if(blocked||showing||document.hidden)return;
 try{
  const raw=localStorage.getItem(STORE);
  if(raw===lastWrite){stale=false;return}
  const next=raw===null?copy(defaults):checkedState(JSON.parse(raw));
  if(sheet)close();
  lastWrite=raw;stale=false;showState(next);
 }catch{blocked=true;durable=false;toast(warning)}
}
function showState(next){
 data=next;pref=data.pref;c=data.draft;editingId='';homeDraft=null;
 msg.value=c.text;previewPause=false;fitMsg();update();pre.reset();
}
addEventListener('storage',e=>{if(e.key===STORE||e.key===null){stale=true;syncStorage()}});
addEventListener('pageshow',e=>{if(e.persisted)syncStorage()});
function download(file,name){
 const a=document.createElement('a'),u=URL.createObjectURL(file);
 a.href=u;a.download=name;document.body.append(a);
 a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);
}
function exportData(){
 const pack={format:'LED Banner',version:1,created:new Date().toISOString(),state:snapshot()};
 const file=new Blob([JSON.stringify(pack)],{type:'application/json'});
 download(file,'LED-Banner-'+pack.created.slice(0,10)+'.json');toast('Backup download started');
}
$('#restoreFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';
 if(!file)return;
 pendingRestore=null;
 if(file.size>MAX_FILE)return toast('Backup is larger than 16 MB');
 try{
  const pack=JSON.parse(await file.text());
  if(pack.format!=='LED Banner'||pack.version!==1)throw Error();
  const state=checkedState(pack.state);
  if(showing||sheet!=='backup')return;
  pendingRestore=state;open('restore');
 }catch{toast('Invalid backup. Your banners are unchanged.')}
};
function restoreData(){
 if(!pendingRestore)return;
 const next=pendingRestore;
 try{writeState(next)}
 catch{return toast('Could not save the backup. Current data kept.')}
 close();showState(next);toast('Backup restored');
}
function toast(t){clearTimeout(toastTimer);$('#toast').textContent=t;$('#toast').hidden=false;toastTimer=setTimeout(()=>$('#toast').hidden=true,2000)}
const styles={solid:'Solid',dots:'LED',pixel:'Square',retro:'Retro',neon:'Neon'},dirs={left:'Left',still:'Still',right:'Right',up:'Up',down:'Down',bounce:'Bounce'};
const colours=['#FFFFFF','#FFBB3B','#FF7A2F','#F74342','#FF5B9D','#C376FF','#8580FF','#3D9EFF','#37E7FF','#34E7AD','#80F456','#FFF665','#828893','#181C26','#060708','#000000','#FFD1DC','#C7E7FF'];
const disc=bg=>'<i class="disc" style="background:'+bg+'"></i>';
function fgPreview(x){return x.paint==='rainbow'||x.paint==='flow'||x.paint==='cycle'?'linear-gradient(125deg,#ff6559,#ffda46,#5ada95,#59baff,#cb76ff)':x.paint==='gradient'?'linear-gradient(110deg,'+x.fg+','+x.fg2+')':x.fg}
function toggle(k,l,n='',o=c){return '<label class="toggle"><span>'+esc(l)+(n?'<small>'+esc(n)+'</small>':'')+'</span><input type="checkbox" data-key="'+k+'" '+(o[k]?'checked':'')+'></label>'}
function pick(k,opts,o=c){return '<div class="pills" data-opts="'+k+'">'+Object.entries(opts).map(([v,l])=>btn('pick',l,v===o[k]?'on':'',k+'|'+v,'','aria-pressed="'+(v===o[k])+'"')).join('')+'</div>'}
function select(k,l,opts,o=c){return '<label><div class="caption" style="margin:0 0 8px">'+l+'</div><select data-key="'+k+'">'+Object.entries(opts).map(([v,t])=>'<option value="'+esc(v)+'" '+(o[k]===v?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'}
function range(k,l,min,max,step=1,unit='',o=c){return '<div class="sheetRange"><div class="between"><label for="r_'+k+'">'+l+'</label><span class="rangeValue" data-val="'+k+'" data-unit="'+unit+'">'+o[k]+unit+'</span></div>'+rail(k,l,min,max,step,o)+'</div>'}
function rail(k,l,min,max,step=1,o=c){return '<div class="rail" data-rail="'+k+'">'+ib('inc','minus','Decrease '+l,k+'|-1',18)+'<input type="range" aria-label="'+l+'" id="r_'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+o[k]+'" data-key="'+k+'">'+ib('inc','plus','Increase '+l,k+'|1',18)+'</div>'}
function getObj(k){return k==='edge'||k==='depth'?cutout:Object.prototype.hasOwnProperty.call(pref,k)?pref:c}
function syncRails(){$$('input[type=range]').forEach(e=>{let v=getObj(e.dataset.key)[e.dataset.key];e.value=v;e.style.setProperty('--pct',100*(v-e.min)/(e.max-e.min)+'%')});$$('[data-val]').forEach(e=>e.textContent=getObj(e.dataset.val)[e.dataset.val]+(e.dataset.unit||''))}
function ctl(key,name,inner,num=true){return '<div class="control" id="'+key+'"><span class="title">'+name+'</span>'+(num?'<span class="num" data-val="'+key+'"></span>':'')+inner+'</div>'}
function init(){
 $('#topButtons').innerHTML=ib('open','home','Shortcuts & startup','home')+ib('open','history','History','history')+ib('open','gear','Settings','settings');
 $('#previewButtons').innerHTML=ib('pausePreview','pause','Pause preview','',16)+ib('show','screen','Show banner','',17);
 $('#msgButtons').innerHTML=ib('newline','enter','Add line','',19)+ib('clear','close','Clear message','',20);
 $('#body').innerHTML=ctl('directions','Direction','<div class="pills" id="dirPad">'+Object.keys(dirs).map(k=>btn('dir',icon(k,20),'',k,dirs[k])).join('')+'</div>',false)
 +ctl('speed','Speed',rail('speed','speed',1,100))
 +ctl('size','Size',rail('size','size',20,100)+btn('auto','Auto','chip autobtn','','Fit automatically'))
 +'<div class="styleHead"><span class="title">Style</span>'+btn('open',icon('type',15)+' Font & layout '+icon('caret',14),'','type')+'</div>'
 +'<div class="styleGrid">'+Object.keys(styles).map(k=>btn('style','<span class="sample '+k+'">'+(k==='dots'||k==='pixel'?gridPic(['01110','11011','11011','11111','11011','11011','11011'],25,k==='dots'?2:0):k==='retro'?gridPic(['01110','10001','10001','11111','10001','10001','10001'],25,0):'Aa')+'</span>'+styles[k],'',k)).join('')+'</div>'
 +'<div class="colourline">'+btn('open','','','fg','Text colour')+ib('swap','swap','Swap colours','',19)+btn('open','','','bg','Background colour')+'</div>'
 +btn('open',icon('sliders',19)+' Advanced '+tail,'','advanced','','id="advanced"');
 $('#nav').innerHTML=btn('open',icon('folder',21)+'Saved','','saved')+btn('save',icon('save',19)+'Save','secondary')+btn('show',icon('play',17)+'Show','primary','','','id="show"');
 msg.value=c.text;update();
}
function fitMsg(){msg.style.height='42px';if(msg.value.includes('\n')||msg.scrollHeight>44)msg.style.height=clamp(msg.scrollHeight,42,root.classList.contains('compact')?65:94)+'px'}
function setOn(e,on){e.classList.toggle('on',on);e.setAttribute('aria-pressed',String(on))}
function update(){
 syncRails();$$('#body [data-act=dir],#body [data-act=style]').forEach(e=>setOn(e,c[e.dataset.act]===e.dataset.arg));
 let isStill=c.dir==='still';$$('#speed button,#speed input').forEach(e=>e.disabled=isStill);
 $('#speed .num').textContent=isStill?'–':c.speed;
 setOn($('#body [data-act=auto]'),c.autoSize);$('#size .num').textContent=c.autoSize?'Fit':c.size;
 $('#body [data-arg=fg]').innerHTML=disc(fgPreview(c))+'Text'+tail;
 $('#body [data-arg=bg]').innerHTML=disc(c.bgGradient?'linear-gradient(115deg,'+c.bg+','+c.bg2+')':c.bg)+'Background'+tail;
 $('#show').disabled=!c.text.trim();$$('[data-act=save],#previewButtons [data-act=show]').forEach(e=>e.disabled=!c.text.trim());
 $('#liveText').textContent=previewPause?'Paused':c.text.trim()?'Live preview':'Preview';
 let pp=$('[data-act=pausePreview]');pp.innerHTML=icon(previewPause?'play':'pause',16);pp.setAttribute('aria-label',(previewPause?'Play':'Pause')+' preview');pp.title=pp.getAttribute('aria-label');
 $('#preview').setAttribute('aria-label','Preview '+c.text);pre.set(partPreview||c);pre.pause(previewPause||showing||document.hidden);persist();
}
function setDraft(cfg,key=''){data.demo=false;editingId=key;data.draft=c=copy(cfg);msg.value=c.text;fitMsg();previewPause=false;update();pre.reset()}
function inputText(v){data.demo=false;if(c.text!==v){c.parts=[];if(c.paint==='parts')c.paint='solid'}c.text=v;fitMsg();update();pre.reset()}
msg.oninput=()=>inputText(msg.value);
// The touch path dispatches click() directly. Unlike a mouse press, this
// leaves the message field active even after the soft keyboard was dismissed.
function finishTyping(){if(document.activeElement===msg)msg.blur()}
// boot() selects the example once. Further clicks and arrow keys belong to the editor.
msg.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(c.text.trim())play()}};
pre.onEnd=()=>{if(!showing&&c.once&&pre.isDone){previewPause=true;update();$('#liveText').textContent='Finished'}};
function togglePreview(){finishTyping();if(pre.isDone){previewPause=false;pre.reset()}else previewPause=!previewPause;update()}
let pvDrag=null;$('#preview').onpointerdown=e=>{if(!e.isPrimary)return;pvDrag={x:e.clientX,y:e.clientY,drag:false};e.target.setPointerCapture(e.pointerId)};
$('#preview').onpointermove=e=>{if(!pvDrag||!e.isPrimary)return;let v=['up','down'].includes(c.dir),n=v?e.clientY:e.clientX,d=n-(v?pvDrag.y:pvDrag.x);if(!pvDrag.drag&&Math.abs(d)<6)return;pvDrag.drag=true;pre.offset(d);pvDrag.x=e.clientX;pvDrag.y=e.clientY};
$('#preview').onpointerup=e=>{if(e.isPrimary&&pvDrag&&!pvDrag.drag)togglePreview();pvDrag=null};$('#preview').onpointercancel=()=>pvDrag=null;
const findItem=k=>data.items.find(x=>x.id===k),lookup=k=>findItem(k)||data.history.find(x=>x.id===k);
let focusPrev=null,buffColor='#F74342',advancedMode=false,popping=false,partPreview=null;
function guardLayer(){
 if(popping)return;
 try{
  if(sheet||showing){if(!history.state?.ledLayer)history.pushState({ledLayer:true},'',location.href)}
  else if(history.state?.ledLayer){popping=true;history.back()}
 }catch{popping=false}
}
function refreshGuard(){Promise.resolve().then(guardLayer)}
function rememberDraft(){
 homeDraft={cfg:copy(c),id:editingId,demo:data.demo}
}
function recoverable(){
 return !data.demo&&c.text.trim()&&![...data.items,...data.history].some(x=>JSON.stringify(x.cfg)===JSON.stringify(c))
}
function keepForLater(){if(recoverable()){stash();data.history[0].draft=true;persist()}}
function coverEditor(active){
 $$('#header,#composer,#body,#nav').forEach(e=>e.inert=active);$('#top').inert=active&&!advancedMode
}
function open(name,v='',replace=false){
 if(!sheet){focusPrev=document.activeElement?.closest('button');$('#shade').hidden=false;refreshGuard()}
 if(sheet&&!replace)trail.push([sheet,arg,$('#sc').scrollTop]);
 if(document.activeElement?.matches('input,textarea,select'))document.activeElement.blur();sheet=name;arg=v;paintSheet(false)
}
function discardPartPreview(){if(partPreview){partPreview=null;pre.set(c)}}
function close(){discardPartPreview();pendingRestore=null;sheet='';arg='';trail=[];$('#shade').hidden=true;coverEditor(false);refreshGuard();$('#sc').innerHTML='';$('#sf').innerHTML='';if(focusPrev?.isConnected)focusPrev.focus({preventScroll:true});focusPrev=null}
function back(){if(sheet==='restore')pendingRestore=null;if(!trail.length)return close();discardPartPreview();let n=trail.pop();sheet=n[0];arg=n[1];paintSheet(false);$('#sc').scrollTop=n[2]}
function placeSheet(){
 if(!sheet)return;
 coverEditor(true);
 const from=$('#top').getBoundingClientRect().bottom-root.getBoundingClientRect().top+10;
 $('#shade').classList.toggle('live',advancedMode&&root.clientHeight-safeBottom-from>226);
 $('#shade').style.setProperty('--from',from+'px')
}
const action=(a,l,k='',t='primary')=>btn(a,l,t,k);
const colourNames={fg:'Text colour',bg:'Background colour',fg2:'Second text colour',bg2:'Second background colour',outlineColor:'Outline colour',segment:'Selected text colour'};
const paintTypes={solid:'One colour',rainbow:'Rainbow',gradient:'Gradient',flow:'Moving rainbow',cycle:'Cycle colours',parts:'Colour by selection'};
const itemLogo=x=>'<span class="boardIcon" style="background:'+x.bg+';color:'+x.fg+'">'+esc(Array.from(x.text.trim())[0]||'A')+'</span>';
const countLabel=n=>n+' banner'+(n===1?'':'s');
function summary(state){
 const styles=state.styles.length, entries=state.queue.length;
 return countLabel(state.items.length)+' · '+styles+' saved style'+(styles===1?'':'s')+' · '+entries+' playlist '+(entries===1?'entry':'entries');
}
function colourTool(k,l){let x=k==='segment'?buffColor:c[k];return btn('open',disc(x)+esc(l)+'<span class="tail row">'+x+icon('caret',16)+'</span>','menuitem',k)}
function colourBody(k){
 let x=k==='segment'?buffColor:c[k];return '<div class="swatchrow">'+colours.map(v=>btn('swatch',disc(v),x===v?'on':'',v,v)).join('')+'</div><div class="combo"><input type="color" aria-label="Custom colour" id="custom" value="'+x+'"><input type="text" class="field" id="hex" maxlength="7" spellcheck="false" aria-label="Hex colour" value="'+x+'"></div>'+
 (k==='fg'?select('paint','Text effect',paintTypes)+(c.paint==='gradient'?colourTool('fg2','Second colour')+range('angle','Gradient angle',0,360,5,'°'):c.paint==='parts'?menu('open','edit','Choose text to colour','','parts'):''):k==='bg'?toggle('bgGradient','Gradient background')+(c.bgGradient?colourTool('bg2','Second colour')+range('angle','Gradient angle',0,360,5,'°'):''):'')
}
function listRows(items,history=false){return items.map(x=>'<div class="listRow">'+btn('playSaved',itemLogo(x.cfg)+'<span>'+esc(x.name)+'<small>'+(x.draft?'Draft · ':'')+styles[x.cfg.style]+' · '+dirs[x.cfg.dir]+' '+(x.cfg.dir==='still'?'':x.cfg.speed)+'</small></span>','listInfo',x.id,'Show '+x.name)+(history?'':btn('fav',icon('star',19,x.fav),'ico '+(x.fav?'amber':''),x.id,x.fav?'Remove favourite':'Favourite'))+ib('editSaved','edit','Edit '+x.name,x.id,19)+ib('item','dots','Options for '+x.name,x.id)+'</div>').join('')}
// Keep the UTF-16 offsets used by the renderer, textarea and saved banners.
function partCharacters(text){
 const chars=[];
 if(typeof Intl!=='undefined'&&Intl.Segmenter){
  for(const {segment,index} of new Intl.Segmenter().segment(text))
   chars.push({start:index,end:index+segment.length});
 }else{
  // Older TV browsers may lack Segmenter. Keep marks, emoji modifiers and joined symbols together.
  let i=0,join=false,flag=false;
  for(const ch of text){
   const regional=/[\u{1F1E6}-\u{1F1FF}]/u.test(ch);
   if(i&&(join||flag&&regional||/[\p{M}\u200D\u{1F3FB}-\u{1F3FF}]/u.test(ch)))chars[chars.length-1].end+=ch.length;
   else chars.push({start:i,end:i+ch.length});
   join=ch==='\u200D';flag=regional&&!flag;i+=ch.length;
  }
 }
 return chars.filter(r=>text.slice(r.start,r.end).trim());
}
function mountPartPicker(){
 const panel=$('#partPicker'),text=c.text,chars=partCharacters(text);
 const label=r=>text.slice(r.start,r.end);
 let active=null,held=[],anchor=null,drag=null;
 const undo=[];
 const ranges=()=>active?[...held,active]:held;
 // Multiple picks may overlap. Paint each span once without joining separate choices.
 function mergedRanges(){
  const merged=[];
  for(const r of [...ranges()].sort((a,b)=>a.start-b.start)){
   const last=merged[merged.length-1];
   if(last&&r.start<last.end)last.end=Math.max(last.end,r.end);
   else merged.push({...r});
  }
  return merged;
 }
 const row=chars.map((r,i)=>{
  const gap=i?text.slice(chars[i-1].end,r.start):'';
  const br=gap.includes('\n')?'<span class="partBreak"></span>':'';
  return br+btn('partChar',esc(label(r)),gap&&!br?'wordStart':'',i,label(r)+' · '+(i+1),i?'tabindex="-1"':'');
 }).join('');
 panel.innerHTML=
  '<div class="pills" id="partModes" role="group" aria-label="Selection method">'+btn('partMode','Pick range','','range')+btn('partMode','Highlight','','highlight')+'</div>'+
  '<p class="note" id="partHint" aria-live="polite"></p>'+
  '<div id="partGrid" dir="auto" role="group" aria-label="Choose first and last characters" aria-describedby="partHint">'+row+'</div>'+
  '<textarea class="field" readonly hidden id="partText" dir="auto" aria-label="Highlight text to colour" aria-describedby="partHint"></textarea>'+
  '<div class="between"><div id="partTags" aria-live="polite"></div>'+btn('holdPart',icon('plus',16)+'Add range','secondary')+btn('undoPart','Undo','secondary')+'</div>'+
  '<div class="swatchrow">'+[3,2,1,10,7,5,4,0].map(i=>btn('partSwatch',disc(colours[i]),'',colours[i],colours[i])).join('')+'</div>'+
  '<div class="combo"><input type="color" id="partColor" aria-label="Custom selection colour" value="'+buffColor+'">'+action('applyPart','Apply colour')+'</div>'+
  '<div id="appliedParts"></div>';
 const field=$('#partText'),grid=$('#partGrid'),keys=$$('#partGrid button'),tags=$('#partTags');
 const add=$('[data-act=holdPart]'),revert=$('[data-act=undoPart]'),apply=$('[data-act=applyPart]');
 field.value=text;
 function applied(){
  const list=$('#appliedParts');
  list.hidden=!c.parts.length;
  list.innerHTML=c.parts.map((p,i)=>'<div class="between">'+disc(p.color)+'<span class="ellipsis" dir="auto">'+esc(label(p))+'</span>'+ib('unpart','close','Remove colour',i)+'</div>').join('')+action('clearParts','Clear colours','','secondary');
 }
 function draw(){
  const selected=ranges(),spans=mergedRanges();
  $$('#partModes button').forEach(b=>setOn(b,(b.dataset.arg==='range')===field.hidden));
  $('#partHint').textContent=!field.hidden?'Highlight a word, phrase or symbol.':
   anchor!==null?'Choose the last character, or keep just this one.':
   active?'Range selected. Pick again to replace it.':
   held.length?'Pick the start of the next range.':'Pick the first character, then the last.';
  if(!grid.hidden){
   const starts=new Set(held.map(r=>r.start));
   let j=0;
   keys.forEach((b,i)=>{
    const r=chars[i];
    while(spans[j]&&spans[j].end<=r.start)j++;
    const on=!!spans[j]&&spans[j].start<=r.start;
    if(b.getAttribute('aria-pressed')!==String(on))setOn(b,on);
    b.classList.toggle('endpoint',!!active&&(r.start===active.start||r.end===active.end));
    b.classList.toggle('held',starts.has(r.start));
   });
  }
  tags.innerHTML=selected.map((p,i)=>btn('dropPart','<span class="ellipsis" dir="auto">'+esc(label(p))+'</span>'+icon('close',15),p===active?'current':'',i,'Remove '+label(p)+' from selection')).join('')||
   '<span class="note">'+(undo.length?'Colours updated':'No text selected')+'</span>';
  apply.disabled=!selected.length;
  revert.hidden=!!selected.length||!undo.length;
  add.hidden=!revert.hidden;
  add.disabled=!active||held.some(r=>r.start<=active.start&&r.end>=active.end)||
   (spans.length===1&&spans[0].start===chars[0].start&&spans[0].end===chars[chars.length-1].end);
  $$('[data-act=partSwatch]').forEach(b=>setOn(b,b.dataset.arg===buffColor));
  // Only Apply changes the draft. Playback, backups and other tabs never see tentative colours.
  partPreview=spans.length?{...c,paint:'parts',parts:c.parts.concat(spans.map(r=>({...r,color:buffColor})))}:null;
  pre.set(partPreview||c);
 }
 function pickRange(a,b){
  active={start:chars[Math.min(a,b)].start,end:chars[Math.max(a,b)].end};
  anchor=null;draw();
 }
 function clearActive(){
  active=null;anchor=null;
  if(field.selectionStart!==field.selectionEnd)field.setSelectionRange(field.selectionEnd,field.selectionEnd);
 }
 // Observe the native caret without replacing the field or writing its selection back.
 function readHighlight(){
  if(field.hidden)return;
  const a=field.selectionStart,b=field.selectionEnd;
  const hits=a===b?[]:chars.filter(r=>r.end>a&&r.start<b);
  const next=hits.length?{start:hits[0].start,end:hits[hits.length-1].end}:null;
  if(next?.start===active?.start&&next?.end===active?.end)return;
  active=next;anchor=null;draw();
 }
 for(const event of ['select','selectionchange','keyup','pointerup','click'])field.addEventListener(event,readHighlight);
 // Chrome can move the selection outside a readonly textarea on Ctrl+Home/End.
 field.onkeydown=e=>{
  if(!(e.ctrlKey||e.metaKey)||!['Home','End'].includes(e.key))return;
  e.preventDefault();
  const edge=e.key==='Home'?0:field.value.length;
  const fixed=e.shiftKey?(field.selectionDirection==='backward'?field.selectionEnd:field.selectionStart):edge;
  field.setSelectionRange(Math.min(fixed,edge),Math.max(fixed,edge),edge<fixed?'backward':'forward');
  field.scrollTop=edge?field.scrollHeight:0;
  readHighlight();
 };
 function changeMode(highlight){
  if(highlight===grid.hidden)return;
  grid.hidden=highlight;field.hidden=!highlight;
  if(highlight){
   if(active)field.setSelectionRange(active.start,active.end);
   field.focus({preventScroll:true});
  }
  draw();
 }
 function commit(parts,paint){
  undo.push({parts:c.parts,paint:c.paint});
  if(undo.length>10)undo.shift();
  c.parts=parts;c.paint=paint;
  applied();draw();update();
 }
 function applySelection(){
  const selected=mergedRanges();
  const parts=c.parts.filter(p=>!selected.some(r=>p.start===r.start&&p.end===r.end));
  if(parts.length+selected.length>10000)return toast('Remove a colour before adding more.');
  held=[];clearActive();
  commit(parts.concat(selected.map(r=>({...r,color:buffColor}))),'parts');
  toast('Colour applied');
 }
 function colour(value){buffColor=value.toUpperCase();$('#partColor').value=value;draw()}
 $('#partColor').oninput=e=>colour(e.target.value);
 panel.onclick=e=>{
  const b=e.target.closest('button[data-act]');
  if(!b||b.disabled)return;
  e.stopPropagation();
  const v=b.dataset.arg,n=Number(v);
  switch(b.dataset.act){
   case 'partMode':changeMode(v==='highlight');break;
   case 'partChar':
    if(anchor!==null)pickRange(anchor,n);
    else{active=chars[n];anchor=n;draw()}
    break;
   case 'holdPart':held.push(active);clearActive();draw();break;
   case 'dropPart':if(n===held.length)clearActive();else held.splice(n,1);draw();break;
   case 'partSwatch':colour(v);break;
   case 'applyPart':applySelection();break;
   case 'undoPart':Object.assign(c,undo.pop());applied();draw();update();break;
   case 'unpart':commit(c.parts.filter((_,i)=>i!==n),c.parts.length===1?'solid':c.paint);break;
   case 'clearParts':commit([],'solid');break;
  }
 };
 // Mouse drags can span buttons. Touch keeps its normal tap and scroll behaviour.
 grid.onpointerdown=e=>{
  const b=e.target.closest('button');
  drag=b&&e.pointerType==='mouse'&&e.button===0?{start:Number(b.dataset.arg),last:b}:null;
 };
 grid.onpointermove=e=>{
  const b=e.target.closest('button');
  if(!drag||!(e.buttons&1)||!b||b===drag.last)return;
  drag.last=b;drag.moved=true;pickRange(drag.start,Number(b.dataset.arg));
 };
 grid.onpointerup=()=>{
  // A drag returning to its first key still produces a click in some browsers.
  if(drag?.moved){
   const consume=e=>{if(e.detail)e.stopPropagation()};
   grid.addEventListener('click',consume,{once:true});
   setTimeout(()=>grid.removeEventListener('click',consume),0);
  }
  drag=null;
 };
 grid.onpointercancel=()=>{drag=null};
 let tabStop=keys[0];
 grid.onfocusin=e=>{tabStop.tabIndex=-1;tabStop=e.target;tabStop.tabIndex=0};
 grid.onkeydown=e=>{
  const i=keys.indexOf(e.target);
  if(i<0||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  let next;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   const rtl=getComputedStyle(grid).direction==='rtl';
   next=keys[i+((e.key==='ArrowRight')!==rtl?1:-1)];
  }else{
   // Wrapped and explicit lines may have different numbers of characters.
   const step=e.key==='ArrowDown'?1:-1,x=e.target.offsetLeft;
   let j=i+step;
   while(keys[j]&&keys[j].offsetTop===e.target.offsetTop)j+=step;
   next=keys[j];
   for(;keys[j]&&keys[j].offsetTop===next.offsetTop;j+=step){
    if(Math.abs(keys[j].offsetLeft-x)<Math.abs(next.offsetLeft-x))next=keys[j];
   }
  }
  if(next){e.preventDefault();next.focus()}
 };
 applied();draw();
}
function paintSheet(keep=true){
 let y=keep?$('#sc').scrollTop:0,title='',content='',foot='',layout=true;
 advancedMode=['advanced','fg','bg','fg2','bg2','outlineColor','type','led','motion','colour','effects','parts','segment','styles'].includes(sheet);
 const group=(l)=>'<div class="caption">'+l+'</div>';
 const subtitle=t=>'<p class="note">'+t+'</p>';
 const val=lookup(arg);
 switch(sheet){
 case 'advanced':
 title='Advanced';layout=false;
 content=menu('open','type','Font & layout','Typeface, spacing, alignment and outline','type')+menu('open','layers','LED & glow','Dot size, gaps and grid','led')+menu('open','palette','Colours & effects','Gradients, multicolour text and pulse','effects')+menu('open','bounce','Motion','Loop spacing, pauses and mirror','motion')+menu('open','phone','Display & settings','Orientation, brightness and touch controls','settings')+menu('open','save','Saved styles','Reuse this look with another message','styles')+menu('open','list','Playlist',countLabel(data.queue.length),'playlist')+menu('export','download','Export PNG','Copy or save the whole message as a still image')+menu('open','restart','Reset styling','Keep the current message','reset');break;
 case 'export':
 title='Export PNG';
 content='<canvas id="pngPreview" style="width:1920px;height:900px" role="img" aria-label="'+esc(c.text)+'"></canvas>'+
  '<p class="note" id="pngStatus" role="status">Preparing image…</p>';
 foot=action('copyImage',icon('copy',18)+'Copy Image','','secondary')+action('saveImage',icon('download',18)+'Save Image');break;
 case 'reset':
 title='Reset styling?';content=subtitle('Restore the original colours, type and movement. Your text and saved banners stay the same.');foot=action('back','Cancel','','secondary')+action('reset','Reset styling');break;
 case 'type':
 title='Font & layout';
 content=select('font','Typeface',{sans:'Sans serif',serif:'Serif',mono:'Monospace',condensed:'Condensed',rounded:'Rounded'})+'<div class="combo">'+['bold','italic','hollow'].map((k,i)=>btn('toggle','<span style="'+(i===0?'font-weight:800':i===1?'font-style:italic':'-webkit-text-stroke:.7px currentColor')+'">'+['Bold','Italic','Hollow'][i]+'</span>','chip '+(c[k]?'on':''),k,'','aria-pressed="'+c[k]+'"')).join('')+'</div>'
 +group('Alignment')+pick('align',{left:'Left',center:'Centre',right:'Right'})+group('Reading direction')+pick('rtl',{auto:'Auto',ltr:'Left to right',rtl:'Right to left'})
 +range('spacing','Letter spacing',-3,15)+range('leading','Line spacing',0,60,1,'%')+range('outline','Outline width',0,10,.5)+colourTool('outlineColor','Outline colour')
 +subtitle('Use the return icon in the message field to add a line.');break;
 case 'led':
 title='LED & glow';content=pick('style',styles);
 if(['dots','pixel','retro'].includes(c.style))content+=range('dot',c.style==='dots'?'Dot size':'Pixel size',2,14,.5);
 if(['dots','pixel'].includes(c.style))content+=range('gap','Space between lights',0,60,1,'%')+toggle('unlit','Show unlit LEDs')
  +toggle('fixedGrid','Fixed grid','Lights stay in place as the text moves in steps.');
 if(['dots','pixel','neon'].includes(c.style))content+=range('glow','Glow',0,100,1,'%');
 if(c.style==='solid')content+=subtitle('Choose LED, Square, Retro or Neon above to adjust the effect.');break;
 case 'fg':case 'bg':case 'fg2':case 'bg2':case 'outlineColor':case 'segment':
 title=colourNames[sheet];content=colourBody(sheet);foot=action('back','Done');break;
 case 'effects':
 title='Colours & effects';content=select('paint','Text effect',paintTypes)+colourTool('fg','Text colour')+(c.paint==='gradient'?colourTool('fg2','Second text colour'):'')+menu('open','edit','Colour part of the text','Select a word or phrase','parts')+colourTool('bg','Background')+(c.bgGradient?colourTool('bg2','Second background colour'):'')+((c.paint==='gradient'||c.bgGradient)?range('angle','Gradient angle',0,360,5,'°'):'')+group('Animation')+pick('effect',{none:'Off',pulse:'Pulse',blink:'Blink'})+(c.effect!=='none'?range('interval','Time per cycle',.5,4,.1,' s'):'');break;
 case 'parts':
 title='Colour part of the text';
 content=c.text.trim()?'<div id="partPicker" class="stack"></div>'+subtitle('Editing the message resets its individual colours.'):subtitle('Type a message first.');
 break;
 case 'motion':
 title='Motion';content=group('Direction')+'<div class="pills">'+Object.keys(dirs).map(k=>btn('dir',icon(k),c.dir===k?'on':'',k,dirs[k])).join('')+'</div>'+(c.dir!=='still'?(c.dir!=='bounce'?range('loopGap','Minimum gap between repeats',0,100,1,'%'):'')+range('delay','Pause at each end',0,5,.25,' s')+toggle('once','Scroll once and stop'):'')+toggle('mirror','Mirror horizontally')+toggle('rotate','Rotate 180°')+subtitle('Drag the preview to position the message. During playback, pause first to drag the text.');break;
 case 'settings':
 title='Settings';
 content=statusRow()+toolsRow()+
  '<div class="sectionList">'+menu('open','home','Shortcuts & startup',launchNames[pref.startup],'home')+
   menu('open','phone','Install & share','Android, iPhone and offline access','installHelp')+
   menu('open','save','Backup & restore','Export or import all banners and settings','backup')+'</div>'+
  group('Banner orientation')+pick('orientation',{auto:'Auto',landscape:'Landscape',portrait:'Portrait'},pref)+
  menu('open','phone','Camera cutout',cutout.edge==='auto'?'Automatic':cameraEdges[cutout.edge]+' · '+cutout.depth+' px','cutout')+
  range('bright','Banner brightness',10,100,1,'%',pref)+subtitle('Adjusts the banner only. Use your phone’s brightness slider to brighten the screen.')+
  toggle('awake','Keep screen awake',navigator.wakeLock?'Keep the screen on during playback when the browser allows it.':'Unavailable in this browser. Check your phone’s screen timeout.',pref)+
  menu('open','info','Gesture guide','Playback controls and editing','guide')+subtitle(durable?'Saved on this device in this browser.':warning);
 break;
 case 'cutout':
  title='Camera cutout';
  content=subtitle('The banner leaves the camera area clear automatically. If text still crosses the camera, choose its edge with the phone held upright.')+
   select('edge','Camera edge in portrait',cameraEdges,cutout)+
   (cutout.edge==='auto'?'':range('depth','Minimum clearance',1,96,1,' px',cutout)+subtitle('Increase until the camera clears the text. This margin follows the phone as it turns.'))+
   subtitle('Only affects playback on this device. Choose Automatic to reset.');
  break;
 case 'guide':
 title='Gesture guide';content=[
 ['Tap the banner','Show or hide controls. They disappear after three seconds.'],['Fullscreen','Show enters fullscreen where supported. Tap the sign for controls. Edit or Back returns to the editor.'],['Swipe up or down','Adjust brightness on the left and speed on the right.'],['Swipe sideways','Switch saved banners or playlist entries. Turn off Auto-advance to keep a banner playing until you swipe.'],['Pinch','Resize the text.'],['Drag while paused','Move the text along its scroll direction.'],['Hold to unlock','Touch and hold for three quarters of a second.'],['Edit text','Enter shows the sign. Shift + Enter or the return button adds a line.'],['Choose a shortcut','Hold a saved banner and choose Use for Show favourite.']].map(([a,b])=>'<p><strong>'+a+'</strong><small>'+b+'</small></p>').join('');break;
 case 'styles':
 title='Saved styles';content=subtitle('Keep the font, colours and motion for a different message.')+'<div class="combo"><input id="styleName" class="field" aria-label="Style name" maxlength="36" value="'+styles[c.style]+' '+(data.styles.length+1)+'">'+action('saveStyle','Save style')+'</div>'+data.styles.map(x=>'<div class="listRow">'+btn('applyStyle',itemLogo({...x.cfg,text:'A'})+'<span>'+esc(x.name)+'<small>Apply to this message</small></span>','listInfo',x.id)+ib('deleteStyle','trash','Delete style',x.id)+'</div>').join('');break;
 case 'save':
 title='Save banner';
 content='<label>Banner name<input class="field" id="name" maxlength="70" style="margin-top:9px" value="'+esc(bannerName())+'"></label>'+
  '<label class="toggle">Add to favourites<input id="makeFav" type="checkbox" '+(findItem(editingId)?.fav?'checked':'')+'></label>'+
  '<label class="toggle"><span>Use for Show favourite<small>Open this banner from the app shortcut.</small></span><input id="makeShortcut" type="checkbox" '+(editingId&&pref.favourite===editingId||trail.some(t=>t[0]==='choose')?'checked':'')+'></label>'+
  (durable?'':subtitle(warning));
 foot=(findItem(editingId)?action('store','Save copy','new','secondary'):'')+action('store',findItem(editingId)?'Update banner':'Save banner');break;
 case 'saved':case 'history':
 let hist=sheet==='history',fav=arg==='fav',arr=hist?data.history:data.items.filter(x=>!fav||x.fav);
 title=hist?'History':'Saved banners';
 content=(!hist?'<div class="pills">'+[['','All'],['fav','Favourites']].map(([k,l])=>btn('filter',l,arg===k?'on':'',k)).join('')+btn('open','Playlist','','playlist')+'</div>':'')+(arr.length?'<section>'+listRows(arr,hist)+'</section>'+subtitle('Tap a banner to show it. '+(hist?'Use the pencil to edit a copy.':'Hold a banner for shortcut and playlist options.')):'<div class="empty"><strong>'+(hist?'No recent banners':fav?'No favourites yet':'No saved banners yet')+'</strong>'+(hist?'Banners appear here when you show them.':fav?'Tap the star beside a saved banner.':'Save a message here with its style and motion.')+'</div>');
 foot=hist?(arr.length?action('open','Clear history','clearHistory','secondary'):''):action('open',icon('home',18)+' Shortcuts','home','secondary')+action('save','Save current');break;
 case 'clearHistory':title='Clear history?';content=subtitle('Saved banners and shortcuts will stay.');foot=action('back','Cancel','','secondary')+action('doClear','Clear history','','warn');break;
 case 'item':title='Banner options';if(!val)return back();content='<strong>'+esc(val.name)+'</strong><div>'+menu('playSaved','play','Show banner','',arg)+menu('editSaved','edit','Edit banner','',arg)+(findItem(arg)?menu('designate',pref.favourite===arg?'tick':'home',pref.favourite===arg?'Shortcut favourite':'Use for Show favourite',pref.favourite===arg?'Selected':'',arg)+menu('enqueue','list','Add to playlist','',arg):'')+menu('duplicate','copy',findItem(arg)?'Duplicate banner':'Save banner','',arg)+menu('open','trash','Delete','','delete|'+arg,'danger')+'</div>';break;
 case 'delete':
 title='Delete banner?';content=subtitle('Remove <b>'+esc(val?.name)+'</b>'+(findItem(arg)?' from saved banners, shortcuts and playlists.':' from history.'));foot=action('back','Cancel','','secondary')+action('remove','Delete',arg,'warn');break;
 case 'playlist':
 title='Playlist';
 content=toggle('autoAdvance','Auto-advance',pref.autoAdvance?'Set how many seconds each banner plays.':'Swipe or tap the arrows to change banners.',pref)+'<div>'+data.queue.map((q,i)=>'<div class="listRow"><span class="ellipsis" style="flex:1">'+esc(findItem(q.id).name)+'</span><input type="number" min="1" max="600" class="field" style="width:62px;padding:0 5px;text-align:center" value="'+q.sec+'" data-dur="'+i+'" '+(pref.autoAdvance?'':'disabled')+' aria-label="Duration in seconds for banner '+(i+1)+'">s'+ib('moveUp','up','Move up',i,17)+ib('moveDown','down','Move down',i,17)+ib('dequeue','close','Remove entry',i,18)+'</div>').join('')+'</div>'+toggle('repeat','Loop playlist',pref.autoAdvance?'':'Wrap between the last and first banners.',pref)+group('Add a saved banner')+(data.items.length?'<div>'+data.items.map(x=>menu('enqueue','plus',x.name,'',x.id)).join('')+'</div>':'<div>'+subtitle('Save your first banner to start a playlist.')+menu('save','save','Save this banner')+'</div>');
 foot=btn('runList',icon('play',16)+' Play playlist','primary','','',data.queue.length?'':'disabled');break;
 case 'home':{
  title='Shortcuts';
  const last=lastShown(),favourite=pickFavourite();
  content=select('startup','When opening LED Banner',launchNames,pref)+
   '<div class="launch sectionList">'+
    menu('launch','play','Show last',last?last.name:'Show a banner first','last')+
    menu('launch','star','Show favourite',favourite?favourite.name:'Choose a saved banner','favourite')+
    menu('launch','list','Play playlist',data.queue.length?countLabel(data.queue.length)+' · '+(pref.autoAdvance?'Auto-advance':'Manual'):'Set up your playlist','playlist')+'</div>'+
   '<div class="sectionList">'+menu('open','star',favourite?'Change shortcut favourite':'Choose shortcut favourite','','choose')+
    menu('open','edit','Edit playlist','','playlist')+'</div>'+
   subtitle('Hold the installed app icon for shortcuts. Some launchers show fewer actions. The same actions are available here.')+
   (!installed()?menu('open','phone','Install on this phone','Offline use and sharing','installHelp'):'')+toolsRow();
  break;
 }
 case 'choose':{
  title='Shortcut favourite';
  content=subtitle('Choose the banner that Show favourite opens. It will also be added to your favourites.')+
   (data.items.length?'<div class="sectionList">'+data.items.map(x=>menu('designate',pref.favourite===x.id?'tick':x.fav?'star':'folder',x.name,pref.favourite===x.id?'Selected':'',x.id)).join('')+'</div>':subtitle('Save your first banner to use this shortcut.'));
  if(!data.items.length)foot=action('save','Save current banner');
  break;
 }
 case 'installHelp':{
  title='Install & share';
  content=statusRow()+toolsRow()+
   group('Android · Chrome')+subtitle('Tap Install LED Banner if offered. Otherwise open ⋮ → Install and create shortcut → Install. Some versions show Add to Home screen → Install app.')+
   group('iPhone · Safari')+subtitle('Open this page in Safari. Tap Share in the toolbar or page menu, then Add to Home Screen. If it’s missing, scroll down to Edit Actions. Turn on Open as Web App if shown, then tap Add.')+
   group('Offline access')+subtitle('Tap the new app icon while online. In Settings, wait for Ready offline before disconnecting.')+
   group('Android shortcuts & sharing')+subtitle('Hold the app icon for shortcuts, or use the house icon in the editor. To send text from another app, select it and choose Share → LED Banner. If it’s missing, paste the text into the editor.')+
   group('Local storage')+subtitle('This browser stores your banners on this device. Back them up before clearing site data, switching browsers or moving to a new address.');
  break;
 }
 case 'backup':{
  title='Backup & restore';
  content=subtitle('Save your banners and settings to a file or move them to another device.')+
   '<div class="box">'+group('On this device')+subtitle(summary(data))+'</div>'+
   '<div class="sectionList">'+menu('backupFile','download','Export backup','Download a JSON file')+
   menu('chooseFile','folder','Import backup','Review a file before restoring')+'</div>'+
   subtitle('The file includes your draft, history, favourites, styles, playlist and settings. It contains readable message text. Keep it private.');
  break;
 }
 case 'restore':{
  if(!pendingRestore)return back();
  title='Restore backup?';
  content=group('From the backup')+subtitle(summary(pendingRestore))+
    '<p class="notice">This replaces your current banners, draft, history, styles, playlist and settings on this device.</p>'+
    menu('backupFile','download','Back up current data first');
  foot=action('back','Cancel','','secondary')+action('restoreFile','Replace data','','warn');
  break;
 }
 default:return close()
 }
 $('#st').innerHTML=(trail.length?ib('back','back','Back','',22,'back'):'')+'<h2 id="sheetTitle">'+title+'</h2>'+ib('close','close','Close');
 $('#sc').innerHTML='<div class="'+(layout?'stack':'')+'">'+content+'</div>';$('#sf').innerHTML=foot;$('#sf').hidden=!foot;
 // Only the lowest row needs clearance for the navigation bar.
 $('#sc').style.setProperty('--safe',foot?'0px':'');
 placeSheet();syncRails();$('#sc').scrollTop=y;if(sheet==='settings'&&!navigator.wakeLock){let wake=$('[data-key=awake]');wake.checked=false;wake.disabled=true}
 if(sheet==='save'&&$('#makeShortcut').checked)$('#makeFav').checked=true;
 if(sheet==='parts'&&$('#partPicker'))mountPartPicker();
 if(sheet==='export')mountExport();
}
function changeColor(v){
 if(!/^#[0-9a-f]{6}$/i.test(v))return;
 v=v.toUpperCase();if(sheet==='segment')buffColor=v;else c[sheet]=v;
 if(sheet==='fg'&&['flow','cycle','rainbow'].includes(c.paint)){c.paint='solid';let e=$('select[data-key="paint"]');if(e)e.value='solid'}
 $('#hex').value=v;$('#custom').value=v;$$('[data-act=swatch]').forEach(el=>setOn(el,el.dataset.arg===v));update()
}
function fieldChange(el){
 finishTyping();
 const k=el.dataset.key,obj=getObj(k);
 obj[k]=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;
 if(obj===cutout){
  try{localStorage.setItem(cutoutKey,JSON.stringify(cutout))}catch{toast('Camera setting applies for this session only')}
  if(k==='edge')paintSheet();else syncRails();
  return
 }
 if(k==='size')c.autoSize=false;
 update();
 if(sheet&&['paint','bgGradient','autoAdvance'].includes(k))paintSheet()
}
document.addEventListener('input',e=>{
 let el=e.target;
 if(el.id==='hex'||el.id==='custom')changeColor('#'+el.value.replace(/^#/,''));
 if(el.dataset.key&&el.type==='range')fieldChange(el);
 if(el.dataset.dur!==undefined&&el.value){let q=data.queue[Number(el.dataset.dur)];if(q){q.sec=clamp(Math.round(Number(el.value)||1),1,600);persist()}}
});
document.addEventListener('change',e=>{
 let el=e.target;
 if(el.dataset.key&&el.type!=='range')fieldChange(el);
 if(el.id==='makeShortcut'&&el.checked)$('#makeFav').checked=true;
 if(el.id==='makeFav'&&!el.checked)$('#makeShortcut').checked=false;
 if(el.id==='makeShortcut'||el.id==='makeFav')el.dataset.changed='yes';
 if(el.id==='hex')el.value=c[sheet]||buffColor;
 if(el.dataset.dur!==undefined){let q=data.queue[Number(el.dataset.dur)];if(q){q.sec=clamp(Math.round(Number(el.value)||1),1,600);el.value=q.sec;persist()}}
});
function stash(){
 if(!c.text.trim())return;
 data.history=data.history.filter(x=>JSON.stringify(x.cfg)!==JSON.stringify(c));
 data.history.unshift({id:id(),name:c.text.trim().replace(/\s+/g,' ').slice(0,70),cfg:copy(c)});data.history.length=Math.min(35,data.history.length);persist()
}
function saved(k){let x=lookup(k);if(x)setDraft(x.cfg,findItem(k)?k:'')}
function bannerName(){
 const x=findItem(editingId),norm=s=>s.trim().replace(/\s+/g,' ').slice(0,70);
 return x&&x.name!==norm(x.cfg.text)?x.name:norm(c.text)
}
function saveBanner(add){
 if(!c.text.trim())return;
 let key=add||!findItem(editingId)?id():editingId,name=$('#name').value.trim()||c.text.trim().slice(0,70);
 const shortcut=$('#makeShortcut').checked&&(!add||pref.favourite!==editingId||$('#makeShortcut').dataset.changed==='yes');
 const fav=shortcut||$('#makeFav').checked&&(!add||!findItem(editingId)?.fav||$('#makeFav').dataset.changed==='yes');
 data.items=data.items.filter(x=>x.id!==key);
 data.items.unshift({id:key,name,cfg:copy(c),fav});editingId=key;
 if(shortcut)pref.favourite=key;
 else if(pref.favourite===key)pref.favourite='';
 else if(fav&&!pref.favourite&&$('#makeShortcut').dataset.changed!=='yes')pref.favourite=key;
 persist();const viaList=trail.some(a=>a[0]==='playlist');close();
 if(viaList)open('playlist');
 toast(!durable?'Saved for this session':shortcut?'Saved as shortcut favourite':'Banner saved')
}
let longTouch;
document.addEventListener('pointerdown',e=>{
 let b=e.target.closest('[data-act=playSaved]');if(!b||!findItem(b.dataset.arg)||!e.isPrimary||showing)return;
 longTouch={x:e.clientX,y:e.clientY,el:b,timer:setTimeout(()=>{if(!longTouch)return;longTouch=null;if(press)press.moved=true;open('item',b.dataset.arg)},620)}
});
function clearHold(){if(longTouch)clearTimeout(longTouch.timer);longTouch=null}
document.addEventListener('pointermove',e=>{if(longTouch&&Math.hypot(e.clientX-longTouch.x,e.clientY-longTouch.y)>8)clearHold()});
['pointercancel','pointerup'].forEach(k=>document.addEventListener(k,clearHold));
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-act=playSaved],#player'))e.preventDefault()});
function mountExport(){
 const canvas=$('#pngPreview'),status=$('#pngStatus');
 const copyButton=$('[data-act=copyImage]'),saveButton=$('[data-act=saveImage]');
 copyButton.disabled=saveButton.disabled=true;
 const unavailable='Image unavailable in this browser.';
 let renderer;
 try{
  // Render at the original export size before fitting the preview to the sheet.
  renderer=new BannerEngine(canvas);
  renderer.set({...c,dir:'still',autoSize:true,effect:'none'});
  canvas.toBlob(ready,'image/png');
 }catch{status.textContent=unavailable}
 finally{renderer?.destroy();canvas.removeAttribute('style')}
 function ready(blob){
  if(!blob){status.textContent=unavailable;return}
  saveButton.disabled=false;
  saveButton.onclick=()=>{
   download(blob,'LED-Banner.png');
   status.textContent='PNG download started.';
  };
  if(!navigator.clipboard?.write||!window.ClipboardItem||ClipboardItem.supports?.('image/png')===false){
   status.textContent='This browser can’t copy images. Use Save Image.';
   return;
  }
  status.textContent=canvas.width+' × '+canvas.height+' px';
  copyButton.disabled=false;
  // The PNG is ready before the tap so the clipboard write keeps user activation.
  copyButton.onclick=async()=>{
   try{
    await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
    status.textContent='Image copied to clipboard.';
   }catch{status.textContent='Couldn’t copy the image. Try Save Image.'}
  };
 }
}
// Touch browsers can omit click on a fresh tap following a cancelled drag.
// Commit a clean button press on pointerup, matching its native follow-up click only.
let press=null,suppress=null;
document.addEventListener('touchstart',e=>{
 if(e.touches.length>1){press=null;clearHold()}
},{passive:true});
document.addEventListener('pointerdown',e=>{
 suppress=null;press=null;
 if(!e.isPrimary||e.pointerType!=='touch')return;
 const el=e.target.closest('button[data-act]');
 if(el&&!el.disabled&&el!==unlock){
  press={id:e.pointerId,el,x:e.clientX,y:e.clientY}
 }
},true);
document.addEventListener('pointermove',e=>{
 if(press&&press.id===e.pointerId&&Math.hypot(press.x-e.clientX,press.y-e.clientY)>10)press.moved=true
},true);
document.addEventListener('pointercancel',()=>{press=null;suppress=null},true);
document.addEventListener('pointerup',e=>{
 // A tap revealing the controls must never click the newly exposed button.
 if(e.pointerType==='touch'&&(e.target===stage||unlock.contains(e.target))){
  suppress={x:e.clientX,y:e.clientY};press=null;return
 }
 if(!press||press.id!==e.pointerId)return;
 const {el,moved}=press;press=null;suppress={x:e.clientX,y:e.clientY};
 if(!moved&&el.isConnected&&el.contains(document.elementFromPoint(e.clientX,e.clientY))){el.click()}
},true);
document.addEventListener('touchend',e=>{
 if(suppress&&e.cancelable&&e.changedTouches.length===1&&(e.target===stage||e.target.closest('button[data-act]')))e.preventDefault()
},{capture:true,passive:false});
for(const t of ['mousedown','mouseup'])document.addEventListener(t,e=>{
 // The original button can be replaced by a slider before a browser's mouse event.
 if(suppress&&Math.hypot(e.clientX-suppress.x,e.clientY-suppress.y)<19){
  e.preventDefault();e.stopImmediatePropagation()
 }
},true);
document.addEventListener('click',e=>{
 if(!suppress||e.detail===0)return;
 let s=suppress;suppress=null;
 if(Math.hypot(e.clientX-s.x,e.clientY-s.y)<19){e.preventDefault();e.stopImmediatePropagation()}
},true);
$('#shade').onclick=e=>{if(e.target===$('#shade'))close()};
document.addEventListener('click',e=>{
 let b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
 let a=b.dataset.act,v=b.dataset.arg||'',n=Number(v),[k,t]=v.split('|'),x=lookup(v);
 if(showing){playerAction(a,v);return}
 // Blur only after a tap is accepted, so a keyboard resize can't move its target.
 if(a!=='clear'&&a!=='newline')finishTyping();
 switch(a){
 case 'close':close();break;
 case 'back':back();break;
 case 'open':open(k,t||'');break;
 case 'item':open('item',v);break;
 case 'save':if(!c.text.trim())return toast('Type a message first');open('save');break;
 case 'store':saveBanner(v==='new');break;
 case 'launch':launchAction(v);break;
 case 'designate':
  if(!x)break;
  designate(x);back();toast('Shortcut favourite set');break;
 case 'install':installApp();break;
 case 'upgrade':upgrade();break;
 case 'retryOffline':offlineSetup();break;
 case 'backupFile':exportData();break;
 case 'chooseFile':$('#restoreFile').click();break;
 case 'restoreFile':restoreData();break;
 case 'playSaved':rememberDraft();saved(v);play();break;
 case 'editSaved':keepForLater();saved(v);close();break;
 case 'fav':x.fav=!x.fav;
  if(x.fav&&!pref.favourite)pref.favourite=x.id;
  if(!x.fav&&pref.favourite===x.id)pref.favourite='';
  persist();paintSheet();break;
 case 'filter':arg=v;paintSheet(false);break;
 case 'duplicate':
 {let y={id:id(),name:(x.name+(findItem(v)?' copy':'')).slice(0,70),cfg:copy(x.cfg),fav:false};data.items.unshift(y);persist();close();open('saved');toast('Saved to banners');break}
 case 'doClear':data.history=[];persist();back();break;
 case 'remove':
 data.items=data.items.filter(x=>x.id!==v);data.history=data.history.filter(x=>x.id!==v);data.queue=data.queue.filter(x=>x.id!==v);
 if(editingId===v)editingId='';if(pref.favourite===v)pref.favourite='';persist();trail=trail.filter(z=>z[0]!=='item');back();break;
 case 'enqueue':data.queue.push({id:v,sec:8});persist();if(sheet!=='playlist')open('playlist');else paintSheet();toast('Added to playlist');break;
 case 'dequeue':data.queue.splice(n,1);persist();paintSheet();break;
 case 'moveUp':case 'moveDown':
 {let j=n+(a==='moveUp'?-1:1);if(j>=0&&j<data.queue.length){let item=data.queue.splice(n,1)[0];data.queue.splice(j,0,item);persist();paintSheet()}break}
 case 'runList':if(data.queue.length){rememberDraft();saved(data.queue[0].id);play(true)}break;
 case 'saveStyle':
 {let cfg=copy(c);delete cfg.text;cfg.parts=[];if(cfg.paint==='parts')cfg.paint='solid';
 data.styles.unshift({id:id(),name:$('#styleName').value.trim()||styles[c.style],cfg});persist();paintSheet();toast('Style saved');break}
 case 'applyStyle':Object.assign(c,copy(data.styles.find(x=>x.id===v).cfg));update();close();toast('Style applied');break;
 case 'deleteStyle':data.styles=data.styles.filter(x=>x.id!==v);persist();paintSheet();break;
 case 'show':play();break;
 case 'pausePreview':togglePreview();break;
 case 'clear':msg.value='';inputText('');editingId='';msg.focus();break;
 case 'newline':{let i=msg.selectionStart,j=msg.selectionEnd;if(i===0&&j===msg.value.length){i=j}if(msg.value.length-(j-i)>=2048)return toast('Maximum message length reached');msg.setRangeText('\n',i,j,'end');inputText(msg.value);msg.focus();break}
 case 'dir':case 'style':c[a]=v;if(a==='dir')previewPause=false;update();if(sheet)paintSheet();break;
 case 'auto':c.autoSize=!c.autoSize;update();break;
 case 'inc':{let el=$('#r_'+k);if(t==='1')el.stepUp();else el.stepDown();fieldChange(el);break}
 case 'pick':getObj(k)[k]=t;update();paintSheet();break;
 case 'toggle':c[v]=!c[v];update();paintSheet();break;
 case 'swatch':changeColor(v);break;
 case 'swap':[c.fg,c.bg]=[c.bg,c.fg];[c.fg2,c.bg2]=[c.bg2,c.fg2];update();break;
 case 'reset':setDraft({...base,text:c.text},editingId);close();toast('Styling reset');break;
 case 'export':if(!c.text.trim())return toast('Type a message first');open('export');break;
 }
});
const stage=$('#stage'),player=$('#player'),plane=$('#plane'),transport=$('#transport'),unlock=$('#unlock');
const overlay=$('#overlay'),startPrompt=$('#startPrompt'),cutoutStart=$('#cutoutStart'),cutoutEnd=$('#cutoutEnd');
const viewport=$('meta[name=viewport]'),theme=$('meta[name=theme-color]');
const editorView=viewport.content,playerView=editorView.replace('viewport-fit=contain','viewport-fit=cover'),editorColour=theme.content;
let engine,paused=false,locked=false,timer,dim=100,orient=0,hudTimer,lockTimer,watcher,wake=null,queue=[],idx=0,playlist=false,remaining=0,stamp=0,seq=0,unlockStart=null,backOnExit=false;
unlock.innerHTML=icon('lock',16)+'Hold to unlock';
function showHud(t,ms=950){clearTimeout(hudTimer);$('#hud').textContent=t;$('#hud').hidden=false;hudTimer=setTimeout(()=>$('#hud').hidden=true,ms)}
function positionStage(){
 if(!showing)return;
 const w=player.clientWidth,h=player.clientHeight;
 const a=cutoutStart.getBoundingClientRect(),b=cutoutEnd.getBoundingClientRect();
 const angle=screen.orientation?.angle??window.orientation??0;
 const {turn,insets}=BannerEngine.layout(w,h,pref.orientation,[a.height,b.width,b.height,a.width],angle,cutout);
 orient=turn;
 overlay.style.inset=[insets.top,insets.right,insets.bottom,insets.left].map(v=>v+'px').join(' ');
 plane.style.width=orient?h+'px':'100%';plane.style.height=orient?w+'px':'100%';
 plane.style.transformOrigin='0 0';plane.style.transform=orient===1?'translateX('+w+'px) rotate(90deg)':orient===-1?'translateY('+h+'px) rotate(-90deg)':'none';
 if(engine)engine.setInsets(insets);
 if(engine&&c.bgGradient)syncTheme()
}
async function takeWake(){
 if(!pref.awake||!showing||document.hidden||wake||!navigator.wakeLock)return;
 try{let token=await navigator.wakeLock.request('screen');if(!showing||wake)return token.release();wake=token;token.addEventListener('release',()=>{if(wake===token)wake=null})}catch{}
}
function setTheme(colour){
 if(theme.content===colour)return;
 theme.content=colour;
 document.documentElement.style.setProperty('--bg',colour)
}
function changeDim(){
 stage.style.filter=dim===100?'none':'brightness('+dim+'%)';
 syncTheme()
}
function syncTheme(){
 // The status bar takes one colour. Match the physical top centre after rotation.
 let mix=0;
 if(c.bgGradient){
  const a=c.angle*Math.PI/180,x=stage.clientWidth*Math.cos(a),y=stage.clientHeight*Math.sin(a);
  const up=orient?orient*x*(c.rotate!==c.mirror?-1:1):y*(c.rotate?-1:1);
  mix=(1-up/(Math.abs(x)+Math.abs(y)||1))/2
 }
 setTheme(c.bg.replace(/[\da-f]{2}/gi,(hex,i)=>{
  let value=parseInt(hex,16);
  if(mix)value+=(parseInt(c.bg2.slice(i,i+2),16)-value)*mix;
  return Math.round(value*dim/100).toString(16).padStart(2,'0')
 }))
}
function timedPlaylist(){return playlist&&pref.autoAdvance}
function restartTime(){remaining=timedPlaylist()?queue[idx].sec*1000:0;stamp=performance.now()}
function playlistHint(){return (idx+1)+' / '+queue.length+' · '+(pref.autoAdvance?queue[idx].sec+' s':'Manual')}
function playlistEdge(d){return playlist&&!pref.repeat&&(idx+d<0||idx+d>=queue.length)}
function setBanner(){
 changeDim();engine.set(c);engine.reset();engine.pause(paused);stage.setAttribute('aria-label',c.text);restartTime();
 updatePlayer();if(playlist)showHud(playlistHint(),850)
}
function step(offset){
 if(queue.length<2&&!playlist){showHud('Save another banner to switch');return}
 if(playlistEdge(offset)){showHud(offset>0?'Last banner':'First banner');return}
 queue[idx].cfg=copy(c);idx=(idx+offset+queue.length)%queue.length;let x=queue[idx];
 setDraft(x.cfg,x.key);stash();setBanner();if(!playlist)schedule()
}
function schedule(){
 clearTimeout(watcher);if(!showing||document.hidden||paused)return;
 // In manual mode the banner's own movement is independent of the playlist.
 if(playlist&&!pref.autoAdvance)return;
 if(timedPlaylist()){
   let now=performance.now();remaining-=now-stamp;stamp=now;
   if(remaining<=0){
    if(!pref.repeat&&idx===queue.length-1){leave(true);return}
    step(1)
   }
 }else if(engine.isDone){paused=true;engine.pause(true);updatePlayer();return}
 if(timedPlaylist()||c.once)watcher=setTimeout(schedule,90)
}
function play(list=false,initial=false){
 if((list&&!data.queue.length)||showing||!c.text.trim())return;
 close();document.activeElement?.blur();$('#toast').hidden=true;
 playlist=!!list;idx=0;queue=playlist?data.queue.map(x=>({key:x.id,sec:x.sec,cfg:copy(findItem(x.id).cfg)})):[{key:editingId,cfg:copy(c)},...data.items.filter(x=>x.id!==editingId&&JSON.stringify(c)!==JSON.stringify(x.cfg)).map(x=>({key:x.id,cfg:copy(x.cfg)}))];
 showing=true;pre.pause(true);locked=paused=false;dim=pref.bright;player.hidden=false;$('#root').inert=true;
 viewport.content=playerView;
 refreshGuard();
 transport.hidden=unlock.hidden=true;
 // A launch from the OS may have no activation. Don't run the sign or playlist clock yet.
 if(initial&&canFill()){
  startPrompt.hidden=false;stage.hidden=true;positionStage();$('#startSign').focus({preventScroll:true})
 }else startSign()
}
function startSign(){
 if(engine||!showing)return;
 startPrompt.hidden=true;stage.hidden=false;
 if(canFill())enterFullscreen();
 stash();engine=new BannerEngine(stage);
 positionStage();requestAnimationFrame(positionStage);
 setBanner();takeWake();schedule()
}
function canFill(){
 return !appFullscreen()&&document.fullscreenEnabled!==false&&!!player.requestFullscreen
}
async function enterFullscreen(){
 const run=++seq;
 try{
  await player.requestFullscreen({navigationUI:'hide'})
 }catch{
  if(showing&&run===seq)showHud('Fullscreen unavailable');
  return
 }
 if(document.fullscreenElement!==player)return;
 // Back can win the race with a pending fullscreen request.
 if(!showing)return exitFullscreen();
 if(run!==seq)return;
 backOnExit=true
}
async function exitFullscreen(){
 backOnExit=false;
 try{await document.exitFullscreen()}catch{
  if(showing&&document.fullscreenElement===player){backOnExit=true;showHud('Could not exit fullscreen')}
 }
}
async function leave(viaBack=false){
 if(!showing)return;
 if(document.fullscreenElement===player){
  // Keep the player usable if the browser refuses to exit.
  await exitFullscreen();
  if(!showing||document.fullscreenElement===player)return
 }
 showing=false;seq++;backOnExit=false;transport.hidden=unlock.hidden=true;clearTimeout(timer);clearTimeout(watcher);clearTimeout(lockTimer);clearTimeout(hudTimer);$('#hud').hidden=true;
 if(wake){wake.release().catch(()=>{});wake=null}
 // Keep the player over the editor until the normal viewport has returned.
 viewport.content=editorView;setTheme(editorColour);
 if(!document.hidden)await settleExit();
 refreshGuard();
 if(homeDraft){const savedDraft=homeDraft;homeDraft=null;
   if(viaBack||playlist||savedDraft.cfg.text!==c.text&&savedDraft.demo===false){setDraft(savedDraft.cfg,savedDraft.id);data.demo=savedDraft.demo;persist()}
 }
 locked=false;startPrompt.hidden=true;stage.hidden=false;engine?.destroy();engine=null;stage.width=stage.height=1;player.hidden=true;$('#root').inert=false;points.clear();gesture=null;
 previewPause=false;layoutEditor();update();pre.reset();if(stale)syncStorage();
}
function updatePlayer(){
 const autoControl=playlist?'<div class="ctrl autoCtrl">'+btn('advanceMode','Auto <span class="miniToggle"></span>','advanceSwitch','','Auto-advance','aria-pressed="'+pref.autoAdvance+'"')+'</div>':'';
 transport.innerHTML='<div class="between"><div class="ctrl">'+btn('exit',icon('back',18)+(homeDraft?' Back':' Edit'))+'</div>'+autoControl+'<div class="ctrl">'+ib('lock','lock','Lock screen')+'</div></div><div id="bar2">'+
 '<div class="ctrl">'+ib('dimmer','minus','Dim')+'<span class="row">'+icon('sun',16)+'&nbsp;'+dim+'</span>'+ib('brighter','plus','Brighten')+'</div>'+
 '<div class="ctrl">'+(queue.length>1?ib('prev','prev','Previous banner'):'')+ib('restart','restart','Restart', '',18)+ib('pauseStage',paused?'play':'pause',paused?'Resume':'Pause','',22,'amber')+(queue.length>1?ib('next','next','Next banner'):'')+'</div>'+
 (c.dir==='still'?'':'<div class="ctrl">'+ib('slower','minus','Slower')+'<span class="row">'+icon('speed',16)+'&nbsp;'+c.speed+'</span>'+ib('faster','plus','Faster')+'</div>')+'</div>';
 for(const [action,d] of [['prev',-1],['next',1]]){
  let button=transport.querySelector('[data-act='+action+']');
  if(button)button.disabled=playlistEdge(d)
 }
}
function reveal(v=true){clearTimeout(timer);transport.hidden=locked||!v;unlock.hidden=!locked||!v;
 if(v){if(!locked)updatePlayer();timer=setTimeout(()=>{transport.hidden=unlock.hidden=true},3000)}}
function pauseTo(p){if(!p&&engine.isDone)engine.reset();paused=p;engine.pause(paused);stamp=performance.now();schedule();updatePlayer()}
function playerAction(a,v){
 if(!engine){
  if(a==='startSign')startSign();
  else if(a==='cancelStart')leave(true);
  return
 }
 if(locked){if(a==='unlock')reveal();return}
 switch(a){
 case 'exit':leave(true);return;
 case 'advanceMode':
  if(!playlist)return;
  pref.autoAdvance=!pref.autoAdvance;persist();restartTime();schedule();
  showHud(pref.autoAdvance?'Auto-advance on · '+queue[idx].sec+' s':'Manual · Swipe to switch');break;
 case 'lock':locked=true;reveal();return;
 case 'prev':case 'next':step(a==='next'?1:-1);break;
 case 'restart':engine.reset();restartTime();pauseTo(false);break;
 case 'pauseStage':pauseTo(!paused);break;
 case 'slower':case 'faster':c.speed=clamp(c.speed+(a==='faster'?5:-5),1,100);engine.set(c);persist();break;
 case 'brighter':case 'dimmer':dim=clamp(dim+(a==='brighter'?10:-10),10,100);changeDim();break;
 }
 reveal()
}
function clearUnlock(){clearTimeout(lockTimer);unlockStart=null}
function unlockNow(){clearUnlock();locked=false;unlock.hidden=true;reveal()}
unlock.onpointerdown=e=>{clearTimeout(timer);unlockStart={x:e.clientX,y:e.clientY};lockTimer=setTimeout(unlockNow,750)};
unlock.onpointermove=e=>{if(unlockStart&&Math.hypot(e.clientX-unlockStart.x,e.clientY-unlockStart.y)>10)clearUnlock()};
unlock.onpointerleave=unlock.onpointerup=unlock.onpointercancel=clearUnlock;
unlock.onkeydown=e=>{if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();clearTimeout(timer);lockTimer=setTimeout(unlockNow,750)}};unlock.onkeyup=clearUnlock;
let points=new Map(),gesture=null;
function toPos(e){
 const x=e.clientX,y=e.clientY;
 const u=orient===1?y:orient===-1?player.clientHeight-y:x;
 const v=orient===1?player.clientWidth-x:orient===-1?x:y;
 return {x:u-engine.left,y:v-engine.top}
}
const distance=()=>{let [a,b]=points.values();return Math.max(2,Math.hypot(a.x-b.x,a.y-b.y))};
stage.onpointerdown=e=>{
 if(!showing||!engine||e.button!==0)return;
 stage.setPointerCapture(e.pointerId);let p=toPos(e);points.set(e.pointerId,p);
 if(points.size===1)gesture={...p,prev:p,mode:'',speed:c.speed,bri:dim,size:c.size,auto:c.autoSize};
 if(points.size===2){gesture.mode='pinch';gesture.gap=distance();gesture.size=c.autoSize?100:c.size}
};
stage.onpointermove=e=>{
 if(!gesture||!points.has(e.pointerId))return;
 const p=toPos(e),g=gesture;points.set(e.pointerId,p);
 let dx=p.x-g.x,dy=p.y-g.y;
 if(!g.mode&&Math.hypot(dx,dy)>9)g.mode=paused?'drag':Math.abs(dx)>Math.abs(dy)?'swipe':g.x<engine.w/2?'bright':'speed';
 if(locked)return;
 if(g.mode==='pinch'&&points.size===2){c.autoSize=false;c.size=clamp(Math.round(g.size*distance()/g.gap),20,100);engine.set(c);showHud('Size  '+c.size+'%')}
 if(g.mode==='drag'){engine.offset(['up','down'].includes(c.dir)?p.y-g.prev.y:p.x-g.prev.x)}
 if(g.mode==='bright'){dim=clamp(Math.round(g.bri-dy*130/engine.h),10,100);changeDim();showHud('Brightness  '+dim+'%')}
 if(g.mode==='speed'){if(c.dir!=='still'){c.speed=clamp(Math.round(g.speed-dy*100/engine.h),1,100);engine.set(c);showHud('Speed  '+c.speed)}else showHud('Still text')}
 g.prev=p
};
stage.onpointerup=e=>{
 if(!gesture||!points.has(e.pointerId))return;points.delete(e.pointerId);if(points.size)return;
 const g=gesture,p=toPos(e);gesture=null;
 if(!g.mode){
  reveal(locked||transport.hidden);return
 }
 if(locked)return;
 if(g.mode==='swipe'&&Math.abs(p.x-g.x)>42)step(p.x<g.x?1:-1);
 persist();if(!transport.hidden)reveal()
};
stage.onpointercancel=()=>{points.clear();gesture=null};
document.addEventListener('visibilitychange',()=>{if(document.hidden)finishExit?.();if(!showing){if(!document.hidden)syncStorage();pre.pause(document.hidden||previewPause);return}if(engine&&!document.hidden){stamp=performance.now();positionStage();takeWake();schedule()}});
document.addEventListener('fullscreenchange',()=>{
 if(!showing)return;
 // System Back and Escape leave playback, even when the browser exits fullscreen first.
 if(backOnExit&&!document.fullscreenElement){leave(true);return}
 positionStage()
});
window.addEventListener('popstate',()=>{if(popping){popping=false;refreshGuard();return}if(showing)leave(true);else if(sheet)back();refreshGuard()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(showing)leave(true);else if(sheet)back();return}
 if(showing&&engine&&!locked&&e.target.tagName!=='BUTTON'&&[' ','ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();playerAction(e.key===' '?'pauseStage':e.key==='ArrowLeft'?'prev':'next')}});
// Android reports the viewport and the bar insets on separate frames.
// Commit them together so the footer, editor rows and sheets share one layout.
const bounds=$('#bounds'),root=$('#root'),settleMs=100;
let layoutTimer,finishExit,phoneBounds,editorWidth,safeBottom=0;
function layoutEditor(){
 if(!player.hidden)return;
 const v=window.visualViewport,css=getComputedStyle(bounds);
 const h=Math.round(Math.min(innerHeight,bounds.offsetHeight,v&&v.scale===1?v.height:innerHeight));
 let top=parseFloat(css.paddingTop),bottom=h-parseFloat(css.paddingBottom);
 let side=Math.max(parseFloat(css.paddingLeft),parseFloat(css.paddingRight));
 // Bars can overlay the screen or shorten it. Remember the smallest usable
 // rectangle for this orientation. Large reductions usually mean a keyboard
 // or split screen, so size to those temporarily without saving them.
 const angle=screen.orientation?.angle??window.orientation;
 if(editorWidth!==innerWidth||phoneBounds?.height!==screen.height||phoneBounds?.angle!==angle)phoneBounds=null;
 editorWidth=innerWidth;
 if(innerWidth===screen.width&&h>=screen.height*.8&&matchMedia('(pointer:coarse)').matches){
  if(phoneBounds){
   top=Math.max(top,phoneBounds.top);
   bottom=Math.min(bottom,phoneBounds.bottom);
   side=Math.max(side,phoneBounds.side)
  }
  phoneBounds={height:screen.height,angle,top,bottom,side}
 }
 root.style.setProperty('--vh',h+'px');
 root.style.setProperty('--head',top+'px');
 safeBottom=h-bottom;
 root.style.setProperty('--safe',safeBottom+'px');
 root.style.setProperty('--side',side+'px');
 const space=bottom-top;
 root.classList.toggle('compact',space<=470||innerWidth>space&&space<550);
 fitMsg();pre.resize();placeSheet()
}
function viewportChanged(){
 if(showing){positionStage();return}
 clearTimeout(layoutTimer);
 if(finishExit)layoutTimer=setTimeout(finishExit,settleMs);
 else if(player.hidden)layoutTimer=setTimeout(layoutEditor,settleMs)
}
function settleExit(){
 return new Promise(resolve=>{
  // Keep the sign in front until bars and rotation settle. Bound the wait
  // for devices which continuously send viewport events.
  const limit=setTimeout(done,400);
  function done(){clearTimeout(limit);clearTimeout(layoutTimer);finishExit=null;resolve()}
  finishExit=done;viewportChanged()
 })
}
window.addEventListener('resize',viewportChanged);
if(screen.orientation?.addEventListener)screen.orientation.addEventListener('change',viewportChanged);
else window.addEventListener('orientationchange',viewportChanged);
window.visualViewport?.addEventListener('resize',viewportChanged);
if(window.ResizeObserver){
 new ResizeObserver(viewportChanged).observe(bounds);
 const watchStage=new ResizeObserver(positionStage);
 for(const node of [player,cutoutStart,cutoutEnd])watchStage.observe(node);
}
const installed=()=>['standalone','fullscreen','minimal-ui'].some(m=>matchMedia('(display-mode: '+m+')').matches)||navigator.standalone===true;
const appFullscreen=()=>matchMedia('(display-mode: fullscreen)').matches&&!document.fullscreenElement;
const statusText={checking:'Preparing offline use…',ready:'Ready offline',failed:'Offline setup incomplete'};
let offline='checking',registration=null,installEvent=null,applying=false;
const lastShown=()=>data.history.find(x=>!x.draft);
const pickFavourite=()=>findItem(pref.favourite);
function designate(x){
 x.fav=true;pref.favourite=x.id;persist();
}
function launchAction(key,initial=false){
 if(key==='editor')return;
 const list=key==='playlist';
 const item=list?(data.queue.length&&findItem(data.queue[0].id)):key==='favourite'?pickFavourite():lastShown();
 if(!item){
  if(initial||sheet)close();
  if(list)open('playlist');
  else if(key==='favourite')open('choose');
  else toast('Show a banner first to use Show last');
  return;
 }
 rememberDraft();saved(item.id);play(list,initial);
}
function statusRow(){
 return '<div class="status"><span data-offline="'+offline+'" role="status">'+statusText[offline]+'</span><span>v'+VERSION+'</span></div>';
}
function toolsRow(){
 const update=registration?.waiting;
 return '<div id="appTools" class="stack">'+
 (update?action('upgrade','Update & reopen'):'')+
 (offline==='failed'?action('retryOffline','Retry offline setup','','secondary'):'')+
 (installEvent&&!installed()?action('install','Install LED Banner','','secondary'):'')+'</div>';
}
function refreshStatus(){
 const dot=$('[data-offline]');
 if(dot){dot.dataset.offline=offline;dot.textContent=statusText[offline]}
 const row=$('#appTools');
 if(row)row.outerHTML=toolsRow();
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;refreshStatus()});
window.addEventListener('appinstalled',()=>{installEvent=null;refreshStatus();if(!showing)toast('LED Banner installed')});
async function installApp(){
 const event=installEvent;if(!event)return;
 installEvent=null;refreshStatus();
 try{await event.prompt();await event.userChoice}catch{toast('Use Install in the Chrome menu')}
}
async function offlineSetup(){
 offline='checking';refreshStatus();
 try{
  if(!navigator.serviceWorker||!window.isSecureContext)throw Error();
  registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
  const watch=worker=>worker&&worker.addEventListener('statechange',()=>{
   if(worker.state==='installed'||worker.state==='activated')setTimeout(refreshStatus,80);
  });
  registration.onupdatefound=()=>watch(registration.installing);
  watch(registration.installing);
  const result=await Promise.race([
   navigator.serviceWorker.ready.then(reg=>new Promise(resolve=>{
    const channel=new MessageChannel();
    channel.port1.onmessage=e=>{channel.port1.close();resolve(e.data)};
    reg.active.postMessage('check',[channel.port2]);
   })),new Promise(resolve=>setTimeout(()=>resolve(null),15000))]);
  offline=result?.ready?'ready':'failed';
 }catch{offline='failed'}
 refreshStatus();
}
function upgrade(){
 if(!registration?.waiting||applying||showing)return;
 applying=true;
 navigator.serviceWorker.addEventListener('controllerchange',()=>location.replace(rootURL.href),{once:true});
 registration.waiting.postMessage('apply');
}
window.addEventListener('online',()=>{if(offline==='failed')offlineSetup()});
function boot(){
 const route=new URL(location.href);
 const fragment=new URLSearchParams(route.hash.slice(1));
 const shared=fragment.get('shared');
 const requested=route.searchParams.get('launch');
 if(route.hash||route.search||history.state?.ledLayer)history.replaceState(null,'',rootURL.href);
 init();layoutEditor();if(data.demo)pre.hold=1.65;
 if(shared!==null){
  if(shared.trim()){
   keepForLater();editingId='';msg.value=shared.replace(/\r\n?/g,'\n').slice(0,2048).replace(/[\uD800-\uDBFF]$/,'');
   inputText(msg.value);
   if(shared.length>2048)toast('Shared text shortened to 2,048 characters');
  }else toast('No text received');
 }else{
  const key=Object.prototype.hasOwnProperty.call(launchNames,requested)?requested:pref.startup;
  if(key!=='editor')launchAction(key,true);
  else if(data.demo){msg.focus({preventScroll:true});msg.select()}
 }
 if(!durable)toast(warning);
 offlineSetup();
}
boot();
})();
