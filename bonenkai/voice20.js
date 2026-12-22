const {chromium}=require('playwright-core')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length
const pct=(a,q)=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*q)]
const round=n=>Math.round(n*1000)/1000
const samples=[],stats=[],errors=[]
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'party-voice-'))
const file=path.join(dir,'source.wav')
// Continuous voiced test signal with changing pitch and harmonics, 48 kHz mono.
const wav=Buffer.alloc(44+48000*2*4)
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
wav.writeUInt32LE(48000,24);wav.writeUInt32LE(96000,28);wav.writeUInt16LE(2,32)
wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40)
for(let j=0;j<192000;j++){
 const t=j/48000,phase=2*Math.PI*185*t+15*Math.sin(2*Math.PI*2*t)
 wav.writeInt16LE(Math.round((6000+2400*Math.sin(2*Math.PI*4*t))*(Math.sin(phase)+.5*Math.sin(2*phase)+.25*Math.sin(3*phase))),44+j*2)
}
fs.writeFileSync(file,wav)
function times(){
 const a=os.cpus().map(c=>c.times)
 return [a.reduce((s,t)=>s+t.idle,0),a.reduce((s,t)=>s+Object.values(t).reduce((x,y)=>x+y),0)]
}
let last=times()
const monitor=setInterval(()=>{
 const next=times()
 stats.push({t:Date.now(),cpu:round(100*(1-(next[0]-last[0])/(next[1]-last[1]))),freeMB:Math.round(os.freemem()/1048576)})
 last=next
},1000)
async function capture(pages){
 const rows=await Promise.all(pages.map(p=>p.evaluate(async()=>{
  const streams=await Promise.all([...voiceRoom.remoteParticipants.values()].map(async participant=>{
   const publication=participant.getTrackPublication('microphone')
   const report=await publication?.track?.getRTCStatsReport()
   const r=report?[...report.values()].find(s=>s.type==='inbound-rtp'&&s.kind==='audio')||{}:{}
   const audio=document.querySelector('audio[data-participant="'+participant.identity+'"]')
   return {key:participant.identity,state:voiceRoom.state,playing:!!audio&&!audio.paused,time:audio?.currentTime||0,
    energy:r.totalAudioEnergy||0,n:r.packetsReceived||0,lost:r.packetsLost||0,
    jitter:r.jitter||0,samples:r.totalSamplesReceived||0,concealed:r.concealedSamples||0,
    events:r.concealmentEvents||0}
  }))
  const local=voiceRoom.localParticipant
  const sent=await local.getTrackPublication('microphone')?.track?.getRTCStatsReport()
  const bytes=sent?[...sent.values()].find(s=>s.type==='outbound-rtp')?.bytesSent||0:0
  return {id,mic:local.isMicrophoneEnabled,count:users.length,streams,bytes}
 })))
 const all=rows.flatMap(p=>p.streams)
 const sample={t:Date.now(),rows}
 samples.push(sample)
 console.log('mic',rows.filter(p=>p.mic).length,'links',all.length,'connected',all.filter(s=>s.state==='connected').length,'playing',all.filter(s=>s.playing).length,'energy',all.filter(s=>s.energy>0).length,'freeMB',stats.at(-1)?.freeMB)
 return sample
}
async function run(){
 const launch=()=>chromium.launch({channel:'msedge',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture='+file,'--disable-background-timer-throttling','--disable-renderer-backgrounding','--mute-audio']})
 const browser=await launch(),second=await launch()
 try{
 const contexts=await Promise.all([browser,second].map(b=>b.newContext({viewport:{width:390,height:800}})))
 const pages=[]
 let url='http://localhost:8768/'
 async function add(){
  const p=await contexts[pages.length%2].newPage()
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('crash',()=>errors.push('crash'))
  await p.goto(url,{timeout:60000})
  await p.click('#join')
  await p.waitForSelector('.seat');await p.waitForFunction(()=>voiceRoom?.state==='connected')
  pages.push(p)
 }
 await add();url=pages[0].url()
 while(pages.length<20){
  await add()
  console.log('joined',pages.length)
 }
 await Promise.all(pages.map(p=>p.waitForFunction(()=>users.length===20)))
 const start=Date.now()
 for(const p of pages){
  await p.click('#mic',{timeout:60000})
  await sleep(550)
  console.log('mic request',pages.indexOf(p)+1,await p.evaluate(()=>[voiceRoom.localParticipant.isMicrophoneEnabled,document.querySelector('#notice').textContent]))
 }
 let first
 for(let i=0;i<10;i++){
  await sleep(3000)
  first=await capture(pages)
  if(first.rows.every(p=>p.streams.length===19&&p.streams.every(s=>s.energy>0&&s.playing)))break
 }
 console.log('measuring')
 for(let i=0;i<6;i++){await sleep(5000);await capture(pages)}
 const series=samples.slice(-7)
 const end=series.at(-1),seconds=(end.t-first.t)/1000
 const delta=[]
 for(const row of first.rows)for(const stream of row.streams){
  const history=series.map(s=>s.rows.find(p=>p.id===row.id)?.streams.find(v=>v.key===stream.key)||{})
  const diff=k=>(history.at(-1)[k]||0)-stream[k]
  delta.push({ok:history.every((s,i)=>s.state==='connected'&&s.playing&&(!i||(s.energy>history[i-1].energy&&s.time>history[i-1].time))),n:diff('n'),lost:diff('lost'),samples:diff('samples'),concealed:diff('concealed'),events:diff('events')})
 }
 const sum=k=>delta.reduce((a,v)=>a+v[k],0)
 const perf=stats.filter(s=>s.t>first.t)
 const result={browser:browser.version(),cores:os.cpus().length,setupSec:(first.t-start)/1000,seconds,
  minMics:Math.min(...series.map(s=>s.rows.filter(p=>p.mic).length)),links:delta.length,continuous:delta.filter(v=>v.ok).length,
  packets:sum('n'),lost:sum('lost'),lossPct:round(100*sum('lost')/(sum('n')+sum('lost'))),
  concealPct:round(100*sum('concealed')/sum('samples')),concealEvents:sum('events'),
  jitterP95ms:round(1000*pct(series.flatMap(s=>s.rows.flatMap(p=>p.streams.map(v=>v.jitter))),.95)),
  avgSendKbpsPerUser:round((end.rows.reduce((s,r)=>s+r.bytes,0)-first.rows.reduce((s,r)=>s+r.bytes,0))*8/seconds/20000),cpuSystemPct:round(avg(perf.map(v=>v.cpu))),minFreeMB:Math.min(...perf.map(v=>v.freeMB)),errors:errors.length}
 console.log(result)
 fs.writeFileSync('livekit-results.json',JSON.stringify({result,errors,stats,samples}))
 if(result.continuous!==380||result.minMics!==20||errors.length)process.exitCode=1
 }finally{await Promise.all([browser.close(),second.close()])}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{clearInterval(monitor);fs.unlinkSync(file);fs.rmdirSync(dir)})

