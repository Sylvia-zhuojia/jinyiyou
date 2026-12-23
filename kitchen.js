import * as T from 'three'

// Render independent parts once in local coordinates. Gesture code places each part.
const cache=new Map()
let gpu
const tau=Math.PI*2
const flour=0xffe7b7,clay=0x673e31
function make(id){
 if(gpu===undefined){
   const canvas=document.createElement('canvas')
   const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
   gpu=context?new T.WebGLRenderer({canvas,context,alpha:true,antialias:true}):null
 }
 if(!gpu||gpu.getContext().isContextLost())return null
 const scene=new T.Scene()
 const cam=new T.OrthographicCamera(-1.3,1.3,1.3,-1.3,.1,20)
 let angle=1.57,aim=0
 const mats=new Map()
 function add(geo,tone,x=0,y=0,z=0,gloss=.09){
   const key=tone+'-'+gloss
   if(!mats.has(key))mats.set(key,new T.MeshPhongMaterial({color:tone,side:T.DoubleSide,shininess:38,specular:new T.Color(gloss,gloss*.87,gloss*.71)}))
   const mesh=new T.Mesh(geo,mats.get(key))
   mesh.position.set(x,y,z);scene.add(mesh);return mesh
 }
 function bead(color,x,y,z,a,b,d,detail=18){
   const m=add(new T.SphereGeometry(1,detail,Math.ceil(detail*.65)),color,x,y,z)
   m.scale.set(a,b,d);return m
 }
 const hoop=(color,r,y,thickness)=>{const m=add(new T.TorusGeometry(r,thickness,8,112),color,0,y);m.rotation.x=Math.PI/2;return m}
 const round=(color,outline,gloss)=>add(new T.LatheGeometry(outline.map(p=>new T.Vector2(...p)),128),color,0,0,0,gloss)
 const curve=(color,pts,width)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),18,width,7),color)
 if(['pot','vat','summer','overhead'].includes(id)){
   const iron=id==='pot'
   angle=id==='overhead'?1.57:id==='vat'?.635:.346
   aim=-.275
   const tone=iron?0x4c5554:clay
   round(tone,[[0,-.81],[.49,-.81],[.57,-.789],[.68,-.71],[.84,-.535],[.941,-.284],[.978,-.1],[.976,0],[.929,0],[.899,-.33],[0,-.38]],.36)
   hoop(iron?0xb2b6b0:0x472b22,.967,0,.041)
   hoop(iron?0x747e80:0xb37646,.976,-.072,.01)
   for(let i=0;i<5;i++)hoop(tone,.943+i*.007,-.265+i*.032,.008)
   if(!iron){
     for(let i=0;i<44;i++){
       const a=i*tau/44
       const m=bead(0x724435,.853*Math.cos(a),-.43,.853*Math.sin(a),.021,.213,.022,8)
       m.rotation.z=-.38*Math.cos(a);m.rotation.x=.38*Math.sin(a)
     }
   }else for(const s of [-1,1])curve(0x493934,[[s*.88,-.13,.22],[s*1.17,-.025,.19],[s*1.19,-.01,-.15],[s*.89,-.13,-.24]],.049)
   add(new T.CylinderGeometry(.932,.925,.026,120),iron?0x81a9a6:0x64221a,0,-.06,0,.45)
   for(let i=0;i<7;i++)hoop(iron?0x86b3af:0x7b3023,.26+i*.103,-.053,.008)
 }else if(id==='sieve'){
   angle=.595
   round(0xb27332,[[0,-.159],[.694,-.159],[.849,-.124],[.952,-.06],[1,.042],[.984,.07],[.798,-.086],[0,-.124]])
   for(let j=0;j<14;j++)hoop(j%2?0xc59249:0xeab96e,.714+j*.021,-.109+j*.012,.011)
   for(let j=0;j<82;j++){
     const a=j*tau/82
     curve(0xd2a064,[[.65*Math.sin(a),-.101,.65*Math.cos(a)],[.88*Math.sin(a),-.027,.88*Math.cos(a)],[Math.sin(a),.051,Math.cos(a)]],.009)
   }
   hoop(0xe1a14f,1,.057,.037)
 }else if(/^(grain|pea|barley)(-pale)?$/.test(id)){
   const pale=id.endsWith('-pale')
   id=id.split('-')[0]
   if(id==='barley'){
     bead(pale?0xe2bb78:0xe5ab49,0,0,0,.47,.6,1,36)
     curve(0x9b5525,[[0,.375,-.778],[.01,.6,-.09],[0,.448,.67]],.05)
   }else{
     bead(id==='pea'?(pale?0xb8ab64:0x84a344):(pale?0xbe794b:0xa7411e),0,0,0,1,.86,.93,28)
     bead(0xf0c988,.13,.79,-.32,.146,.05,.218)
   }
 }else if(id==='tray'||id==='cover'||id==='lid'){
   angle=id==='lid'?.35:.677;aim=-.14
   round(0xc38743,[[0,-.417],[.967,-.417],[1,-.38],[1,0],[.926,0],[.92,-.11],[0,-.11]])
   for(let i=0;i<5;i++)hoop(i%2?0x945428:0xf3c179,.99,-i*.095,.016)
   for(let i=-22;i<=22;i++){
     const x=.04*i,w=Math.sqrt(.839-x*x)
     for(const k of [0,1])add(new T.BoxGeometry(k?.038:2*w,.017,k?2*w:.038),i%2?0xe5b672:0xedc383,k?x:0,-.098+k*.009,k?0:x)
   }
   if(id!=='tray')curve(0x9c5f2d,[[-.21,0,0],[-.175,.178,0],[0,.22,0],[.175,.178,0],[.21,0,0]],.048)
 }else if(id.startsWith('slice')){
   const levels=id.slice(5).split('').map(Number)
   const pos=[],faces=[],edges=[[],[],[]]
   // A teaching cutaway. Project the front three thicknesses onto the guide.
   for(let j=0;j<=50;j++){
     const v=j/50,width=.014+.986*Math.pow(1-v*v,.86)
     for(let i=0;i<=32;i++){
       const u=i/16-1,m=Math.abs(u)
       const amount=levels[1]*(1-m)+levels[u>0?2:0]*m
       const h=(10+(amount-1)*16)*width
       const x=109+u*91*width+163*v+9*Math.sin(v*Math.PI*2)
       const z=162-136*v-h+v*width*9*Math.sin(v*14+u)
       pos.push((x-150)/150,h/105,(z-90)/150)
       if(i%16===0)edges[i/16].push(pos.slice(-3))
       if(i&&j){
         const k=j*33+i
         faces.push(k-34,k-33,k,k-34,k,k-1)
       }
     }
   }
   const surface=(points,idx,tone)=>{
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
     geo.setIndex(idx);geo.computeVertexNormals();add(geo,tone,0,0,0,.04)
   }
   surface(pos,faces,0xffedc3)
   for(const i of [0,2]){
     const side=[],idx=[]
     edges[i].forEach(([x,y,z],j)=>{
       side.push(x,y,z,x,0,z+y*.7)
       if(j)idx.push(2*j-2,2*j,2*j+1,2*j-2,2*j+1,2*j-1)
     })
     surface(side,idx,0xc09560)
   }
   for(const i of [0,1]){
     const a=edges[i][0],b=edges[i+1][0]
     surface([...a,...b,a[0],0,.48,b[0],0,.48],[0,1,2,2,1,3],0xedc58f)
   }
   curve(0xfff2cc,edges[1],.006)
 }else if(id==='dough'){
   angle=.48
   const m=round(flour,[[0,-1],[.27,-.989],[.54,-.925],[.73,-.79],[.84,-.49],[.88,-.03],[.86,.46],[.78,.78],[.68,.904],[.48,.974],[0,1]],.044)
   m.rotation.z=1.56;m.rotation.y=.24
 }else if(id==='flower'){
   bead(flour,0,-.124,0,1,.323,1,56)
   for(let i=0;i<6;i++){
     const a=i*tau/6,x=Math.sin(a),z=Math.cos(a)
     for(const s of [-1,1]){
       bead(i%2?0xffedca:0xf9dda4,x*.57+z*s*.117,.18,z*.57-x*s*.117,.158,.165,.44,32).rotation.y=a-s*.156
       bead(0x659345,x*.46+z*s*.19,.315,z*.46-x*s*.19,.075,.061,.181).rotation.y=a+s*.54
     }
     bead(0xc02e1e,x*.73,.346,z*.73,.123,.093,.128)
   }
   bead(0x98241c,0,.316,0,.195,.158,.201)
 }else if(id==='disc'){
   bead(flour,0,-.081,0,1,.43,1,68)
   for(let i=0;i<3;i++)hoop(0xffdeb1,.83+i*.037,.12-i*.031,.012)
 }else if(id==='petal'){
   for(const s of [-1,1]){
     const a=bead(flour,.243*s,0,0,.445,.317,1,40)
     a.rotation.y=-s*.148
     for(let i=0;i<3;i++)curve(0xedc084,[[s*.12,.23,.57],[s*(.19+i*.085),.312,-.07],[s*(.25+i*.078),.23,-.56]],.017)
     bead(0x53974c,.215*s,.31,-.12,.117,.07,.343).rotation.y=s*.44
   }
   for(let i=0;i<7;i++)bead(0xd93425,.204*Math.cos(i*tau/7),.336,-.52+.205*Math.sin(i*tau/7),.128,.093,.13)
   bead(0xffbd37,0,.403,-.52,.123,.084,.123)
 }else{
   const k=Number(id.slice(-1)),grain=[0xaa4120,0xe6ae56,0x719044][k]
   angle=.36
   round(0xdbb57b,[[0,-.9],[.67,-.9],[.82,-.83],[.88,-.5],[.8,-.1],[.555,.429],[.71,.782],[.58,.785],[0,.53]])
   hoop(0xf4d299,.686,.76,.064)
   for(let i=0;i<5;i++)hoop(i%2?0xd76933:0x9e3c19,.565+i*.009,.415+i*.025,.023)
   for(let j=0;j<93;j++){
     const a=j*2.4,r=Math.sqrt(j)*.06
     const grainBody=bead(grain,r*Math.sin(a),.92-r*.26+.036*Math.sin(j),r*Math.cos(a),.069,.061,k===1?.13:.066,9)
     grainBody.rotation.y=a*.33
   }
 }
 scene.add(new T.HemisphereLight(0xfff7e7,0x9d8276,1.61))
 for(const [x,y,z,p] of [[-3,7,4,1.84],[4,3,-4,1.01]]){
   const light=new T.DirectionalLight(0xfff9ed,p)
   light.position.set(x,y,z);scene.add(light)
 }
 cam.position.set(0,aim+6*Math.sin(angle),6*Math.cos(angle));cam.lookAt(0,aim,0)
 const size=id.startsWith('slice')?600:['grain','pea','barley'].includes(id)?192:/grain|petal/.test(id)?324:820
 gpu.setSize(size,size,false);gpu.render(scene,cam)
 const bitmap=document.createElement('canvas')
 bitmap.width=bitmap.height=size
 const ctx=bitmap.getContext('2d')
 ctx.drawImage(gpu.domElement,0,0)
 const image=ctx.getImageData(0,0,size,size),pixels=image.data
 let seed=191
 for(let i=0;i<pixels.length;i+=4){
   if(!pixels[i+3])continue
   seed=(seed*16807)%2147483647
   const grain=(seed/2147483647-.5)*(/tray|sieve|grain/.test(id)?36:21)
   for(let k=0;k<3;k++)pixels[i+k]+=grain
 }
 ctx.putImageData(image,0,0)
 scene.traverse(m=>m.geometry?.dispose());mats.forEach(m=>m.dispose())
 return bitmap
}
export function kitchen(ctx,id,x,y,w,h=w){
 if(!cache.has(id))cache.set(id,make(id))
 const pic=cache.get(id)
 if(!pic)return false
 ctx.drawImage(pic,x-w*.65,y-h*.65,w*1.3,h*1.3)
 return true
}
const assets=new Map()
export function kitchenImage(id,x,y,w,h=w){
 if(!assets.has(id)){
   const c=document.createElement('canvas')
   c.width=c.height=/grain|barley|pea/.test(id)?132:468
   const ok=kitchen(c.getContext('2d'),id,c.width/2,c.height/2,c.width/1.3)
   assets.set(id,ok?c.toDataURL():'')
 }
 const src=assets.get(id)
 return src?'<image x="'+(x-w*.65)+'" y="'+(y-h*.65)+'" width="'+w*1.3+'" height="'+h*1.3+'" preserveAspectRatio="none" href="'+src+'"/>':''
}
