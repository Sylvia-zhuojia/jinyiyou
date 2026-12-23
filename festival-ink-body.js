import * as T from 'three'
import {group,shape,texture,material,cos,sin} from './games/craft.js'

export const dots=[[-1.07,-1.46],[.14,-1.65],[1.1,-.72],[-.84,-.22],[-.26,.92],[.98,1.44]]
export const wave=(j,t)=>[-2.112,1.96,2.224][j]+.096*sin(t*Math.PI*5+j*.6)
const fade=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const bell=x=>Math.exp(-x*x)

export function ceramics(level){
  const map=texture(512,(ctx,n)=>{
    let seed=629
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const d=ctx.createImageData(n,n)
    const grain=Float32Array.from({length:32*32},()=>random()-.5)
    function noise(x,y){
      const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
      const at=(u,v)=>grain[(u&31)+32*(v&31)]
      return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b
    }
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const vein=y+16*cos(.02*x)+12*sin(.018*x+.054*y)
      const silt=noise(x/23,vein/9)*24+noise(x/39,vein/17)*22+noise(x/6,y/5)*14
      const speck=random()
      const tone=221+random()*28+silt+(speck<.023?-66:speck<.052?34:0)
      d.data.set([tone+3,tone,tone-3,255],4*(y*n+x))
    }
    ctx.putImageData(d,0,0)
  })
  const clay=material(0xa46b4c,.65,{map,bumpMap:map,bumpScale:.016})
  const dark=clay.clone(),light=clay.clone(),face=clay.clone()
  face.vertexColors=true
  function apply(color,wet=false){
    const roughness=wet?.39:.41
    for(const [m,f] of [[clay,1],[face,1],[dark,.48],[light,1.4]]){
      m.color.set(color).multiplyScalar(f)
      m.roughness=roughness
      m.bumpScale=wet?.047:.023
    }
  }
  apply(level<3?0x8b5438:0xb88159,level<3)
  if(level===3||level===4)face.roughness=.78
  return {clay,face,dark,light,apply}
}

// Both the unworked blank and finished inkstone use the same clay surface.
export function inkBody(scene,p,level){
  const g=group(scene),nx=148,nz=196
  const geo=new T.PlaneGeometry(1,1,nx,nz).rotateX(-Math.PI/2)
  const a=geo.attributes.position
  const tones=new T.BufferAttribute(new Float32Array(a.count*3),3)
  geo.setAttribute('color',tones)
  const hills=dots.map(()=>level===2?1:0)
  const cuts=[0,1,2].map(()=>level>3?1:0)
  const state={carved:level===2?0:1}
  const width=z=>1.946-.184*bell((z+.84)/.61)-.076*bell((z+2.06)/.74)
  const corner=.87
  const radius=z=>Math.max(0,Math.abs(z)-(2.5-corner))
  function surface(x,z){
    const edge=corner-Math.hypot(Math.max(0,Math.abs(x)-width(z)+corner),radius(z))
    const bevel=fade(0,.151,edge)
    const base=.517+.155*bevel
    const roll=.049*bell((edge-.161)/.063)-.026*bell((edge-.263)/.028)
    const well=Math.hypot(x/1.29,(z+1.406)/.463)
    const hall=Math.hypot(x/1.49,(z-.412)/1.416)
    const channel=1-fade(.065,.213,Math.abs(x))
    const opening=channel*fade(-1.41,-1.18,z)*(1-fade(-.72,-.49,z))
    const shoulder=.135*(1-fade(1.7,1.939,Math.abs(z)))*bevel
    // A broad flat grinding surface falls into a much deeper ink reservoir.
    const lip=Math.max(bell((hall-1.017)/.026),bell((well-1.008)/.053))*(1-opening)
    const rim=base+shoulder+roll+.025*lip
    const trough=.41+.16*fade(-1.32,-.472,z)
    const basin=1-fade(.637,.98,well)
    const bed=1-fade(.793,.99,hall)
    const carved=Math.min(rim, rim-(rim-.309)*basin, rim-(rim-.568)*bed, rim-(rim-trough)*opening)
    const occlusion=Math.max(.56*basin+.175*bell((well-.684)/.132),
      .15*bed+.365*bell((hall-.822)/.096),.345*opening)
    const highlight=.236*lip+.21*bell((edge-.161)/.049)-.31*bell((edge-.265)/.03)
    return [base,carved-base,.8+.2*bevel,highlight-occlusion]
  }
  // Cache the static section. Dragging only updates the local clay and the knife marks.
  const profile=new Float32Array(a.count*4)
  const bumps=dots.map(()=>[])
  const tracks=cuts.map(()=>[])
  for(let i=0;i<a.count;i++){
    const z=a.getZ(i)*5
    const x=a.getX(i)*2*(width(z)-corner+Math.sqrt(Math.max(0,corner**2-radius(z)**2)))
    a.setXYZ(i,x,0,z)
    profile.set(surface(x,z),4*i)
    if(level===2)dots.forEach(([cx,cz],j)=>{
      const r=Math.hypot(x-cx,z-cz)
      if(r<.74)bumps[j].push([i,.305*bell(r/.315),.2*bell(r/.204)-.229*bell((r-.426)/.152)])
    })
    const t=(x+1.29)/2.58
    if(level>2&&t>=0&&t<=1&&Math.abs(z)>1.8)tracks.forEach((track,j)=>{
      const d=Math.abs(z-wave(j,t))
      if(d<.117)track.push([i,t,bell(d/.043)])
    })
  }
  function update(){
    for(let i=0;i<a.count;i++){
      const k=i*4,shade=profile[k+2]+profile[k+3]*state.carved
      a.setY(i,profile[k]+profile[k+1]*state.carved)
      tones.setXYZ(i,shade,shade,shade)
    }
    bumps.forEach((cluster,j)=>{
      if(!hills[j])return
      for(const [i,h,tint] of cluster){
        a.setY(i,a.getY(i)+h*hills[j])
        const shade=tones.getX(i)+tint*hills[j]
        tones.setXYZ(i,shade,shade,shade)
      }
    })
    tracks.forEach((track,j)=>{
      if(!cuts[j])return
      for(const [i,t,d] of track)if(t<=cuts[j]){
        a.setY(i,a.getY(i)-.062*d)
        const shade=tones.getX(i)*(1-.622*d)
        tones.setXYZ(i,shade,shade,shade)
      }
    })
    a.needsUpdate=tones.needsUpdate=true
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
  }
  update()
  const top=shape(g,geo,p.face)
  // Let the baked cavity falloff shade deep recesses without a second hard shadow.
  top.castShadow=false
  function height(x,z){
    return surface(x,z)[0]+hills.reduce((sum,h,i)=>sum+.305*h*bell(Math.hypot(x-dots[i][0],z-dots[i][1])/.315),0)
  }
  // Sweep the wall and undercut foot around precisely the same perimeter as the top.
  const edge=[]
  for(let i=0;i<=nx;i++)edge.push(i)
  for(let j=1;j<=nz;j++)edge.push(j*(nx+1)+nx)
  for(let i=nx-1;i>=0;i--)edge.push(nz*(nx+1)+i)
  for(let j=nz-1;j>=1;j--)edge.push(j*(nx+1))
  const skirt=new T.BufferGeometry(),vertices=[],indices=[],colors=[],uv=[]
  const levels=[[.517,1,.82],[.474,1.003,.83],[.318,.997,.76],[.267,.99,.68],[.243,.979,.52],
    [.221,.955,.37],[.194,.954,.47],[.17,.942,.24]]
  for(const [k,[y,scale,tone]] of levels.entries()){
    for(let j=0;j<edge.length;j++){
      const i=edge[j],v=k*edge.length+j,next=k*edge.length+(j+1)%edge.length
      vertices.push(a.getX(i)*scale,y,a.getZ(i)*scale)
      colors.push(tone,tone,tone)
      uv.push(4*j/edge.length,y*.74)
      if(k)indices.push(v-edge.length,next-edge.length,v,v,next-edge.length,next)
    }
  }
  skirt.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  skirt.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  skirt.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  skirt.setIndex(indices)
  skirt.computeVertexNormals()
  shape(g,skirt,p.face)
  return {g,top,update,height,cuts,hills,state}
}
