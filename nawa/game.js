import * as T from './three.module.min.js'
const $=x=>document.getElementById(x),V=T.Vector3,pi=Math.PI,stage=$('stage'),scene=new T.Scene(),model=new T.Group(),wrap=new T.Group(),cam=new T.OrthographicCamera(-3,3,3,-3,.1,60)
let renderer
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}catch(e){renderer=software()}
stage.prepend(renderer.domElement);renderer.setPixelRatio(Math.min(2,devicePixelRatio))
scene.add(model,wrap,new T.HemisphereLight(0xfff7e8,0xb8bccc,1.85))
for(let [x,y,z,p] of [[4,6,5,2],[-4,3,-4,2]]){let l=new T.DirectionalLight(0xffedd3,p);l.position.set(x,y,z);scene.add(l)}
let things=['宅配箱','ハードカバーの本','レモンソーダ缶','フィルムカメラ','チェックのクッション'],patterns=['十字と胴巻き','二重たすき','菱の籠','八重掛け','重ね菱'],plans=[
[[0,0],[90,0],[0,20],[0,-20]],
[[90,-35],[90,35],[40,0],[-40,0],[0,0]],
[[0,-50],[0,50],[55,-20],[55,20],[-55,-20],[-55,20],[0,0]],
[[90,-50],[90,50],[35,-30],[-35,30],[35,30],[-35,-30],[0,-40],[0,40]],
[...[45,-45].flatMap(a=>[-45,-15,15,45].map(s=>[a,s])),[0,-50],[0,50],[90,0],[0,0]]]
let viewing=false,k=0,free=false,points=[],ropes=[],ghost,guide,holding=0,power=0,lo=.5,hi=.8,yaw,pitch,drag,last=0,score=0,records={}
try{records=JSON.parse(localStorage.musubi2||'{}')}catch{}
const mat=color=>new T.MeshStandardMaterial({color,roughness:.78})
function add(g,m,x=0,y=0,z=0){let o=new T.Mesh(g,typeof m==='object'?m:mat(m));model.add(o);o.position.set(x,y,z);return o}
function box(w,h,d,r,c,x,y,z){
let g=new T.BoxGeometry(w,h,d,16,16,16),p=g.attributes.position,a=new V(w/2-r,h/2-r,d/2-r),b=a.clone().negate()
for(let i=0;i<p.count;i++){let v=new V().fromBufferAttribute(p,i),u=v.clone().clamp(b,a);v.sub(u).setLength(r).add(u);p.setXYZ(i,...v.toArray())}
g.computeVertexNormals();return add(g,c,x,y,z)}
function cyl(r,h,c,x,y,z,front=false){let o=add(new T.CylinderGeometry(r,r,h,64),c,x,y,z);if(front)o.rotation.x=pi/2;return o}
function print(t,w,h,x,y,z,color='#34261d'){
let c=document.createElement('canvas');c.width=768;c.height=160;let g=c.getContext('2d');g.fillStyle=color;g.font='bold 130px serif';g.textAlign='center';g.fillText(t,384,126,750);let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z)}
function clear(o){for(let m of [...o.children]){o.remove(m);m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}}
function build(){
clear(model)
if(k===0){
box(3.45,2.35,2.35,.07,0xc9935b);box(.64,2.37,2.37,.03,0xe5b979);box(1.1,.76,.022,.01,0xfff3d8,-.94,.5,1.18)
print('EXPRESS',.88,.16,-.94,.69,1.199);for(let j=0;j<21;j++)box(.012+j%3*.008,.22,.01,.003,0x302820,-1.36+j*.042,.4,1.197)
print('↑ ↑',.65,.47,1.13,-.55,1.18);print('HANDLE WITH CARE',1,.14,1.13,-.91,1.18)
}else if(k===1){
box(2.56,3.45,.7,.06,0xede0c4);for(let z of [-.4,.4])box(2.73,3.6,.12,.055,0x244c58,0,0,z)
box(.3,3.6,.92,.14,0x153947,-1.23);for(let y of [-1.47,1.47])box(2.17,.025,.01,.004,0xe2be76,.08,y,.462)
print('BOTANICA',2,.42,.08,.82,.47,'#ffdb8c');print('FIELD NOTES',1.25,.19,.08,-1.16,.47,'#ffdb8c')
for(let i=0;i<9;i++){let a=i*pi*2/9,o=add(new T.SphereGeometry(1,20,12),0xeec478,.08+.34*Math.sin(a),-.24+.34*Math.cos(a),.47);o.scale.set(.105,.32,.02);o.rotation.z=-a}
}else if(k===2){
cyl(1.04,3.28,0xf5b522);for(let j of [-1,1]){cyl(.97,.2,0xdddcd2,0,j*1.69);cyl(1,.065,0x888e93,0,j*1.78)}
box(.36,.06,.69,.03,0x929797,0,1.83,.12);cyl(.18,.02,0x363e3e,0,1.8,-.42)
cyl(1.044,.99,0xfff0bf,0,.36);print('LEMON',1.4,.44,0,.48,1.055,'#155354');print('S O D A',.85,.16,0,.1,1.055,'#155354')
for(let j=0;j<38;j++){let a=j*13;add(new T.SphereGeometry(.055,10,8),0xfff2ad,1.02*Math.sin(a),-1.42+(j%7)*.19,1.02*Math.cos(a))}
}else if(k===3){
box(3.6,2.14,1.17,.16,0x272a31,0,0,-.3);box(3.62,.52,1.2,.11,0xbac1bf,0,.82,-.3);box(3.58,.17,1.16,.075,0x959e9d,0,-1,-.3)
for(let [r,z,c] of [[.88,.39,0x999994],[.81,.61,0x202129],[.76,.83,0x474749],[.71,1,0x171a21],[.55,1.03,0x647274],[.49,1.06,0x102b40],[.29,1.08,0x111926]])cyl(r,.22,c,.18,-.12,z,true)
cyl(.09,.02,0xadcac7,.35,.06,1.2,true);cyl(.31,.21,0xa9aaa5,-1.16,1.13,-.31);cyl(.18,.15,0xd54b23,1.28,1.1,-.31);box(.6,.31,.05,.02,0x17202a,-1.2,.82,.31);print('M-35',.61,.23,1.25,.82,.32)
}else{
let o=box(3.3,3.3,1.4,.68,0xffffff),p=o.geometry.attributes.position
let canvas=document.createElement('canvas');canvas.width=canvas.height=512;let g=canvas.getContext('2d');g.fillStyle='#ffe9c0';g.fillRect(0,0,512,512);g.fillStyle='#245e5c99';for(let i=0;i<8;i++){g.fillRect(i*64,0,32,512);g.fillRect(0,i*64,512,32)}
let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;o.material.map=tex
for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*(1.4-.17*(p.getX(i)**2+p.getY(i)**2)));o.geometry.computeVertexNormals()}
model.updateMatrixWorld(true);points=[]
model.children.forEach(o=>{let g=o.geometry,p=g.attributes.position,idx=g.index;if(!idx||o.material.transparent)return
let vs=Array.from({length:p.count},(_,i)=>new V().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld))
for(let i=0;i<idx.count;i+=3)for(let j=0;j<3;j++)points.push([vs[idx.getX(i+j)],vs[idx.getX(i+(j+1)%3)]])})
}
function hull(ps){
ps.sort((a,b)=>a.x-b.x||a.y-b.y)
function half(ps){let h=[];for(let p of ps){while(h.length>1&&h.at(-1).clone().sub(h.at(-2)).cross(p.clone().sub(h.at(-1)))<=1e-8)h.pop();h.push(p)}h.pop();return h}
return half(ps).concat(half(ps.reverse()))}
function route(angle,s){
let a=angle*pi/180,u=new V(Math.cos(a),Math.sin(a),0),n=new V(-u.y,u.x,0),offset=s*.015,ps=[]
for(let [p,q] of points){let f=p.dot(n)-offset,g=q.dot(n)-offset;if(f*g>0||f===g)continue;let v=p.clone().lerp(q,f/(f-g));ps.push(new T.Vector2(v.dot(u),v.z))}
let h=hull(hull(ps).flatMap(p=>Array.from({length:16},(_,j)=>p.clone().add(new T.Vector2(.055*Math.cos(j*pi/8),.055*Math.sin(j*pi/8))))))
let path=[]
h.forEach((p,i)=>{let q=h[(i+1)%h.length],m=Math.ceil(q.distanceTo(p)/.045);for(let j=0;j<m;j++){let v=p.clone().lerp(q,j/m);path.push(u.clone().multiplyScalar(v.x).addScaledVector(n,offset).setZ(v.y))}})
let L=path.length,lifts=new Float32Array(L)
for(let rope of ropes)for(let j=0;j<L;j++){let p=path[j],h=0;for(let q of rope){if(Math.abs(p.x-q.x)>.11||Math.abs(p.y-q.y)>.11)continue;let d=p.distanceToSquared(q);if(d<.011)h=Math.max(h,Math.sqrt(.011-d))}
if(h)for(let t=-6;t<=6;t++){let i=(j+t+L)%L;lifts[i]=Math.max(lifts[i],h*(1+Math.cos(t*pi/7))/2)}}
return path.map((p,i)=>{let v=path[(i+1)%L].clone().sub(path[(i+L-1)%L]);return p.clone().addScaledVector(u,v.z/v.length()*lifts[i]).addScaledVector(new V(0,0,1),-v.dot(u)/v.length()*lifts[i])})}
function tube(p,r,color,twist=false){
let curve=new T.CatmullRomCurve3(p,true),g=new T.TubeGeometry(curve,twist?480:180,r,twist?12:6,true),m=mat(color)
if(twist){let uv=g.attributes.uv,pos=g.attributes.position,normal=g.attributes.normal,colors=[]
for(let i=0;i<uv.count;i++){let w=Math.cos(2*pi*(uv.getX(i)*78+uv.getY(i)*3)),v=.81+.19*w;colors.push(v,v,v);let q=new V().fromBufferAttribute(pos,i).addScaledVector(new V().fromBufferAttribute(normal,i),w*.003);pos.setXYZ(i,q.x,q.y,q.z)}
g.setAttribute('color',new T.Float32BufferAttribute(colors,3));m.vertexColors=true;g.computeVertexNormals()}
let o=new T.Mesh(g,m);wrap.add(o);return o}
function remove(o){if(o){clear(o);wrap.remove(o);o.geometry.dispose();o.material.dispose()}}
const A=$('angle'),B=$('shift'),tie=$('tie'),note=$('note'),item=$('item')
let path,center,match
function complete(){return ropes.length>=(free?20:plans[k].length)}
function refresh(){setView(false);
holding=power=0;remove(ghost);remove(guide);ghost=guide=null
let j=ropes.length,end=complete(),target=plans[k][j],a=+A.value,s=+B.value
$('rank').textContent=free?'FREE   /   '+j+' OF 20':'0'+(k+1)+'   /   '+patterns[k]+'   ·   '+j+' / '+plans[k].length
$('name1').textContent=things[k];$('mode').textContent=free?'お題に戻る':'自由に巻く'
$('deg').textContent=a+'°';$('pos').textContent=(s>0?'+':'')+s+'%'
A.disabled=B.disabled=end;$('auto').hidden=end
if(end){$('goal').textContent=free?'完成！ 20本の重ね巻き':'結び上がり　'+score+' 点 ／ '+(100*j)+' 点';note.textContent='回転して裏側や底も眺めてみよう';tie.textContent='次の品へ →';return}
tie.textContent='締める'
$('goal').textContent=free?'好きな場所に縄を掛けよう':'第 '+(j+1)+' 巻　｜　角度 '+target[0]+'°　位置 '+(target[1]>0?'+':'')+target[1]+'%'
lo=.39+.06*((k+j)%5);hi=lo+.32-k*.04;$('zone').style.left=100*lo+'%';$('zone').style.width=100*(hi-lo)+'%'
match=free||a===target[0]&&s===target[1]
if(!match)guide=tube(route(...target),.022,0xffea9c)
path=route(a,s);center=path.reduce((a,b)=>a.add(b),new V()).divideScalar(path.length)
ghost=tube(path,.042,match?0x61f0ab:0xff9455);ghost.material.emissive.setHex(match?0x13472e:0x50240f)
note.textContent=match?'「締める」をタップ → 緑でもう一度タップ':'スライダーで橙の縄を金の見本に合わせよう'}
function front(){yaw=.41;pitch=.25}
function menu(){item.innerHTML=things.map((x,i)=>'<option value="'+i+'">'+x+(records[i]?' ✓':'')+'</option>').join('');item.value=k}
function start(){clear(wrap);ghost=guide=null;ropes=[];score=0;build();menu();front();A.value=0;B.value=0;refresh()}
item.onchange=()=>{k=+item.value;start()}
$('mode').onclick=()=>{free=!free;start()}
$('reset').onclick=start
$('back').onclick=()=>{if(ropes.length){let p=ropes.pop();score-=p.score;remove(p.mesh);A.value=p.a;B.value=p.s;refresh()}}
A.oninput=B.oninput=refresh
tie.onclick=()=>act(false)
$('auto').onclick=()=>act(true)
function act(auto){
setView(false)
if(complete()){k=(k+1)%things.length;start();return}
if(!match){note.textContent='先にお題の角度と位置を合わせてね';return}
if(!auto&&!holding){
holding=performance.now();tie.textContent='止める'
note.textContent='白い針が緑に入ったら「止める」をタップ'
return}
if(auto)power=(lo+hi)/2
holding=0;tie.textContent='締める'
if(power<lo||power>hi){note.textContent='もう一度挑戦！「自動」ならタイミング不要';power=0;return}
path.score=auto?80:100-Math.round(40*Math.abs(power-(lo+hi)/2)/(hi-lo));score+=path.score;path.a=A.value;path.s=B.value
path.mesh=tube(path,.049,[0xdc321c,0xf35327,0xc82816][ropes.length%3],true);knot(path);ropes.push(path)
if(complete()){if(!free){records[k]=Math.max(score,records[k]||0);try{localStorage.musubi2=JSON.stringify(records)}catch{}menu()}}
refresh();if(!complete())note.textContent='＋'+ropes.at(-1).score+' 点　'+(free?'次の巻き方を選ぼう':'次の角度と位置を合わせよう')}
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch];if(performance.now()-last<300)front();last=performance.now()}
stage.onpointermove=e=>{if(drag){yaw=drag[2]-(e.clientX-drag[0])*.012;pitch=Math.max(-1.568,Math.min(1.568,drag[3]+(e.clientY-drag[1])*.012))}}
stage.onpointerup=stage.onpointercancel=()=>drag=null
new ResizeObserver(()=>{let w=stage.clientWidth,h=stage.clientHeight,d=2.85*Math.max(1,h/w);cam.left=-(cam.right=d*w/h);cam.bottom=-(cam.top=d);cam.updateProjectionMatrix();renderer.setSize(w,h)}).observe(stage)
start()
function frame(t){
requestAnimationFrame(frame)
if(holding)power=1-Math.abs(1-((t-holding)*.00045%2))
$('needle').style.left=power*99+'%'
if(ghost){let s=1+(holding?.14*Math.max(0,1-power/lo):.14);ghost.scale.setScalar(s);ghost.position.copy(center).multiplyScalar(1-s)}
cam.position.set(10*Math.sin(yaw)*Math.cos(pitch),10*Math.sin(pitch),10*Math.cos(yaw)*Math.cos(pitch));cam.lookAt(0,0,0);renderer.render(scene,cam)}
requestAnimationFrame(frame)
function software(){
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),maps=new WeakMap()
let image,depth,old='',w,h
return {domElement:canvas,setPixelRatio(){},setSize(x,y){let d=Math.min(1.4,1600/Math.max(x,y));w=canvas.width=Math.round(x*d);h=canvas.height=Math.round(y*d);canvas.style.width=x+'px';canvas.style.height=y+'px';image=ctx.createImageData(w,h);depth=new Float32Array(w*h);old=''},
render(){
let key=[viewing,yaw,pitch,wrap.children.length,ghost?.id,Math.round((ghost?.scale.x||0)*100)].join(',')
if(key===old)return;old=key
image.data.fill(0);depth.fill(-999)
let data=image.data,scale=h/(2*cam.top),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
for(let o of [...model.children,...wrap.children.filter(v=>v.visible).flatMap(v=>[v,...v.children])]){
let g=o.geometry,idx=g.index.array,{position:P,normal:N,uv:U,color:C}=g.attributes,m=o.material,tex=m.map?.image,src
if(tex){if(!maps.has(tex))maps.set(tex,tex.getContext('2d').getImageData(0,0,tex.width,tex.height).data);src=maps.get(tex)}
let col=m.color.clone().convertLinearToSRGB(),v=new V(),a=new Float32Array(P.count*6)
o.updateMatrix()
for(let i=0,j=0;i<P.count;i++,j+=6){
v.fromBufferAttribute(P,i).applyMatrix4(o.matrix)
let z=v.x*sy+v.z*cy
a[j]=w/2+scale*(v.x*cy-v.z*sy);a[j+1]=h/2-scale*(v.y*cp-z*sp);a[j+2]=z*cp+v.y*sp
v.fromBufferAttribute(N,i).applyQuaternion(o.quaternion)
a[j+3]=(.62+.45*Math.max(0,v.x*.48+v.y*.69+v.z*.54)+.23*Math.max(0,-v.x*.65+v.y*.46-v.z*.6))*(C?C.getX(i):1)
a[j+4]=U.getX(i);a[j+5]=U.getY(i)}
for(let i=0;i<idx.length;i+=3){
let l=6*idx[i],b=6*idx[i+1],c=6*idx[i+2],x=a[l],y=a[l+1],dx=a[b]-x,dy=a[b+1]-y,ex=a[c]-x,ey=a[c+1]-y,D=dx*ey-dy*ex
if(D>=-1e-7)continue
let x0=Math.max(0,Math.ceil(x+Math.min(0,dx,ex))),x1=Math.min(w-1,x+Math.max(0,dx,ex)),y1=Math.min(h-1,y+Math.max(0,dy,ey))
for(let Y=Math.max(0,Math.ceil(y+Math.min(0,dy,ey)));Y<=y1;Y++)for(let X=x0;X<=x1;X++){
let f=((X-x)*ey-(Y-y)*ex)/D,t=((Y-y)*dx-(X-x)*dy)/D,r=1-f-t
if(r<-.00001||f<-.00001||t<-.00001)continue
let p=Y*w+X,z=r*a[l+2]+f*a[b+2]+t*a[c+2];if(z<=depth[p])continue
let q=p*4,F=(r*a[l+3]+f*a[b+3]+t*a[c+3])
if(tex){let u=r*a[l+4]+f*a[b+4]+t*a[c+4],v=r*a[l+5]+f*a[b+5]+t*a[c+5],j=4*(Math.floor((1-v)*(tex.height-1))*tex.width+Math.floor(u*(tex.width-1)));if(src[j+3]<100)continue
data[q]=src[j]*F;data[q+1]=src[j+1]*F;data[q+2]=src[j+2]*F}
else{data[q]=col.r*255*F;data[q+1]=col.g*255*F;data[q+2]=col.b*255*F}
data[q+3]=255;depth[p]=z}
}}
ctx.putImageData(image,0,0)
}}}
function setView(v){viewing=v;for(let o of [ghost,guide])if(o)o.visible=!v;$('view').textContent=v?'巻き方に戻る':'鑑賞'}
$('view').onclick=()=>{if(holding)refresh();setView(!viewing)}
function knot(p){
let a=p.a*pi/180,u=new V(Math.cos(a),Math.sin(a),0),n=new V(-u.y,u.x,0),mid=ropes.length%2?.42:-.42
let origin=p.reduce((best,v)=>v.z-1.5*Math.abs(v.dot(u)-mid)>best.z-1.5*Math.abs(best.dot(u)-mid)?v:best)
let vec=(x,y,z)=>origin.clone().addScaledVector(u,x).addScaledVector(n,y).add(new V(0,0,z))
for(let sign of [-1,1]){
let pts=[vec(-.11*sign,0,.01),vec(-.08*sign,.08*sign,.065),vec(.025*sign,.078*sign,.13),vec(.09*sign,0,.095),vec(.06*sign,-.076*sign,.048),vec(.14*sign,-.17*sign,.085),vec(.245*sign,-.22*sign,.13)]
let geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts),32,.037,9,false)
p.mesh.add(new T.Mesh(geo,mat(sign===1?0xe44c25:0xbb301a)))}
}
