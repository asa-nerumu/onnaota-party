const $=s=>document.querySelector(s)
const barURL='/bar.png',itemsURL='/items.png',guestsURL='/guests.png'
// 16px sprites. Keep the same ink, warm highlights and shadows as the bar.
const palette={x:'#301c2a',w:'#fff9e4',a:'#ffc443',o:'#ed7926',r:'#ed4435',d:'#ac2335',p:'#ff9485',b:'#77bce8',n:'#49649b',g:'#78be58',h:'#357653',s:'#a2a6bf',v:'#8862bb',l:'#d0baff',c:'currentColor'}
const sprites={
 lantern:'.....xxxxxx/....xxaaaaxx/...xdroooordx/..xdrpoaaoprdx/..xrdrrrrrrdrx/..xrooaaaaoorx/..xroaawwaoorx/..xraawwwwaarx/..xroaawwaoorx/..xrooaaaaoorx/..xrdrrrrrrdrx/..xdrpoaaoprdx/...xdroooordx/....xxaaaaxx/.....xxxxxx/.......dd',
 spark:'....x/....x.....x/...xax....x/..xawax..xax/xxawwwaxxawax/..xawax..xax/...xax....x/....x.....x/....x...x/.......xax/......xawax/.....xawwwax/......xawax/.......xax/........x',
 talk:'....xxxxxxxx/..xxwwwwwwwwxx/.xwwwwwwwwwwwwx/xwwwwwwwwwwwwwbx/xwwwxxwxxwxxwwbx/xwwwxxwxxwxxwwbx/xwwwwwwwwwwwwwbx/.xbbbbbbbbbbbbx/..xxxxxxxxxxxx/....xwx/...xxx/..xx',
 sound:'.......xx...x/......xwx....x/.....xwwx.x...x/.xxxxwwwx..x..x/.xwwwwwwx..x..x/.xwwwwwwx..x..x/.xwwwwwwx..x..x/.xxxxwwwx..x..x/.....xwwx.x...x/......xwx....x/.......xx...x',
 link:'........ccccc/.......ccccccc/......ccc...ccc/.....ccc.....cc/.....cc.....ccc/.......ccc.ccc/......ccc.ccc/..cc.ccc..cc/.cc.ccc/cc.ccc..cc/cc.....ccc/ccc...ccc/.ccccccc/..ccccc',
 exit:'.cccccccccc/.cccccccccc/.cc.....cc/.cc.......cc/.cc........cc/.cc..ccccccccc/.cc..cccccccccc/.cc..ccccccccc/.cc........cc/.cc.......cc/.cc.....cc/.cccccccccc/.cccccccccc',
 chat:'.cccccccccccccc/cccccccccccccccc/cc............cc/cc............cc/cc..cc.cc.cc..cc/cc..cc.cc.cc..cc/cc............cc/cc............cc/cccccccccccccccc/.cccccccccccccc/..cccc/..ccc/..cc',
 send:'..............cc/............cccc/.........ccccccc/......cccccccccc/...ccccccccc.cc./cccccccccc..ccc./.ccccccc...cccc./...ccc....cccc../.....c..cccccc../......ccccccc.../.......cccccc.../........cccc..../.........ccc..../..........c',
 mask:'cc............cc/cccc........cccc/cccccccccccccccc/cccccccccccccccc/cc...ccccc...ccc/ccc...ccc...cccc/cccccccccccccccc/.cccccc..cccccc/..cccc....cccc',
 close:'cc........cc/ccc......ccc/.ccc....ccc/..ccc..ccc/...cccccc/....cccc/....cccc/...cccccc/..ccc..ccc/.ccc....ccc/ccc......ccc/cc........cc',
}

const marks={'🍺':'beer','🍻':'cheers','😁':'smile','🎮':'game','🍶':'sake','🍷':'wine','🍋':'lemon','🍵':'tea','🍊':'orange','😂':'laugh','👏':'clap','❤':'heart','🔥':'fire','🎉':'party','👍':'like','✨':'spark','😋':'yum','🎙':'mic','💭':'talk','🔊':'sound'}
const descriptions={laugh:'爆笑',clap:'拍手',heart:'ハート',fire:'炎',party:'クラッカー',like:'いいね',mic:'マイクオン',cheers:'乾杯'}
$('#bar').src=barURL
const items=['mic','beer','cheers','smile','game','sake','wine','lemon','tea','orange','laugh','clap','heart','fire','party','like']
function sprite(url,width,height,rect,attrs,overlay=''){
 const [x,y,w,h]=rect
 return '<svg '+attrs+' viewBox="0 0 '+w+' '+h+'"><svg style="width:'+w+'px;height:'+h+'px;overflow:hidden"><image x="'+(-x)+'" y="'+(-y)+'" width="'+width+'" height="'+height+'" href="'+url+'"/><g transform="translate('+(-x)+' '+(-y)+')">'+overlay+'</g></svg></svg>'
}
function guest(parent,i,sip=false){
 const x=[28,454,899,1336,19,454,895,1336][i]
 parent.insertAdjacentHTML('beforeend',sprite(sip?'/sipping.png':guestsURL,1774,887,[x,i<4?0:448,434,444],'class="guest'+(sip?' raised':'')+'" aria-hidden="true"'))
}
function icon(key){
 const index=items.indexOf(key==='mute'?'mic':key==='yum'?'smile':key)
 if(index>=0){
  const x=[12,321,603,956][index%4]
  const y=[1,314,628,932][Math.floor(index/4)]
  const width=[300,280,349,296][index%4]
  const height=[309,307,300,316][Math.floor(index/4)]
  const slash=key==='mute'?'<path d="M42 49L281 273" stroke="#382337" stroke-width="48"/><path d="M42 49L281 273" stroke="#ff5a52" stroke-width="29"/>':''
  const label=descriptions[key]
  return sprite(itemsURL,1254,1254,[x,y,width,height],'class="pixel item" data-sprite="'+key+'" '+(label?'role="img" aria-label="'+label+'"':'aria-hidden="true"'),slash)
 }
 const rows=sprites[key].split('/')
 const dx=Math.floor((16-Math.max(...rows.map(r=>r.length)))/2),dy=Math.floor((16-rows.length)/2)
 const paths={}
 rows.forEach((row,y)=>[...row].forEach((pixel,x)=>{
  if(!palette[pixel])return
  paths[pixel]=(paths[pixel]||'')+'M'+(x+dx)+' '+(y+dy)+'h1v1h-1Z'
 }))
 const label=descriptions[key]
 return '<svg class="pixel" data-sprite="'+key+'" viewBox="0 0 16 16" shape-rendering="crispEdges" '+(label?'role="img" aria-label="'+label+'"':'aria-hidden="true"')+'>'+Object.entries(paths).map(([k,d])=>'<path fill="'+palette[k]+'" d="'+d+'"/>').join('')+'</svg>'
}
const graphemes=new Intl.Segmenter('ja',{granularity:'grapheme'})
const pictograph=/[\p{Extended_Pictographic}\p{Regional_Indicator}\u20e3]/u
function pixelText(node,text){
 node.replaceChildren()
 if(!pictograph.test(text)){node.textContent=text;return}
 let start=0
 for(const {segment,index} of graphemes.segment(text)){
  if(!pictograph.test(segment))continue
  node.append(text.slice(start,index))
  const key=marks[segment.replaceAll('\ufe0f','')]
  if(key)node.insertAdjacentHTML('beforeend',icon(key))
  else{
   // Render arbitrary user-entered emoji on the same low-resolution grid.
   const tile=document.createElement('canvas')
   tile.width=tile.height=16;tile.className='pixel'
   tile.setAttribute('role','img');tile.setAttribute('aria-label',segment)
   const ctx=tile.getContext('2d')
   ctx.font='13px "Segoe UI Emoji","Apple Color Emoji",sans-serif'
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(segment,8,8,16)
   node.append(tile)
  }
  start=index+segment.length
 }
 node.append(text.slice(start))
}
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))
const drinks=['🍺 生ビール','🍶 日本酒','🍷 ワイン','🍋 レモンサワー','🍵 ウーロン茶','🍊 オレンジジュース']
const dialog=$('dialog'),content=$('#content')
let ws,id,users=[],me,left=false,timer,game,until,clock,panel
let capacity=8
function notice(msg){clearTimeout(timer);$('#notice').textContent=msg;timer=setTimeout(()=>$('#notice').textContent='',3500)}
function show(title,key=''){
 toggleReactions(false)
 panel=key;pixelText($('#heading'),title);content.replaceChildren()
 if(!dialog.open)dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function el(parent,tag,text,cls){
 const e=document.createElement(tag);if(text!=null)pixelText(e,text);if(cls)e.className=cls;parent.append(e);return e
}
function button(text,fn,parent=content,cls){const e=el(parent,'button',text,cls);e.onclick=fn;return e}
function send(type,data={}){if(ws.readyState===1)ws.send(JSON.stringify({type,...data}));else notice('再接続中です')}
function log({message,from,time}){
 const logs=$('#logs')
 if(!from)el(logs,'div',message,'event')
 else{
  const row=el(logs,'div',null,'entry')
  guest(row,from.avatar)
  const body=el(row,'div')
  el(body,'strong',from.name+(from.id===id?'（あなた）':''))
  if(time)el(body,'time',new Date(time).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'}))
  el(body,'p',message)
 }
 logs.scrollTop=logs.scrollHeight
}
$('form').onsubmit=e=>{
 e.preventDefault();const input=$('input')
 if(input.value.trim()&&ws.readyState===1){send('chat',{text:input.value});input.value=''}
}
function animateSip(seat){
 const actor=seat.querySelector('.actor')
 clearTimeout(actor.sipTimer)
 actor.classList.remove('sipping')
 void actor.offsetWidth
 actor.classList.add('sipping')
 actor.sipTimer=setTimeout(()=>actor.classList.remove('sipping'),1400)
}
function updateActor(seat,u){
 let actor=seat.querySelector('.actor')
 if(!actor){
  actor=el(seat,'div',null,'actor')
  guest(actor,u.avatar)
  guest(actor,u.avatar,true)
 }
 const drink=String(u.drink)
 if(actor.dataset.drink!==drink||Number(actor.dataset.level)<u.level){
  clearTimeout(actor.sipTimer)
  actor.classList.remove('sipping')
  actor.querySelector('em')?.remove()
  const glass=el(actor,'em')
  glass.setAttribute('aria-label',drinks[u.drink].split(' ')[1])
  // Lift the cup, not the sake flask.
  glass.innerHTML=u.drink===1?sprite(itemsURL,1254,1254,[500,491,104,125],'class="pixel" aria-hidden="true"'):icon(['beer','sake','wine','lemon','tea','orange'][u.drink])
  actor.dataset.drink=drink
 }
 actor.dataset.level=u.level
}
function render(){
 me=users.find(u=>u.id===id)
 $('#count').textContent=users.length+' / '+capacity+'人'
 // Preserve each ongoing gesture when another guest drinks or mutes.
 for(const seat of [...$('#seats').children]){
  if(!users.some(u=>'u'+u.id===seat.id))seat.remove()
 }
 const layouts=[[],[50],[43,61],[41,57,73],[25,42,59,76],[22,36,50,64,78],[20,32,44,56,68,80],[18,29,40,51,62,73,84],[17,27,37,47,57,67,77,87]]
 const large=users.length>8
 $('.scene').classList.toggle('large',large)
 $('#seats').style.setProperty('--size',([0,15,15,14,14,13,11.8,10.8,9.9][users.length]||9.5)+'%')
 $('#seats').style.setProperty('--columns',Math.ceil(users.length/2))
 $('#seats').classList.toggle('crowded',users.length>4)
 users.forEach((u,i)=>{
  let seat=document.getElementById('u'+u.id)
  if(!seat){
   seat=el($('#seats'),'div',null,'seat')
   seat.id='u'+u.id
   seat.classList.toggle('mine',u.id===id)
   const wave=el(seat,'div',null,'voice-wave')
   wave.setAttribute('aria-hidden','true')
   for(let bar=0;bar<3;bar++)el(wave,'i')
  }
  seat.style.left=large?'':layouts[users.length][i]+'%'
  seat.style.top=large?'':'81%'
  updateActor(seat,u)
  if(seat.dataset.mic!==String(u.mic)){
   seat.dataset.mic=u.mic
   seat.querySelector('strong')?.remove()
   const label=el(seat,'strong',u.mic?'🎙':'')
   el(label,'span',u.name)
   label.title=u.name+(u.id===id?'（あなた）':'')
  }
 })
 const [emoji,name]=drinks[me.drink].split(' ')
 pixelText($('#glass'),emoji);$('#drinkname').textContent=name
 $('#meter').replaceChildren()
 for(let i=0;i<4;i++)el($('#meter'),'span',null,i<me.level?'full':'')
 $('#sip').textContent=me.level?'飲む':'おかわり'
 if(dialog.open&&panel==='members')members()
 else paintSpeakers()
}
function members(){
 show('参加者　'+users.length+'人','members')
 users.forEach(u=>{
  const row=el(content,'div',null,'person')
  row.id='member-'+u.id
  guest(row,u.avatar)
  el(row,'span',u.name+(u.id===id?'（あなた）':''))
  el(row,'small',u.mic?'マイクON':'マイクOFF')
 })
 paintSpeakers()
}
$('#members').onclick=members
$('#invite').onclick=async()=>{
 try{await navigator.clipboard.writeText(location.href);notice(['localhost','127.0.0.1'].includes(location.hostname)?'コピーしました。このリンクはこの端末専用です。':'招待リンクをコピーしました！')}
 catch{show('招待リンク');const field=el(content,'input');field.style.width='100%';field.value=location.href;field.readOnly=true;field.select()}
}
$('#leave').onclick=()=>{
 show('退室しますか？')
 el(content,'p','最後の人が退室すると、部屋の履歴が消えます。')
 button('退室する',()=>{
  left=true;ws.close();leaveVoice()
  $('#seats').replaceChildren();$('#logs').replaceChildren()
  show('おつかれさまでした！')
  button('同じ部屋に戻る',()=>location.reload())
  button('新しい部屋を作る',()=>location.assign('/'))
  lock()
 },content,'red')
 button('キャンセル',()=>dialog.close())
}
function lock(){dialog.oncancel=e=>e.preventDefault();$('#close').hidden=true;$('#close').style.display='none';dialog.onclick=null}
$('#order').onclick=()=>{
 show('ドリンクを選ぶ')
 const grid=el(content,'div',null,'options')
 drinks.forEach((d,index)=>button(d,()=>{send('order',{index});dialog.close()},grid))
}
$('#sip').onclick=()=>{if(me?.level)send('sip');else $('#order').click()}
const reactions=$('#reactions'),trigger=$('#react')
function toggleReactions(open){
 reactions.hidden=!open
 trigger.setAttribute('aria-expanded',String(open))
}
for(const emoji of ['😂','👏','❤️','🔥','🎉','👍']){
 const item=button(emoji,()=>send('react',{emoji}),reactions)
 item.setAttribute('aria-label',descriptions[marks[emoji.replace('\ufe0f','')]])
}
trigger.onclick=()=>toggleReactions(reactions.hidden)
document.addEventListener('click',e=>{
 if(!trigger.contains(e.target)&&!reactions.contains(e.target))toggleReactions(false)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!reactions.hidden){toggleReactions(false);trigger.focus()}
})
$('#cheers').onclick=()=>send('cheers')
function effect(d){
 const seat=$('#u'+d.id);if(!seat)return
 if(d.action==='sip'||d.emoji==='😋')return animateSip(seat)
 const f=el($('#effects'),'div',d.emoji,'float')
 const lane=Number(seat.dataset.lane||0)
 seat.dataset.lane=(lane+1)%5
 const origin=$('#effects').getBoundingClientRect(),rect=seat.getBoundingClientRect()
 f.style.left=(rect.left+rect.width/2-origin.left)+'px'
 f.style.top=(rect.top-origin.top)+'px'
 if($('#effects').childElementCount>80)$('#effects').firstElementChild.remove()
 f.style.setProperty('--drift',[0,-1.5,1.5,-.8,.8][lane]+'em')
 setTimeout(()=>f.remove(),2000)
}
function games(){
 if(game&&!game.results)return play()
 show('ミニゲーム')
 el(content,'strong','💭 以心伝心ゲーム')
 el(content,'p','お題にぴったりな答えを4つから選ぼう。\n相談なしで全員そろえば成功！\n全員の回答後、または20秒で一斉公開します。')
 button('みんなで始める',()=>send('start'),content,'red')
 if(game)button('前回の結果',play)
}
$('#games').onclick=games
function play(){
 clearInterval(clock)
 const {question,results,players}=game
 const [prompt,...choices]=question
 show('💭 以心伝心ゲーム','game')
 el(content,'strong',prompt)
 if(results){
  const values=[...new Set(results.map(([,u])=>u.value))]
  el(content,'strong',!results.length?'参加者なし':results.length===1?'ひとりで練習！':values.length===1?'🎉 全員一致！':'答えが分かれました！')
  for(const v of values){
   const names=results.filter(([,u])=>u.value===v).map(([key,u])=>u.name+(key===id?'（あなた）':''))
   el(content,'p',choices[v]+'　'+names.length+'票\n'+names.join('・'))
  }
  button('次のお題へ',()=>send('start'),content,'red')
  button('席に戻る',()=>dialog.close());return
 }
 const remaining=el(content,'strong')
 function tick(){remaining.textContent='残り '+Math.max(0,Math.ceil((until-Date.now())/1000))+' 秒　・　'+players.length+'人 が参加中'}
 tick();clock=setInterval(tick,250)
 if(players.includes(id))el(content,'p','受付完了！ 結果をお楽しみに。')
 else choices.forEach((h,choice)=>button(h,()=>send('play',{choice})))
}
let voiceRoom,voiceRetry
const micButton=$('#mic')
function paintSpeakers(){
 const active=new Set()
 if(voiceRoom?.state==='connected'){
  for(const p of voiceRoom.activeSpeakers){
   if(p.isMicrophoneEnabled)active.add(p.identity)
  }
 }
 for(const u of users){
  const speaking=u.mic&&active.has(u.id)
  const seat=document.getElementById('u'+u.id)
  if(seat&&seat.classList.contains('speaking')!==speaking){
   seat.classList.toggle('speaking',speaking)
   const label=seat.querySelector('strong')
   label.title=u.name+(u.id===id?'（あなた）':'')+(speaking?' 発言中':'')
   label.setAttribute('aria-label',label.title)
  }
  const member=document.getElementById('member-'+u.id)
  if(member){
   member.classList.toggle('speaking',speaking)
   member.querySelector('small').textContent=speaking?'発言中':u.mic?'マイクON':'マイクOFF'
  }
 }
 const self=active.has(id)
 micButton.classList.toggle('speaking',self)
 if(micButton.classList.contains('on'))micButton.querySelector('span').textContent=self?'発言中':'マイクON'
}
function micDisplay(on,label){
 micButton.classList.toggle('on',on)
 micButton.innerHTML=icon(on?'mic':'mute')+'<span>'+(label||(on?'マイクON':'マイクOFF'))+'</span>'
 paintSpeakers()
}
function leaveVoice(){
 clearTimeout(voiceRetry)
 const old=voiceRoom
 voiceRoom=null
 old?.removeAllListeners()
 old?.disconnect()
 document.querySelectorAll('audio.remote,#listen').forEach(e=>e.remove())
 micDisplay(false,'通話接続中')
 micButton.disabled=true
}
function retryVoice(room){
 if(room!==voiceRoom)return
 leaveVoice()
 if(left||ws.readyState!==1)return
 send('mic',{on:false})
 notice('音声を再接続します。マイクはオフになります')
 voiceRetry=setTimeout(()=>send('voice'),4500)
}
async function joinVoice(d){
 leaveVoice()
 if(d.disabled||d.error||!window.LivekitClient){
  micDisplay(false,'通話未接続')
  if(!d.disabled)voiceRetry=setTimeout(()=>send('voice'),10000)
  return
 }
 const {Room,RoomEvent:E,Track}=LivekitClient
 const room=voiceRoom=new Room({audioCaptureDefaults:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},publishDefaults:{stopMicTrackOnMute:true,dtx:true}})
 function playback(){
  if(room!==voiceRoom)return
  if(room.canPlaybackAudio){$('#listen')?.remove();return}
  if(!$('#listen'))button('🔊 音声を再生',()=>room.startAudio().catch(()=>notice('音声の再生を許可してください')),$('.scene')).id='listen'
 }
 function syncMic(){
  if(room!==voiceRoom)return
  const on=room.localParticipant.isMicrophoneEnabled
  micDisplay(on)
  if(ws.readyState===1)send('mic',{on})
 }
 room.on(E.TrackSubscribed,(track,publication,participant)=>{
  if(track.kind!==Track.Kind.Audio||room!==voiceRoom)return
  const audio=track.attach()
  audio.className='remote'
  audio.dataset.participant=participant.identity
  document.body.append(audio)
 }).on(E.TrackUnsubscribed,track=>track.detach().forEach(el=>el.remove()))
 .on(E.AudioPlaybackStatusChanged,playback)
 .on(E.ActiveSpeakersChanged,paintSpeakers)
 .on(E.TrackMuted,paintSpeakers)
 .on(E.ParticipantDisconnected,paintSpeakers)
 .on(E.LocalTrackUnpublished,syncMic)
 .on(E.Disconnected,()=>retryVoice(room))
 .on(E.Reconnecting,()=>{micButton.disabled=true;paintSpeakers();notice('通話を再接続中です')})
 .on(E.Reconnected,()=>{micButton.disabled=false;syncMic();playback()})
 try{
  await room.connect(d.url,d.token)
  if(room!==voiceRoom){await room.disconnect();return}
  micButton.disabled=false
  micDisplay(false);playback()
 }catch{retryVoice(room)}
}
micButton.onclick=async()=>{
 const room=voiceRoom
 if(!room||room.state!=='connected')return
 if(!navigator.mediaDevices)return notice('マイクには HTTPS または localhost が必要です')
 micButton.disabled=true
 try{
  await room.localParticipant.setMicrophoneEnabled(!room.localParticipant.isMicrophoneEnabled)
  if(room!==voiceRoom){await room.disconnect();return}
  const on=room.localParticipant.isMicrophoneEnabled
  micDisplay(on);send('mic',{on})
 }catch{notice('マイクの接続と使用許可を確認してください')}
 finally{if(room===voiceRoom)micButton.disabled=false}
}
leaveVoice()
if(!/^#[a-f0-9]{24}$/.test(location.hash))history.replaceState(null,'','#'+Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join(''))
window.onhashchange=()=>location.reload()
function connect(){
 ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/'+location.hash.slice(1))
 ws.onopen=()=>send('join',profile)
 ws.onmessage=e=>{
  const d=JSON.parse(e.data)
  switch(d.type){
   case 'init':
    id=d.id;capacity=d.capacity;$('#logs').replaceChildren()
    dialog.close();dialog.oncancel=null;dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
    $('#close').style.display='';$('#close').hidden=false
    log({from:{avatar:1,name:'店長ねこ'},message:'いらっしゃい！🍻\n今年も一年おつかれさま。招待リンクを送って、みんなで乾杯しよう！'})
    d.history.forEach(log);break
   case 'state':
    users=d.users;render()
    break
   case 'voice':joinVoice(d);break
   case 'log':log(d);break
   case 'action':effect(d);break
   case 'game':{
    const first=!game||game.results
    game=d;until=Date.now()+d.remaining
    if(first||(dialog.open&&panel==='game')||(!dialog.open&&d.results&&d.players.includes(id)))play()
    break
   }
  }
 }
 ws.onclose=e=>{
  leaveVoice();clearInterval(clock);game=null
  if(left)return
  if(e.code===4000||e.code===1008){show(e.code===4000?'満席です':'接続できません');button('再試行',()=>{show('入室中…');connect()});button('新しい部屋を作る',()=>location.assign('/'));lock();return}
  if(id)dialog.close()
  else show('再接続中…')
  $('#count').textContent='再接続中';setTimeout(connect,2000)
 }
}
const profile={avatar:Math.floor(Math.random()*8),name:''}
function entry(){
 show('忘年会に参加する','entry')
 lock()
 $('#count').textContent='入室前'
 const form=el(content,'form',null,'entry-form')
 el(form,'strong','アバターを選択')
 const grid=el(form,'div',null,'avatars')
 const names=['しば','ミケ','くま','うさぎ','パンダ','きつね','くろねこ','たぬき']
 names.forEach((name,i)=>{
  const option=button('',()=>{
   profile.avatar=i
   for(const child of grid.children)child.setAttribute('aria-pressed',String(child===option))
  },grid)
  option.type='button'
  option.setAttribute('aria-label',name)
  option.setAttribute('aria-pressed',String(profile.avatar===i))
  guest(option,i)
 })
 const label=el(form,'label','ニックネーム（8文字まで）')
 label.htmlFor='nickname'
 const input=el(form,'input')
 input.id='nickname';input.maxLength=8;input.autocomplete='off'
 input.placeholder='空欄なら自動で決まります'
 el(form,'p','本名は不要です。マイクはオフで入室します。')
 const submit=el(form,'button','入室する','red')
 submit.type='submit';submit.id='join'
 form.onsubmit=e=>{
  e.preventDefault()
  profile.name=input.value.trim()
  show('入室中…');connect()
 }
}
entry()

