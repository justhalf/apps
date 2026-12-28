// Run with node --test tests/led-selection.test.cjs and Playwright.
// Use Playwright's Chromium or set CHROME_PATH to a local Chrome executable.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {join}=require('node:path');
let chromium;
try{({chromium}=require('playwright'))}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e}

test('LED colour ranges and native text selection',{skip:!chromium&&'Playwright is optional'},async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
  t.after(()=>browser.close());
  const page=await browser.newPage({serviceWorkers:'block'});
  page.setDefaultTimeout(5000);
  await page.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname;
    if(!path.startsWith('/led/'))return route.abort();
    return route.fulfill({path:join(__dirname,'..',path==='/led/'?'/led/index.html':path)});
  });
  const grid=page.locator('#partGrid button'),field=page.locator('#partText');
  const button=name=>page.getByRole('button',{name,exact:true});
  const caret=()=>field.evaluate(async el=>{
    // Let selection events and preview updates run before checking the native caret.
    await new Promise(requestAnimationFrame);
    return [el.selectionStart,el.selectionEnd];
  });
  const ranges=()=>page.evaluate(()=>{
    const {parts}=JSON.parse(localStorage.getItem('led-banner:v1:/led/')).draft;
    return parts.map(p=>[p.start,p.end]).sort((a,b)=>a[0]-b[0]);
  });
  async function openPicker(text){
    if(text)await page.fill('#msg',text);
    for(const key of ['advanced','effects','parts'])await page.click('[data-act=open][data-arg='+key+']');
    await grid.first().waitFor();
    assert.ok(await button('Apply colour').isDisabled());
  }

  await page.goto('http://led.test/led/');
  // The initial example may be preselected once. Further clicks must place the caret.
  const message=page.locator('#msg');
  await message.click();
  const start=await message.evaluate(el=>el.selectionStart);
  assert.ok(start>0);
  await message.press('ArrowLeft');
  assert.equal(await message.evaluate(el=>el.selectionStart),start-1);

  await openPicker('♥ Namehere ♥');
  await grid.first().click();
  await button('Add range').click();
  await grid.last().click();
  assert.deepEqual(await ranges(),[]); // Preview must leave the saved draft alone.
  await button('Apply colour').click();
  await page.reload();
  await openPicker();
  assert.deepEqual(await ranges(),[[0,1],[11,12]]);

  // Reverse endpoints still select Namehere. Both modes must agree on the boundaries.
  await grid.nth(8).click();
  await grid.nth(1).click();
  await button('Highlight').click();
  assert.deepEqual(await caret(),[2,10]);
  const {width}=await field.boundingBox();
  await field.click({position:{x:width-24,y:20}});
  assert.deepEqual(await caret(),[12,12]);
  await field.press('ArrowLeft');
  assert.deepEqual(await caret(),[11,11]);
  await field.press('ArrowRight');
  assert.deepEqual(await caret(),[12,12]);
  await field.press('Control+Home');
  assert.deepEqual(await caret(),[0,0]);
  await field.press('Control+End');
  assert.deepEqual(await caret(),[12,12]);
  await field.press('ArrowLeft');
  await field.press('ArrowLeft');
  await field.press('Shift+ArrowLeft');
  assert.deepEqual(await caret(),[9,10]);
  await button('Pick range').click();
  await button('Highlight').click();
  assert.deepEqual(await caret(),[9,10]);
  await button('Apply colour').click();
  assert.deepEqual(await ranges(),[[0,1],[9,10],[11,12]]);
  await button('Undo').click();
  assert.deepEqual(await ranges(),[[0,1],[11,12]]);

  await button('Pick range').click();
  await grid.nth(8).dragTo(grid.nth(1));
  await button('Highlight').click();
  assert.deepEqual(await caret(),[2,10]);
  await field.press('Control+Shift+End');
  assert.deepEqual(await caret(),[2,12]);
  await page.keyboard.press('Escape');
  assert.deepEqual(await ranges(),[[0,1],[11,12]]);

  // One button per visible grapheme. Storage uses UTF-16 offsets into the original text.
  await page.reload();
  const emoji='👩🏽‍💻';
  await openPicker('e\u0301 '+emoji+'!');
  assert.equal(await grid.count(),3);
  await grid.nth(1).click();
  await button('Apply colour').click();
  assert.deepEqual(await ranges(),[[3,3+emoji.length]]);
});
