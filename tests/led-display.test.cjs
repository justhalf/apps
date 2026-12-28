// Run with node --test tests/led-display.test.cjs. No browser or packages required.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const window={devicePixelRatio:2.625};
runInNewContext(readFileSync(require.resolve('../led/display.js'),'utf8'),
  {window,document:{addEventListener(){}},performance:{now:()=>1000},requestAnimationFrame:()=>1});
const {BannerEngine}=window;

// The camera is at the top when upright. Expected edges are in banner coordinates.
// Check opposite edges consecutively so the canvas also sees flips with no resize.
const rows=[
  // angle, screen edge, Auto, Landscape, Portrait
  [  0,'top',    [0,'top'],    [1,'left'], [0,'top']],
  [180,'bottom', [0,'bottom'], [1,'right'],[0,'bottom']],
  [ 90,'left',   [0,'left'],   [0,'left'], [-1,'top']],
  [270,'right',  [0,'right'],  [0,'right'],[-1,'bottom']]
];
const edges=['top','right','bottom','left'];
for(const [index,mode] of ['auto','landscape','portrait'].entries()){
  const canvas={getContext(){},clientWidth:384,clientHeight:824};
  const engine=new BannerEngine(canvas);
  for(const [angle,edge,...expected] of rows)test(mode+' at '+angle+'°',()=>{
    const [w,h]=angle%180?[824,384]:[384,824];
    const [turn,side]=expected[index];
    canvas.clientWidth=turn?h:w;
    canvas.clientHeight=turn?w:h;
    // Reported, missing, manual, and overlapping clearances. Never add them together.
    for(const [reported,manual,depth] of [[31.2,0,32],[0,0,0],[0,32,32],[38,32,38],[12,32,32]]){
      const screen=edges.map(e=>e===edge?reported:0);
      const correction={edge:manual?'top':'auto',depth:manual};
      const layout=BannerEngine.layout(w,h,mode,screen,angle,correction);
      assert.equal(layout.turn,turn);
      for(const e of edges)assert.equal(layout.insets[e],e===side?depth:0,e);
      engine.setInsets(layout.insets);
      assert.equal(engine.w,canvas.clientWidth-layout.insets.left-layout.insets.right);
      assert.equal(engine.h,canvas.clientHeight-layout.insets.top-layout.insets.bottom);
      assert.equal(engine.width,canvas.clientWidth);
      assert.equal(engine.height,canvas.clientHeight);
      if(!depth){assert.equal(engine.crop,null);continue}
      const [x,y,width,height]=engine.crop;
      const margins=[y,canvas.width-x-width,canvas.height-y-height,x];
      assert.deepEqual(margins,edges.map(e=>e===side?Math.ceil(depth*window.devicePixelRatio):0));
    }
  });
}

// Trace the visible canvas independently of font rasterisation and the tile cache.
function trace(config){
  const grid=[],text=[];
  const ctx={
    measureText:()=>({width:70}),setTransform(){},fillRect(){},save(){},scale(){},restore(){},
    translate:(x,y)=>grid.push([x,y]),drawImage:(_,x,y)=>text.push([x,y])
  };
  const engine=new BannerEngine({clientWidth:319,clientHeight:173,getContext:()=>ctx});
  engine.boardPattern=()=>null;
  engine.tile=()=>({x:0,y:0,w:engine.bw,h:engine.bh});
  engine.set({text:'A',size:60,...config});
  return {engine,grid,text};
}

for(const style of ['dots','pixel'])test(style+' with a fixed grid moves by whole cells',()=>{
  for(const [dir,dx,dy] of [['left',-1,0],['right',1,0],['up',0,-1],['down',0,1],['bounce',1,0],['still',1,0]]){
    const {engine,grid,text}=trace({style,dir,fixedGrid:true});
    const p=engine.pitch,sign=dx||dy;
    assert.equal(grid.length,1);
    engine.offset(sign*.3*p);
    assert.deepEqual(text.at(-1),text[0],dir);
    engine.offset(sign*.4*p);
    const [x,y]=text[0];
    assert.deepEqual(text.at(-1),[x+dx*p,y+dy*p],dir);
    assert.deepEqual(grid.at(-1),grid[0],dir);
  }
});

test('smooth scrolling remains the default and other styles ignore fixed grid',()=>{
  for(const style of ['dots','pixel','retro','solid','neon']){
    const lights=style==='dots'||style==='pixel';
    const {engine,grid,text}=trace(lights?{style}:{style,fixedGrid:true});
    engine.tick(1010);
    const dx=text[0][0]-text[1][0];
    assert.ok(dx>0&&Math.abs(dx-engine.distance)<1e-6,style);
    if(lights)assert.notDeepEqual(grid[1],grid[0]);
  }
});

test('fixed grid skips identical frames without freezing motion or effects',()=>{
  const {engine,grid,text}=trace({fixedGrid:true,unlit:false});
  engine.tick(1010);
  assert.ok(engine.distance>0);
  assert.equal(text.length,1);
  engine.tick(1070);
  assert.equal(text.length,2);
  assert.deepEqual(grid,[]);
  engine.set({...engine.cfg,effect:'pulse'});
  assert.equal(text.length,3);
  engine.tick(1071);
  assert.equal(text.length,4);
  assert.deepEqual(text[3],text[2]);
});
