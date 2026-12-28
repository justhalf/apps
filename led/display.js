(()=>{
'use strict';
const clip=(n,a=0,b=1)=>Math.max(a,Math.min(n,b)), mod=(n,d)=>((n%d)+d)%d;
function surface(w,h){const b=document.createElement('canvas');b.width=Math.max(1,Math.ceil(w));b.height=Math.max(1,Math.ceil(h));return b}
const base={text:'',style:'dots',fg:'#FFAB38',fg2:'#ff4d76',bg:'#000000',bg2:'#101029',paint:'solid',bgGradient:false,angle:0,parts:[],font:'sans',bold:true,italic:false,outline:0,outlineColor:'#ffffdd',hollow:false,spacing:0,leading:10,align:'center',rtl:'auto',size:80,autoSize:false,dot:5,gap:24,unlit:true,fixedGrid:false,glow:35,dir:'left',speed:35,loopGap:15,delay:0,once:false,mirror:false,rotate:false,effect:'none',interval:1.2};
function grad(g,w,h,a,c,d){
  const x=Math.cos(a*Math.PI/180),y=Math.sin(a*Math.PI/180),r=(Math.abs(w*x)+Math.abs(h*y))*.5;
  const p=g.createLinearGradient(w/2-r*x,h/2-r*y,w/2+r*x,h/2+r*y);
  p.addColorStop(0,c);p.addColorStop(1,d);return p;
}
function rainbow(g,w,t){
 const f=t%1, p=g.createLinearGradient(0,0,Math.max(2,w),0);
 for(let i=0;i<=20;i++)p.addColorStop(i/20,'hsl('+((i/20-f)*360)+',100%,60%)');
 return p;
}
const fontMap={sans:'Arial,Roboto,sans-serif',serif:'Georgia,"Times New Roman",serif',mono:'"Droid Sans Mono",monospace',condensed:'Arial,Roboto,sans-serif',rounded:'"Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif'};
function setup(g,c){
  g.font=(c.italic?'italic ':'')+(c.bold?'800 ':'400 ')+'100px '+(fontMap[c.font]||fontMap.sans);
  g.textAlign='left';g.textBaseline='alphabetic';g.lineJoin='round';
  if('letterSpacing' in g)g.letterSpacing=c.spacing+'px';
}
function rtlFor(s,c){
 if(c.rtl!=='auto')return c.rtl;
 const ch=(s.match(/\p{Letter}/u)||[''])[0];
 return /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/.test(ch)?'rtl':'ltr';
}
const geometry='text style fg fg2 paint angle parts font bold italic outline outlineColor hollow spacing leading align rtl size autoSize dot gap unlit glow'.split(' ');
class BannerEngine{
 // Screen edges are clockwise from the top. A manual correction follows the
 // phone first, then the same edges rotate into the banner and control layout.
 static layout(w,h,mode,edges,angle,cutout){
   const turn=mode==='landscape'&&h>w?1:mode==='portrait'&&w>h?-1:0;
   const safe=edges.map(Math.ceil);
   if(cutout.edge!=='auto'){
     const side=mod(['top','right','bottom','left'].indexOf(cutout.edge)-angle/90,4);
     safe[side]=Math.max(safe[side],cutout.depth)
   }
   const [top,right,bottom,left]=safe.map((_,i)=>safe[mod(i+turn,4)]);
   return {turn,insets:{top,right,bottom,left}}
 }
 constructor(canvas){
   this.canvas=canvas;this.ctx=canvas.getContext('2d');this.tiles=new Map();this.paused=false;
   this.t=0;this.distance=0;this.hold=0;this.isDone=false;this.shift=0;
   this.tick=now=>{
      this.raf=0;
      if(this.closed||!this.cfg||this.paused||document.hidden)return;
      const dt=Math.max(0,Math.min(.09,(now-this.last)/1000));this.last=now;
      const running=!this.isDone;this.t+=dt; this.advance(dt); this.paint(true);if(running&&this.isDone&&this.onEnd)this.onEnd(); this.queue();
   };
   this.visibility=()=>{this.last=performance.now();this.queue()};
   document.addEventListener('visibilitychange',this.visibility);
   this.resize();
 }
 destroy(){
   this.closed=true; cancelAnimationFrame(this.raf);document.removeEventListener('visibilitychange',this.visibility);
   this.flush(); this.tint=null;
 }
 flush(){this.tiles.clear();this.pixels=0;this.board=null}
 setInsets(insets){this.insets=insets;this.resize()}
 resize(){
   const a=this.canvas,width=a.clientWidth||1,height=a.clientHeight||1;
   const r=Math.min(3,window.devicePixelRatio||1,Math.sqrt(4800000/(width*height)),4096/Math.max(width,height));
   const {left=0,top=0,right=0,bottom=0}=this.insets||{};
   const w=Math.max(1,width-left-right),h=Math.max(1,height-top-bottom);
   if(this.width===width&&this.height===height&&this.r===r&&this.w===w&&this.h===h&&this.left===left&&this.top===top)return;
   this.width=width;this.height=height;this.r=r;
   this.left=left;this.top=top;this.w=w;this.h=h;
   a.width=Math.round(width*r);a.height=Math.round(height*r);this.tint=null;
   // Clip on whole backing pixels so a fractional pixel ratio can't leak glow into the strip.
   const x=Math.ceil(left*r),y=Math.ceil(top*r);
   this.crop=w===width&&h===height?null:[x,y,a.width-x-Math.ceil(right*r),a.height-y-Math.ceil(bottom*r)];
   if(this.cfg)this.set(this.cfg,true);
 }
 set(p,force=false){
   if(this.closed)return;
   const prev=this.cfg,c=this.cfg=Object.assign({},base,p);
   c.text=String(c.text??'').replace(/\r\n?/g,'\n');
   const vertical=c.dir==='up'||c.dir==='down';
   const key=JSON.stringify([vertical,c.dir==='still',...geometry.map(k=>c[k])]);
   const fresh=!prev||prev.text!==c.text||prev.dir!==c.dir||prev.once!==c.once;
   const ph=this.distance/(this.period||1);
   if(force||key!==this.key){this.key=key;this.vertical=vertical;this.layout()}
   const d=this.ext=this.vertical?this.bh:this.bw,v=this.span=this.vertical?this.h:this.w;
   this.step=(c.dir==='right'||c.dir==='down')?1:-1;
   this.anchor=d<v?(v-d)/2:this.step<0?0:v-d;
   this.stride=Math.max(v,d+Math.round(c.loopGap*v/100/this.pitch)*this.pitch);
   if(this.grid)this.stride=Math.ceil(this.stride/this.pitch-.0001)*this.pitch;
   this.bounce=c.dir==='bounce';
   this.period=this.bounce?2*Math.max(.01,Math.abs(d-v)):this.stride;
   if(fresh)this.reset();
   else{
     this.distance=ph*this.period;
     if(prev.delay!==c.delay)this.hold=0;
     this.paint();this.queue();
   }
 }
 pause(v=true){
    this.paused=!!v;
    if(v){cancelAnimationFrame(this.raf);this.raf=0}
    else{this.last=performance.now(); this.queue()}
 }
 queue(){
    const c=this.cfg;
    if(!this.closed&&!this.raf&&c&&c.text&&this.w>1&&this.h>1&&!this.paused&&!document.hidden&&
       ((!this.isDone&&c.dir!=='still'&&(!this.bounce||this.period>.5))||c.effect!=='none'||c.paint==='flow'||c.paint==='cycle')){
      if(!this.last)this.last=performance.now();
      this.raf=requestAnimationFrame(this.tick);
    }
 }
 reset(){
   this.distance=this.hold=this.shift=this.t=0;this.isDone=false;this.last=performance.now();
   if(this.cfg){this.paint();this.queue()}
 }
 offset(px){
   if(!this.cfg||!Number.isFinite(px))return;
   const c=this.cfg;
   if(c.mirror&&!this.vertical)px=-px;
   if(c.rotate)px=-px;
   if(c.dir==='still')this.shift=clip(this.shift+px,-this.bw*.5-this.w*.35,this.w*.35+this.bw*.5);
   else if(this.bounce){
      const m=this.period*.5,forward=this.distance<m;
      const q=clip((forward?this.distance:this.period-this.distance)+px*(this.ext>this.span?-1:1),0,m);
      this.distance=forward?q:this.period-q;
   }else this.distance=mod(this.distance+this.step*px,this.period);
   this.isDone=false;this.hold=0;
   this.paint();this.queue();
 }
 advance(dt){
   const c=this.cfg;
   if(this.isDone||c.dir==='still')return;
   if(this.hold>0){this.hold-=dt;return}
   const v=this.span*(.025+.225*Math.pow(c.speed/35,1.48)),p=this.period;
   let end=this.bounce?p/2:this.ext-this.span;
   if(end<.5)end=p;
   const next=this.distance+dt*v;
   if(this.distance<end&&next>=end&&(c.delay>0||(c.once&&!this.bounce))){
      if(c.once&&!this.bounce){this.isDone=true;this.distance=mod(end,p)}
      else{this.hold=Number(c.delay);this.distance=mod(end,p)}
   }else if(next>=p&&c.once){this.distance=0;this.isDone=true}
   else if(next>=p&&this.bounce&&c.delay){this.hold=Number(c.delay);this.distance=0}
   else this.distance=mod(next,p);
 }
 layout(){
   const c=this.cfg,g=this.ctx; this.flush();setup(g,c);
   let width=0,asc=0,desc=0,start=0;
   this.lines=c.text.split('\n').map(s=>{
      g.direction=rtlFor(s,c);
      const m=g.measureText(s||'H');
      const l=Math.max(0,m.actualBoundingBoxLeft||0);
      const w=Math.max(m.width,m.actualBoundingBoxRight||0)+l;
      width=Math.max(width,w);asc=Math.max(asc,m.actualBoundingBoxAscent||0);desc=Math.max(desc,m.actualBoundingBoxDescent||0);
      const row={s,l,w,start,dir:g.direction};start+=s.length+1;return row;
   });
   if(asc+desc<25){asc=Math.max(asc,70);desc=Math.max(desc,8)}
   const lineHeight=asc+desc+6+Number(c.leading);
   const height=asc+desc+lineHeight*(this.lines.length-1);
   const pad=Math.max(4,Number(c.outline)+2,c.hollow?7:0,c.style==='neon'?10:0);
   const aspect=c.font==='condensed'?.745:1;
   const full=(c.autoSize?1:clip(c.size/100,.08,1));
   let scale=this.h/(this.vertical?asc+desc+2*pad:height+2*pad);
   if(c.dir==='still'||this.vertical)scale=Math.min(scale,this.w/(width*aspect+2*pad));
   this.sy=Math.max(.001,scale*full);this.sx=this.sy*aspect;
   this.grid=['dots','pixel','retro'].includes(c.style);
   const pitch=this.pitch=this.grid?Math.max(1.5/this.r,this.sy*72*c.dot*.01):1/this.r;
   const bound=d=>Math.max(1,Math.ceil((d-this.grid*.00001)/pitch))*pitch;
   this.bw=bound((width*aspect+pad*2)*this.sy);
   this.bh=bound((height+pad*2)*this.sy);
   this.lines.forEach((a,i)=>{
       const off=(width-a.w)*(c.align==='center'?.5:c.align==='right'?1:0);
       a.x=(this.bw/this.sx-width)/2+off+a.l; a.y=(this.bh/this.sy-height)/2+asc+lineHeight*i;
   });
   const side=this.vertical?this.bw:this.bh;
   const max=Math.max(100,Math.min(2048/this.r,2600000/(this.r*this.r*side)));
   this.chunk=Math.max(1,Math.floor(max/pitch))*pitch;
 }
 lettering(g,ox,oy){
   const c=this.cfg;
   g.save();g.translate(-ox,-oy);g.scale(this.sx,this.sy);setup(g,c);
   let ink=c.fg;
   if(c.paint==='gradient')ink=grad(g,this.bw/this.sx,this.bh/this.sy,c.angle,c.fg,c.fg2);
   if(c.paint==='rainbow')ink=rainbow(g,this.bw/this.sx,0);
   const neon=c.style==='neon',stroke=c.outline>0;
   let glow=neon?this.sy*this.r*(2+c.glow*.15):0;
   for(const a of this.lines){
     if(!a.s||a.y*this.sy<oy-this.sy*120||a.y*this.sy>oy+(this.vertical?this.chunk:this.bh)+this.sy*150)continue;
     g.direction=a.dir;
     const paint=color=>{
       if(stroke||c.hollow){
         g.lineWidth=c.hollow?(+c.outline||3):2*c.outline;
         g.strokeStyle=stroke?c.outlineColor:color;
         if(neon){g.shadowBlur=glow;g.shadowColor=c.fg}
         g.strokeText(a.s,a.x,a.y);
       }
       if(!c.hollow){
         g.fillStyle=color;
         if(neon){g.shadowBlur=glow;g.shadowColor=typeof color==='string'?color:c.fg;g.fillText(a.s,a.x,a.y)}
         g.fillText(a.s,a.x,a.y);
         if(neon){g.shadowBlur=0;g.fillStyle='rgba(255,255,255,.45)';g.fillText(a.s,a.x,a.y)}
       }
       g.shadowBlur=0;
     };
     paint(ink);
     if(c.paint==='parts')for(const part of c.parts||[]){
       const x=clip(part.start-a.start,0,a.s.length),y=clip(part.end-a.start,0,a.s.length);
       if(y<=x)continue;
       const edge=i=>g.measureText(a.s.slice(0,i)).width;
       let u=x===0?-12:edge(x),v=y===a.s.length?a.w+12:edge(y);
       if(a.dir==='rtl')[u,v]=[a.w-v,a.w-u];
       g.save();g.beginPath();g.rect(a.x+u,a.y-145,v-u,215);g.clip();paint(part.color);g.restore();
     }
   }
   g.restore();
 }
 boardPattern(g){
    if(this.board)return this.board;
    const c=this.cfg,Q=12,sz=Q*(1-c.gap/100)*.5;
    const dot=surface(Q,Q),f=dot.getContext('2d');
    f.fillStyle='rgba(178,190,210,0.105)';
    if(c.style==='dots'){f.beginPath();f.arc(6,6,sz,0,Math.PI*2);f.fill()}
    else f.fillRect(6-sz,6-sz,2*sz,2*sz);
    this.board=g.createPattern(dot,'repeat');return this.board;
 }
 led(g,ox,oy,w,h){
   const c=this.cfg,p=this.pitch,n=Math.round(w/p),m=Math.round(h/p);
   const k=Math.max(1,Math.min(4,Math.floor(4096/Math.max(n,m)),Math.floor(Math.sqrt(2000000/(n*m)))));
   const mask=surface(n*k,m*k),b=mask.getContext('2d',{willReadFrequently:true});
   b.scale(k/p,k/p);this.lettering(b,ox,oy);
   const sm=surface(n,m),z=sm.getContext('2d',{willReadFrequently:true});z.imageSmoothingQuality='high';
   z.drawImage(mask,0,0,n,m); mask.width=1;
   const data=z.getImageData(0,0,n,m),v=data.data;
   for(let i=3;i<v.length;i+=4)v[i]=Math.max(0,(v[i]-25)*1.55);
   z.putImageData(data,0,0);
   if(c.style==='retro'){
      g.imageSmoothingEnabled=false;g.drawImage(sm,0,0,w,h);return;
   }
   const rad=p*.5*(1-c.gap/100),round=c.style==='dots';
   if(c.glow>0){
      g.save();g.imageSmoothingEnabled=true;g.globalAlpha=c.glow*.004;
      g.drawImage(sm,0,0,w,h);g.restore();
   }
   let last=-1;
   for(let y=0,i=0;y<m;y++)for(let x=0;x<n;x++,i+=4){
      if(!v[i+3])continue;
      const a=(x+.5)*p,d=(y+.5)*p,col=(v[i]<<16)|(v[i+1]<<8)|v[i+2];
      if(col!==last){g.fillStyle='rgb('+v[i]+','+v[i+1]+','+v[i+2]+')';last=col}
      g.globalAlpha=v[i+3]/255;
      if(round){g.beginPath();g.arc(a,d,rad,0,Math.PI*2);g.fill()}
      else g.fillRect(a-rad,d-rad,rad*2,rad*2);
   }
   g.globalAlpha=1;
 }
 tile(i){
    if(this.tiles.has(i))return this.tiles.get(i);
    const q=i*this.chunk,s=Math.min(this.chunk,this.ext-q),v=this.vertical;
    if(s<.001)return;
    const x=v?0:q,y=v?q:0,w=v?this.bw:s,h=v?s:this.bh;
    const t=surface(w*this.r,h*this.r),g=t.getContext('2d');
    g.scale(t.width/w,t.height/h);
    if(this.grid)this.led(g,x,y,w,h);else this.lettering(g,x,y);
    const tile={t,x,y,w,h};
    while(this.tiles.size&&this.pixels+t.width*t.height>11000000){
       const id=this.tiles.keys().next().value,old=this.tiles.get(id).t;
       this.tiles.delete(id);this.pixels-=old.width*old.height;old.width=1;
    }
    this.pixels+=t.width*t.height;this.tiles.set(i,tile);
    return tile;
 }
 paint(fromTick=false){
   if(this.closed||this.width<=1||this.height<=1)return;
   const c=this.cfg,g=this.ctx,w=this.w,h=this.h,r=this.r,v=this.vertical;
   const lights=c.style==='dots'||c.style==='pixel',fixed=lights&&c.fixedGrid;
   const still=c.dir==='still',dynamic=c.paint==='flow'||c.paint==='cycle';
   const delta=this.distance,b=this.bounce,p=this.pitch;
   // Snap only the travel. Keep the initial alignment and the continuous playback clock.
   const origin=still?(w-this.bw)*(c.align==='center'?.5:c.align==='left'?0:1):b?0:this.anchor;
   const travel=still?this.shift:b?Math.min(delta,this.period-delta)*(this.ext>this.span?-1:1):this.step*delta;
   const pos=origin+(fixed?Math.round(travel/p)*p:travel);
   const tintAlpha=c.effect==='blink'?(this.t%c.interval>c.interval*.56?.04:1):c.effect==='pulse'?.6+.4*Math.cos(2*Math.PI*this.t/c.interval):1;
   if(fixed&&!dynamic){
      // Settings, resizing and resets always repaint, even on the same cell.
      if(fromTick&&pos===this.lastPos&&tintAlpha===this.lastAlpha)return;
      this.lastPos=pos;this.lastAlpha=tintAlpha;
   }
   const {width,height,left,top,crop}=this,flip=!!c.rotate!==!!c.mirror;
   // Paint the background across the glass. Mirror only within the safe area for the sign.
   const matrix=[flip?-r:r,0,0,c.rotate?-r:r,flip?width*r:0,c.rotate?height*r:0];
   g.setTransform(...matrix);
   g.fillStyle=c.bgGradient?grad(g,width,height,c.angle,c.bg,c.bg2):c.bg;
   if(crop)g.fillRect(-1,-1,width+2,height+2);else g.fillRect(0,0,width,height);
   if(w<=1||h<=1)return;
   if(crop){
      matrix[4]=(left+(flip?w:0))*r;matrix[5]=(top+(c.rotate?h:0))*r;
      g.save();g.resetTransform();g.beginPath();g.rect(...crop);g.clip();g.setTransform(...matrix);
   }
   const x=v?(w-this.bw)*.5:pos,y=v?pos:(h-this.bh)*.5;
   if(lights&&c.unlit){
      const ox=mod(fixed&&!v?origin:x,p)-p,oy=mod(fixed&&v?origin:y,p)-p;
      g.save();g.translate(ox,oy);g.scale(p/12,p/12);g.fillStyle=this.boardPattern(g);
      g.fillRect(0,0,(w+p)*12/p,(h+p)*12/p);g.restore();
   }
   if(!c.text){if(crop)g.restore();return}
   let ink=g;
   if(dynamic){
      if(!this.tint)this.tint=surface(this.canvas.width,this.canvas.height);
      ink=this.tint.getContext('2d');ink.setTransform(...matrix);ink.clearRect(-1,-1,w+2,h+2);
   }else ink.globalAlpha=tintAlpha;
   const count=still||b?0:1;
   for(let j=-count;j<=count;j++){
      const off=j*this.stride,loc=pos+off;
      if(loc>this.span||loc+this.ext<0)continue;
      const first=Math.max(0,Math.floor(-loc/this.chunk)),last=Math.min(Math.ceil(this.ext/this.chunk),Math.ceil((this.span-loc)/this.chunk));
      for(let i=first;i<last;i++){
        const f=this.tile(i);if(!f)continue;
        ink.drawImage(f.t,x+f.x+(v?0:off),y+f.y+(v?off:0),f.w,f.h);
      }
   }
   if(dynamic){
     ink.globalCompositeOperation='source-in';
     ink.fillStyle=c.paint==='cycle'?'hsl('+this.t*60+',100%,60%)':rainbow(ink,w,this.t*.25);
     ink.fillRect(0,0,w,h);ink.globalCompositeOperation='source-over';
     g.resetTransform();g.globalAlpha=tintAlpha;g.drawImage(this.tint,0,0);
   }
   if(crop)g.restore();else g.globalAlpha=1;
 }
}
window.BannerEngine=BannerEngine;
})();
