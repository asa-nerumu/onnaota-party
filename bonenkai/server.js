const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto')
const {WebSocketServer}=require('ws')
const {AccessToken,TrackSource,RoomServiceClient}=require('livekit-server-sdk')
const {LIVEKIT_URL:url,LIVEKIT_API_KEY:apiKey,LIVEKIT_API_SECRET:secret}=process.env
const voiceEnabled=!!(url&&apiKey&&secret)
if(process.env.RENDER && (!voiceEnabled||!url.startsWith('wss://')))throw Error('Configure LiveKit Cloud credentials and WSS URL')
const service=voiceEnabled?new RoomServiceClient(url.replace(/^ws/,'http'),apiKey,secret):null
async function issueVoice(ws,room){
 if(!voiceEnabled)return send(ws,{type:'voice',disabled:true})
 const token=new AccessToken(apiKey,secret,{identity:ws.user.id,ttl:'5m'})
 token.addGrant({room:room.voiceId,roomJoin:true,canSubscribe:true,canPublish:true,
  canPublishSources:[TrackSource.MICROPHONE],canPublishData:false})
 send(ws,{type:'voice',url,token:await token.toJwt()})
}
const rooms=new Map()
const questions=[
 ['冬のごちそうといえば？','おでん','すき焼き','カニ','お寿司'],
 ['忘年会のシメは？','ラーメン','お茶漬け','アイス','おにぎり'],
 ['こたつのお供といえば？','みかん','ねこ','テレビ','お昼寝'],
 ['年越しの瞬間、何をする？','ジャンプ','乾杯','初詣','もう寝てる'],
 ['居酒屋の定番といえば？','唐揚げ','枝豆','ポテト','焼き鳥'],
 ['お正月に遊ぶなら？','福笑い','かるた','すごろく','テレビゲーム'],
 ['冬に行きたい場所は？','温泉','雪山','南の島','実家'],
 ['おもちの食べ方といえば？','きなこ','磯辺焼き','お雑煮','おしるこ'],
 ['大掃除、最後まで残るのは？','窓','キッチン','お風呂','全部'],
 ['来年、みんなでやるなら？','旅行','バーベキュー','カラオケ','また忘年会']
]
const server=http.createServer((req,res)=>{
 const path=req.url.split('?')[0]
 const file=path==='/'?'index.html':path.slice(1)
 if(path==='/healthz')return res.writeHead(200).end('ok')
 const asset=['bar.png','guests.png','sipping.png','items.png'].includes(file)
 if(!asset&&!['index.html','style.css','app.js','livekit.js'].includes(file)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',asset?'image/png':({'html':'text/html','js':'text/javascript','css':'text/css'})[file.split('.')[1]]+'; charset=utf-8')
 res.setHeader('Cache-Control',asset?'public, max-age=86400':'no-cache')
 res.setHeader('Referrer-Policy','no-referrer')
 const source=file==='livekit.js'?require.resolve('livekit-client'):__dirname+(asset?'/assets/':'/public/')+file
 fs.createReadStream(source).on('error',()=>res.destroy()).pipe(res)
})
const wss=new WebSocketServer({server,maxPayload:16384})
const names=['しば','ミケ','くま','うさぎ','パンダ','きつね','くろねこ','たぬき',
 'ポチ','たま','ハニー','もち','ささ','こん','ルナ','ぽん','まる','こむぎ','モカ','ゆき']
function send(ws,data){if(ws?.readyState===1)ws.send(JSON.stringify(data))}
wss.on('connection',(ws,req)=>{
 const key=req.url.slice(1)
 if(!/^[a-f0-9]{24}$/.test(key)|| (req.headers.origin && !['https://','http://'].some(p=>req.headers.origin===p+req.headers.host)))return ws.close(1008)
 ws.alive=true;ws.on('pong',()=>ws.alive=true)
 const timeout=setTimeout(()=>ws.close(1008),10000)
 ws.once('close',()=>clearTimeout(timeout))
 ws.once('message',raw=>{
  clearTimeout(timeout)
  let profile
  try{profile=JSON.parse(raw)}catch{return ws.close(1008)}
  if(profile?.type!=='join')return ws.close(1008)
  joinRoom(ws,key,profile)
 })
})
function joinRoom(ws,key,profile){
 if(!rooms.has(key))rooms.set(key,{members:new Map(),history:[],game:null,voiceId:crypto.randomUUID()})
 const room=rooms.get(key),m=room.members
 if(m.size>=names.length)return ws.close(4000)
 const taken=new Set([...m.values()].map(w=>w.user.name))
 const id=crypto.randomUUID(),slot=names.findIndex(name=>!taken.has(name))
 const avatar=Number.isInteger(profile.avatar)&&profile.avatar>=0&&profile.avatar<8?profile.avatar:slot%8
 const requested=typeof profile.name==='string'?Array.from(profile.name.normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu,'').trim()).slice(0,8).join(''):''
 const base=requested||names.filter((name,i)=>i%8===avatar&&!taken.has(name))[0]||names[slot]
 let name=base
 for(let n=2;taken.has(name)||['店長ねこ','あなた'].includes(name);n++)name=base+'・'+n
 const user=ws.user={id,avatar,name,drink:0,level:4,mic:false}
 function broadcast(data){for(const w of m.values())send(w,data)}
 function state(){broadcast({type:'state',users:[...m.values()].map(w=>w.user)})}
 function log(message,from){
  const item={type:'log',message,from:from&&{...from},time:Date.now()}
  room.history.push(item);if(room.history.length>60)room.history.shift()
  broadcast(item)
 }
 function gameState(){
  const g=room.game
  return {type:'game',question:g.question,remaining:Math.max(0,g.end-Date.now()),players:[...g.answers.keys()],results:g.done?[...g.answers]:null}
 }
 function finish(g){
  clearTimeout(g.timer)
  g.done=true
  broadcast(gameState())
  const n=g.answers.size
  const matched=n>1&&new Set([...g.answers.values()].map(a=>a.value)).size===1
  log(matched?'🎉 以心伝心！ '+n+'人の答えが一致！':'以心伝心ゲーム終了（'+n+'人参加）')
 }
 m.set(id,ws)
 send(ws,{type:'init',id,capacity:names.length,history:room.history})
 function voice(){issueVoice(ws,room).catch(()=>send(ws,{type:'voice',error:true}))}
 voice()
 state(); log(user.name+' が入店しました')
 if(room.game&&!room.game.done)send(ws,gameState())
 const bucket={tokens:40,max:40,ms:120,last:Date.now()}
 let nextVoice=0
 ws.on('message',raw=>{
  let d;try{d=JSON.parse(raw)}catch{return}
  if(!d||!m.has(id))return
  const now=Date.now()
  bucket.tokens=Math.min(bucket.max,bucket.tokens+(now-bucket.last)/bucket.ms)
  bucket.last=now
  if(bucket.tokens<1)return
  bucket.tokens--
  switch(d.type){
   case 'chat':if(typeof d.text==='string'&&d.text.trim())log(d.text.trim().slice(0,160),user);break
   case 'mic':user.mic=d.on===true;state();break
   case 'voice':if(now>=nextVoice){nextVoice=now+2000;voice()}break
   case 'order':
    if(Number.isInteger(d.index)&&d.index>=0&&d.index<6){user.drink=d.index;user.level=4;state();broadcast({type:'action',id,emoji:'✨'})}break
   case 'sip':if(user.level){user.level--;state();broadcast({type:'action',id,action:'sip',emoji:'😋'})}break
   case 'cheers':log(user.name+' が乾杯しました！🍻');broadcast({type:'action',id,emoji:'🍻'});break
   case 'react':if(['😂','👏','❤️','🔥','🎉','👍'].includes(d.emoji))broadcast({type:'action',id,emoji:d.emoji});break
   case 'start':{
    if(room.game&&!room.game.done){send(ws,gameState());break}
    if(!room.deck?.length){
     room.deck=questions.slice()
     for(let i=room.deck.length-1;i>0;i--){
      const j=crypto.randomInt(i+1)
      ;[room.deck[i],room.deck[j]]=[room.deck[j],room.deck[i]]
     }
     if(room.deck.at(-1)===room.game?.question)room.deck.reverse()
    }
    const g=room.game={question:room.deck.pop(),end:Date.now()+20000,answers:new Map()}
    broadcast(gameState())
    g.timer=setTimeout(()=>finish(g),20000);break
   }
   case 'play':{
    const g=room.game
    if(!g||g.done||g.end<=Date.now()||g.answers.has(id)||![0,1,2,3].includes(d.choice))break
    g.answers.set(id,{name:user.name,value:d.choice})
    if([...m.keys()].every(k=>g.answers.has(k)))finish(g)
    else broadcast(gameState())
    break
   }
  }
 })
 ws.on('close',()=>{
  m.delete(id)
  if(service)service.removeParticipant(room.voiceId,id).catch(()=>{})
  if(!m.size){clearTimeout(room.game?.timer);rooms.delete(key)}
  else{state();log(user.name+' が退店しました')}
 })
}
setInterval(()=>{for(const w of wss.clients){if(w.alive===false)w.terminate();else{w.alive=false;w.ping()}}},20000).unref()
server.listen(process.env.PORT||8768,()=>console.log('Listening on '+server.address().port))

