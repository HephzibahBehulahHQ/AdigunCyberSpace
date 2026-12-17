const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PRODUCT_TEST_CHROMIUM||'/usr/bin/chromium',headless:true});
 try{
  const page=await browser.newPage({acceptDownloads:true}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  // Account behavior is outside this UI test; never contact a real account.
  await page.route('https://fqcbfnktdvqojyezxeis.supabase.co/functions/v1/adiguncyberspace-accounts',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({step:'signed-in',remainingMs:3600000,ticketUpdates:{}})}));
  const base=process.env.CYBERSPACE_TEST_URL||'http://127.0.0.1:33461/';
  for(const width of[1440,320]){
   await page.setViewportSize({width,height:900});await page.goto(base+'#studio/tools/subnet');
   const selector=page.locator('#retained-analysis > select'),input=page.locator('#analysis-input'),actions=page.locator('#retained-analysis > .filters button'),output=page.locator('#analysis-result');
   await selector.locator('option[value=subnet]').waitFor({state:'attached'});
   for(const locale of['en','de','yo','pcm']){
    await page.locator('#language').selectOption(locale);
    assert.equal(await selector.locator('option[value=subnet]').count(),1);
    const hint=page.locator('#retained-analysis > p');
    assert.ok((await hint.innerText()).includes('/0–32'));assert.ok(!(await hint.innerText()).includes('|'));
    for(const[cidr,first,last,count,bits]of[['192.0.2.44/24','192.0.2.1','192.0.2.254',254,8],['192.0.2.45/31','192.0.2.44','192.0.2.45',2,1],['255.255.255.255/32','255.255.255.255','255.255.255.255',1,0]]){
     await input.fill(cidr);assert.equal(await output.innerText(),'');assert.equal(await actions.last().isDisabled(),true);
     await actions.first().press('Enter');await page.waitForFunction(()=>!document.querySelector('#retained-analysis > .filters button:last-child').disabled);
     const r=JSON.parse(await output.innerText());assert.equal(r.firstUsable,first);assert.equal(r.lastUsable,last);assert.equal(r.usable,count);assert.equal(r.hostBits,bits);
    }
    const waiting=page.waitForEvent('download');await actions.last().click();const download=await waiting,report=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
    assert.equal(report.tool,'subnet');assert.equal(report.result.lastUsable,'255.255.255.255');
    await input.fill('192.0.2.1/33');await actions.first().click();await page.waitForFunction(()=>document.querySelector('#analysis-result').textContent.length>0);assert.equal(await actions.last().isDisabled(),true);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1));
    await page.locator('#theme').click();
   }
   await page.locator('#language').selectOption('en');
   for(const term of['IPv4 range','network range','subnet host count','host bits','subnet bits']){
    await page.locator('#global-search').fill(term);const target=page.locator('#search-results [data-search-id=subnet]');assert.equal(await target.count(),1);
    const bounds=await page.locator('#search-results').boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width,'Search popup must remain inside the viewport');
    await target.click();assert.equal(await selector.inputValue(),'subnet');
   }
  }
  assert.deepEqual(errors,[]);
  console.log('PASS one native IPv4 tool: five source-name search routes, host/prefix counts, usable ranges, /31-/32, real JSON export, invalidation, four locales/themes and fixed desktop/mobile. Account mocked for UI only.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
