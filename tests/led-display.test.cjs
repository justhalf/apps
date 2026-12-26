// Run with node --test tests/led-display.test.cjs. No browser or packages required.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const window={devicePixelRatio:2.625};
runInNewContext(readFileSync(require.resolve('../led/display.js'),'utf8'),
  {window,document:{addEventListener(){}}});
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
