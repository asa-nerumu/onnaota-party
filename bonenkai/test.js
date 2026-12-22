const {chromium}=require('playwright-core')
const test=require('node:test'),assert=require('node:assert/strict')
const base='http://localhost:'+(process.env.PORT||8768)
test('20 seats, capacity, game and vacancy',async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER||'msedge',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
 const sockets=[]
 try{
  const a=await browser.newPage({viewport:{width:1440,height:1000}})
  a.setDefaultTimeout(8000)
  await a.goto(base)
  await a.click('#join')
  await a.waitForSelector('.seat')
  const url=base.replace('http:','ws:')+'/'+a.url().split('#')[1]
  function join(){
   const s=new WebSocket(url)
   s.onopen=()=>s.send(JSON.stringify({type:'join'}))
   sockets.push(s)
   let answered=false
   s.onmessage=e=>{
    const d=JSON.parse(e.data)
    if(d.type==='game'&&!answered){answered=true;s.send(JSON.stringify({type:'play',choice:0}))}
   }
   return s
  }
  for(let i=1;i<20;i++)join()
  await a.waitForFunction(()=>users.length===20)
  assert.equal(await a.evaluate(()=>new Set(users.map(u=>u.name)).size),20)
  assert.equal(await a.locator('#count').textContent(),'20 / 20人')
  await a.waitForFunction(()=>voiceRoom?.state==='connected')
  await a.locator('.scene').screenshot({path:'twenty.png'})
  await a.setViewportSize({width:360,height:800})
  await a.screenshot({path:'twenty-mobile.png',fullPage:true})
  const extra=await browser.newPage()
  await extra.goto(a.url())
  await extra.click('#join')
  await extra.getByText('満席です').waitFor({timeout:6000})
  await a.click('#games');await a.getByText('みんなで始める').click()
  await a.locator('#content button').first().click()
  await a.getByText(/全員一致/).waitFor()
  assert.equal(await a.evaluate(()=>game.results.length),20)
  sockets[0].close()
  await a.waitForFunction(()=>users.length===19)
  await extra.getByText('再試行').click()
  await extra.waitForSelector('.seat:nth-child(20)',{timeout:6000})
  await a.waitForFunction(()=>users.length===20)
  assert.equal(await a.evaluate(()=>new Set(users.map(u=>u.name)).size),20)
  await extra.click('#mic')
  await extra.waitForFunction(()=>voiceRoom.localParticipant.isMicrophoneEnabled)
  await a.waitForFunction(()=>document.querySelectorAll('audio.remote').length===1)
  await a.waitForFunction(async()=>[...(await [...voiceRoom.remoteParticipants.values()][0].getTrackPublication('microphone').track.getRTCStatsReport()).values()].some(s=>s.type==='inbound-rtp'&&s.totalAudioEnergy>0))
 }finally{sockets.forEach(s=>s.close());await browser.close()}
})
test('anonymous party',async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER||'msedge',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
 try{
 const errors=[]
 async function enter(url,animal){
  const p=await browser.newPage({viewport:{width:1440,height:900}})
  p.on('pageerror',e=>{console.log(e);errors.push(String(e))});p.on('console',m=>{if(m.type()==='error')console.log(m.text().split('?')[0])})
  p.setDefaultTimeout(8000)
  await p.goto(url)
  assert.equal(await p.evaluate(()=>ws===undefined),true)
  await p.getByRole('button',{name:animal,exact:true}).click()
  await p.fill('#nickname','あおい')
  if(animal==='きつね')await p.screenshot({path:'entry.png'})
  await p.press('#nickname','Enter')
  await p.waitForSelector('.seat')
  return p
 }
 const a=await enter(base,'きつね')
 await a.screenshot({path:'desktop.png'})
 assert.equal(await a.locator('nav > button .pixel').count(),5)
 await a.click('#order')
 assert.equal(await a.locator('.options .pixel').count(),6)
 await a.locator('dialog').screenshot({path:'drinks.png'})
 await a.click('#close')
 await a.click('#react')
 await a.locator('#reactions').screenshot({path:'reactions.png'})
 await a.getByRole('button',{name:'拍手'}).click()
 await a.waitForSelector('.float [data-sprite="clap"]')
 await a.keyboard.press('Escape')
 assert.ok(await a.locator('#reactions').isHidden())
 const b=await enter(a.url(),'うさぎ')
 await b.setViewportSize({width:390,height:844})
 await b.screenshot({path:'mobile.png'})
 await a.waitForSelector('.seat:nth-child(2)')
 for(const p of [a,b])assert.deepEqual(await p.evaluate(()=>users.map(u=>[u.name,u.avatar])),[['あおい',5],['あおい・2',3]])
 await b.click('#react')
 await b.getByRole('button',{name:'拍手'}).click({clickCount:6,delay:35})
 await b.getByRole('button',{name:'ハート'}).click()
 for(const page of [a,b]){
  await page.waitForSelector('.float [data-sprite="heart"]')
  assert.ok(await page.locator('.float [data-sprite="clap"]').count()>=6)
 }
 await b.screenshot({path:'rapid.png'})
 await b.click('#react')
 assert.ok(await b.locator('#reactions').isHidden())
 await a.fill('input','こんばんは');await a.press('input','Enter')
 await b.getByText('こんばんは').waitFor()
 await a.fill('input','🍻🎉🦀');await a.press('input','Enter')
 await b.waitForSelector('.entry canvas.pixel')
 assert.equal(await b.locator('.entry:last-child .pixel').count(),3)
 await b.click('#cheers');await a.waitForSelector('.float')
 await a.click('#sip');await a.waitForFunction(()=>document.querySelectorAll('.full').length===3)
 await a.click('#mic');await b.click('#mic')
 for(const p of [a,b]){
  await p.waitForFunction(()=>document.querySelectorAll('audio.remote').length===1)
  await p.waitForFunction(async()=>[...(await [...voiceRoom.remoteParticipants.values()][0].getTrackPublication('microphone').track.getRTCStatsReport()).values()].some(s=>s.type==='inbound-rtp'&&s.bytesReceived>0&&s.totalAudioEnergy>0))
 }
 console.log('two-way audio OK')
 await a.click('#mic')
 await a.click('#games');await a.getByText('みんなで始める').click()
 await b.locator('#content button').first().click()
 await b.getByText(/受付完了/).waitFor()
 assert.equal(await a.evaluate(()=>game.results),null)
 await a.locator('#content button').first().click()
 await a.getByText(/全員一致/).waitFor()
 await b.getByText('次のお題へ').click()
 await a.getByText(/残り/).waitFor()
 await a.locator('#content button').nth(1).click()
 await b.locator('#content button').first().click()
 await a.getByText(/答えが分かれました/).waitFor()
 await b.close();await a.waitForFunction(()=>users.length===1)
 await a.evaluate(()=>{
  dialog.close()
  users=['しば','ミケ','くま','うさぎ','パンダ','きつね','くろねこ','たぬき'].map((name,i)=>({id:i?String(i):id,name,avatar:i,level:4,drink:i%6,mic:true}))
  render()
 })
 await a.locator('.scene').screenshot({path:'full-room.png'})
 await a.setViewportSize({width:360,height:780})
 await a.locator('.scene').screenshot({path:'full-mobile.png'})
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})




