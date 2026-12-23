import * as T from 'three'
import { Batch, group } from './cart-model.js'
import { road, hill, yaw } from './cart-road.js'

const {sin, cos, PI} = Math
const colors = [0xb0b64f,0xc4c662,0xb6bd5d,0x9eb361]
const blueTiles = 0x3a5059, roofTrim = 0x59707a, red = 0xba3220, gold = 0xffc156
function random(seed) {
  return () => ((seed = (seed*1664525 + 1013904223) >>> 0) / 4294967296)
}
// Tileable material grain. Mipmaps prevent the small details from crawling at road speed.
export function grainMap(kind) {
  const n=kind==='earth'?512:256
  const pixels=new Uint8Array(n*n*4)
  const rng=random(681)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i*PI*2/n, y=j*PI*2/n
    const seed=rng()
    let v=239
    if(kind==='earth'){
      const sand=sin(13*x+cos(7*y))*sin(7*y+sin(5*x))
      v=230+10*sand+4*sin(6*x+7*y)+26*(seed-.5)
      if(seed<.012)v-=44
    }else if(kind==='oak'){
      v=237+9*sin(21*x+sin(3*x+2*y)*1.61)+6*cos(38*x+.9*sin(y*4))-23*seed
      if((i+j)%9===0)v+=8
    }else{
      v=236-29*seed+13*sin(x*8+y*4)*sin(6*y)
      if(seed<.05)v-=8
    }
    const p=(j*n+i)*4
    pixels[p]=pixels[p+1]=pixels[p+2]=Math.min(255,v)
    pixels[p+3]=255
  }
  const map=new T.DataTexture(pixels,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.anisotropy=2
  map.needsUpdate=true
  return map
}
function terrain(scene, mat, rng) {
  const x = [-66,-52,-39,-27,-20,-12,-7,-5,-4.55,-4.21,-3.96,-3.76,-2.1,-1.32,-1.04,0,1.04,1.32,2.1,3.76,3.96,4.21,4.55,5,7,12,20,27,39,52,66]
  const points=[], shades=[], faces=[], uvs=[], c=new T.Color()
  for(let s=-42; s<201; s++) {
    x.forEach((v,i)=>{
      const r=Math.abs(v), route = r<4.2
      const u = v + road(s) + (r>3.26 ? (rng()-.5)*.21:0)
      const y=hill(s)+ (route ? -.006 + rng()*.007 : r<12 ? rng()*.095-.025 : .32*Math.sin(s*.26+v) + (sin(v*.71)+1)*.125 * (r-12))
      const shade=r===1.32 || r===1.04?0xcb9861 : r<3.98?0xe3b976:r<4.28?0xbb8c50:colors[Math.floor(rng()*4)]
      points.push(u,y,-s)
      uvs.push(v*.239,s*.239)
      c.set(shade).multiplyScalar(.93 + rng()*.107)
      shades.push(c.r,c.g,c.b)
      if(i && s>-42) {
        const n=points.length/3-1,k=n-x.length
        faces.push(k-1,k,n, k-1,n,n-1)
      }
    })
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(shades,3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({map:grainMap('earth'),vertexColors:true}))
  mesh.receiveShadow=true
  scene.add(mesh)
  const b=new Batch()
  for(let i=0;i<2000;i++) {
    const s=rng()*166-16, k=rng(), x=(rng()-.5)*8.2
    if(s>13&&s<106) b.box(k<.44?0xf4cc86:0xcd9661,road(s)+x, hill(s)+.005,-s,.024+.04*k,.015,.038+k*.177,0,-yaw(s)+rng()*.63)
  }
  const paving=[0xb5a78a,0xbcb097,0xada48f,0xc3b597,0xb1a48e]
  for(let row=-23;row<286;row++){
    const s=row*.519
    if(s>13&&s<106) continue
    const incline=Math.atan((hill(s+.26)-hill(s-.26))/.52)
    for(let col=-4;col<=4;col++){
      const u=col*.899+(row%2?.219:-.219)
      if(Math.abs(u)>3.748)continue
      const y=hill(s)-.028+rng()*.012
      b.box(paving[Math.floor(rng()*5)],road(s)+u,y,-s,.863+rng()*.023,.114,.498,incline,.014*(rng()-.5))
      if(rng()<.3)b.box(0x988970,road(s)+u-.172,y+.057,-s,.146,.002,.018,incline,rng()*.13)
    }
  }
  b.mesh(scene,mat,false)
}

function lantern(b,x,y,z) {
  b.rod(0x77422d,x,y,z,x,y-.52,z,.015,5)
  b.ball(0xde3923,x,y-.61,z,.283,.327,.283,10)
  b.rod(gold,x,y-.995,z,x,y-.21,z,.108,8)
  b.rod(red,x,y-1.317,z,x,y-.986,z,.079,7,true)
  for(let j=0;j<6;j++){
    const u=cos(PI*j/3), v=sin(PI*j/3)
    b.rod(0xffab4a,x+.266*u,y-.613,z+.266*v,x+.148*u,y-.891,z+.148*v,.018,4)
    b.rod(0xffab4a,x+.266*u,y-.613,z+.266*v,x+.124*u,y-.31,z+.124*v,.018,4)
  }
}
function distantHouse(mat) {
  const b=new Batch()
  b.box(0xb99a70,0,-.09,0,5.3,1.48,7.12)
  b.box(0xf7d199,0,1.93,0,5.23,3.02,7.016)
  b.box(0x70322b,2.72,1.54,0,.19,2.73,1.93)
  b.box(0x65382b,2.69,3.128,0,.182,.28,7.3)
  for(const d of [-1,1]){
    b.box(0x885333,2.675,1.882,d*2.265,.17,1.501,1.738)
    b.box(blueTiles,1.554*d,3.981,0,3.721,.204,7.968,0,0,-.397*d)
    b.box(roofTrim,3.225*d,3.275,0,.148,.225,8.073)
    b.gem(red,3.178,2.71,1.361*d,.305,.33,.305)
  }
  b.rod(blueTiles,0,4.773,-4.02,0,4.773,4.02,.212,6)
  return b.mesh(new T.Group(),mat,false)
}
function house(b,rng) {
  const tile = rng() < .52 ? blueTiles : 0x45565d
  b.box(0x8a8371,0,-.077,0,5.3,1.49,7.12)
  b.box(rng()<.35?0xdebd83:0xffe1a9,0,1.933,0,5.23,3.02,7.016)
  b.box(0x63322b,2.647,3.221,0,.121,.297,7.18)
  b.box(0xd65a36,2.748,3.08,0,.123,.079,7.306)
  for(let row=0;row<4;row++)for(let col=0;col<10;col++){
    const z=-3.223+col*.681+row%2*.144
    b.box(0x686860+0x080706*((col+row)%3),2.652,-.061+row*.183,z,.164,.158,.657)
  }
  b.box(0x5b3a2c,2.675,2.871,0,.172,.376,1.474)
  b.box(0x263e3a,2.769,2.872,0,.051,.291,1.399)
  for(let i=-1;i<=1;i++) b.box(gold,2.802,2.87,.415*i,.026,.146,.146,.785)
  for(const z of [-3.351,-1.176,1.176,3.351]) {
    b.rod(0x98452d,2.769,.34,z,2.769,3.386,z,.137)
    b.rod(0x79706a,2.769,.08,z,2.769,.487,z,.185)
    b.box(0xa05d3e,2.782,3.053,z,.577,.187,.415)
  }
  b.box(0x572b27,2.639,1.461,0,.158,2.69,1.86)
  for(const sign of [-1,1]) {
    b.box(0x9b3e2a,2.722,1.497,sign*.437,.04,2.577,.83)
    b.box(red,2.74,1.572,sign*.993,.044,2.341,.163)
    for(let j=0;j<7;j++) b.box(gold,2.768,.642+j*.305,sign*.993,.026,.091,.074)
    b.ball(gold,2.77,1.533,sign*.21,.083)
    b.box(0x694033,2.636,1.882,sign*2.265,.156,1.501,1.738)
    b.box(0xf7c479,2.676,1.881,sign*2.265,.098,1.218,1.539)
    for(let i=-2;i<=2;i++) {
      b.box(0x703529,2.75,1.88,sign*2.265+i*.238,.035,1.326,.044)
      b.box(0x804434,2.751,1.88+i*.22,sign*2.265,.048,.058,1.537)
    }
    b.box(tile,1.554*sign,3.981,0,3.721,.204,7.968,0,0,-.397*sign)
    b.box(roofTrim,3.225*sign,3.275,0,.148,.225,8.073)
    b.box(0x1c413e,3.14*sign,3.18,0,.238,.205,7.967)
    b.box(0xc39a59,3.17*sign,3.111,0,.215,.029,7.992)
    for(let i=-14;i<=14;i++) {
      b.rod(roofTrim,0,4.772,.267*i,sign*3.221,3.43,.267*i,.052,5)
      if(sign>0)b.rod(0x435a58,3.21,3.398,.267*i,3.29,3.398,.267*i,.076,7)
    }
    b.rod(tile,0,4.832,sign*3.48,0,5.235,sign*4.21,.152,8)
    b.rod(roofTrim,0,4.657,3.514*sign,0,5.122,3.514*sign,.205,8)
    b.box(0x94452b,3.066,3.107,2.5*sign,.257,.194,.409)
    b.box(0x1d554f,3.027,2.987,2.5*sign,.194,.158,.305)
    b.box(0xe6ab53,3.09,2.98,2.5*sign,.112,.071,.103)
    lantern(b,3.178,3.374,1.361*sign)
  }
  b.rod(blueTiles,0,4.773,-4.02,0,4.773,4.02,.212,8)
  for(let i=0;i<3;i++) b.box(0x9e9582,3.25-i*.224,.015+i*.128,0,.624,.179,2.632)
}
function tree(b,rng,x,y,z,k) {
  const green = rng()>.4 ? [0x40673c,0x648746,0x8ca954] : [0xa35830,0xdd8c35,0xf0b93f]
  b.rod(0x593322,x,y-.12,z,x+.106,y+2.87*k,z+.101,.18*k,7)
  for(let i=0;i<5;i++) {
    const a=i*PI*.4, size=k*(.738+.39*rng())
    const u=x+k*cos(a),v=y+k*(2.827+1.26*rng()),w=z+k*sin(a)
    b.rod(0x663f29,x,y+1.282*k,z,u,v,w,.093*k,6)
    b.gem(green[0],u,v-.29*size,w,size,size*.802,size)
    b.gem(green[1],u,v,w,size*1.12,size,size,1)
    b.gem(green[2],u,v+.526*size,w,size*.855,size*.679,size*.834)
    for(let j=0;j<5;j++){
      const angle=(i*4.5+j*1.256)
      const dx=cos(angle)*size, dz=sin(angle)*size
      b.gem(green[(j%2)+1],u+.73*dx,v+(.23+.236*cos(j))*size,w+.82*dz,.423*size,.394*size,.418*size)
      if(j%2===0)b.gem(0xdc6420,u+.984*dx,v-.26*size,w+.93*dz,.112,.097,.114)
    }
  }
}
function gateway(b,s) {
  const x=road(s),y=hill(s)
  for(let i of [-1,1]){
    for(let j of [-1,1]) {
      const u=x+i*5.683, z=-s+j*.718
      b.rod(red,u,y,z,u,y+12,z,.237,10)
      b.box(0x69685e,u,y+.434,z,.724,.95,.772)
      for(let k=0;k<4;k++) b.rod(gold,u,y+8+k*.84,z,u,y+8.073+k*.84,z,.25)
    }
    b.box(blueTiles,x,y+12.3,-s+i*1.271,15,.224,3.115,i*.451)
    b.box(0x226160,x,y+11.73,-s+i*2.537,15.38,.247,.237)
    for(let j=-6;j<=6;j++) lantern(b,x+j,y+11.605,-s+i*1.65)
  }
  b.box(0x6f3526,x,y+11.641,-s,13.894,.578,2.675)
  b.rod(blueTiles,x-7.762,y+13.032,-s,x+7.762,y+13.032,-s,.191)
}

export function village(scene, mat, skyMat) {
  const rng=random(16)
  terrain(scene,mat,rng)
  const ridges = new Batch()
  for(let i=0;i<50;i++) {
    const s=rng()*316-86, x=(rng()<.5?1:-1)*(36+rng()*46)
    const h=(10+rng()*26), z=i<38?-s:-188
    ridges.gem(0x768984,x,3,z,19,h,24,1)
    ridges.gem(0x708278,x*.78,1,z,14,h*.75,19,1)
    ridges.gem(0x879965,x*.74,0,z+2,11,h*.649,17)
  }
  ridges.mesh(scene,mat,false)
  const sky = new T.Mesh(new T.SphereGeometry(250,40,20),skyMat)
  sky.frustumCulled=false
  scene.add(sky)
  const distant=distantHouse(mat)
  const houses = [0,1,2].map(()=>{
    const b=new Batch()
    house(b,rng)
    const lod=new T.LOD()
    lod.addLevel(b.mesh(new T.Group(),mat),0)
    lod.addLevel(distant.clone(),38,.105)
    return lod
  })
  for(let j=0;j<17;j++) {
    const s=j*10.09-10
    const plot = new Batch()
    for(const sign of [-1,1]) {
      const x=road(s), y=hill(s)
      if(s<51 || s>91) {
        for(const row of [0,1]) {
          const home=houses[(rng()*3)|0].clone()
          const offset=(sign===1?18:10)+row*8.353
          home.position.set(x+sign*offset,y+row*1.601,-s+row*1.946)
          home.rotation.y=sign===1?PI:0
          scene.add(home)
          tree(plot,rng,home.position.x-sign*3.217,home.position.y,-s+4.812,.786+rng()*.68)
        }
        const wall=x+sign*(sign>0?12.645:7.31)
        plot.box(0xd3b88f,wall,y+.309,-s+4.863,.41,1.731,2.979)
        plot.box(blueTiles,wall,y+1.192,-s+4.863,.583,.143,3.02)
        for(let n=0;n<16;n++)plot.rod(roofTrim,wall-.331,y+1.28,-s+3.56+n*.177,wall+.331,y+1.28,-s+3.56+n*.177,.07,6)
      } else {
        for(let i=0;i<4;i++) {
          tree(plot,rng,x+sign*((sign===1?18:10)+rng()*7),y-.351,-s+i*2.732,.741+rng())
          const d=(sign<0?1:.62)
          plot.gem(0x8b8879,x+sign*(7+rng()*3),y,-s+i*2.281,d*2.16,d*2.18*rng(),2.177)
        }
      }
      for(let i=0;i<15;i++) {
        const k=s+i*.677, a=road(k), v=hill(k)
        const u=a+sign*(4.371+rng()*.452)
        plot.gem(rng()>.5?0xa49779:0xb6a58b,u,v+.066,-k,.246,.15,.205)
        for(let t=0;t<2;t++){
          const px=u+sign*rng()*.477
          plot.rod(rng()>.5?0x8a9639:0x5e7d35,px,v,-k,px+.126,v+.111+rng()*.482,-k-.104,.097,4,true)
        }
        if (rng()<.56) {
          plot.gem(0xe5a337,u,v+.281,-k,.084,.116,.088)
          plot.gem(0xef7155,u+.154,v+.228,-k,.068,.089,.059)
        }
      }
      const post=x+sign*4.987
      plot.rod(0x723a22,post,y,-s,post,y+2.12,-s,.048)
      plot.ball(gold,post,y+2.15,-s,.09)
      plot.box(j%2?red:0x1c706d,post,y+1.592,-s,.51,.906,.044)
      plot.box(gold,post,y+1.604,-s,.256,.256,.06,0,0,PI*.25)
      if(sign<0) {
        const px=x-5.624
        plot.rod(0x704229,px,y,-s,px,y+4.696,-s,.084)
        for(let i=0;i<4;i++) {
          const distance=i*2.521
          const xi=road(s+distance)-5.624, zi=-s-distance
          const yi=hill(s+distance)+4.67-.581*sin(i*PI*.25)
          plot.rod(0x67412b,xi,yi,zi,road(s+distance+2.521)-5.624,
            hill(s+distance+2.521)+4.67-.581*sin((i+1)*PI*.25),zi-2.521,.022,5)
          lantern(plot,xi,yi,zi)
        }
      }
    }
    if(j===14) gateway(plot,132)
    plot.mesh(scene,mat)
  }
  return sky
}
