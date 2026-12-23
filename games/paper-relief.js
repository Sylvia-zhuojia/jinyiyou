import * as THREE from 'three'
import {size} from './paper-art.js'

const half=size/2
const depth=2.15
const fold=(x,y)=>3.1*Math.sin((x+y*.29)*.024)+4.2*Math.cos((y-x*.62)*.015)+.000048*(x*x+y*y)

// Follow the actual alpha boundary, including isolated apertures made by the player.
// A second face or a drop shadow alone would leave the rim hollow at an angle.
export function cutEdges({data}) {
  const vertices=[]
  function edge(i,j,k,l){
    const x=i-half,y=half-j,r=k-half,s=half-l
    const a=fold(x,y), b=fold(r,s)
    vertices.push(x,y,a,r,s,b,r,s,b-depth,x,y,a,r,s,b-depth,x,y,a-depth)
  }
  for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++){
    const a=4*(y*size+x)+3
    if(data[a]<128)continue
    if(data[a-4]<128)edge(x,y,x,y+1)
    if(data[a+4]<128)edge(x+1,y+1,x+1,y)
    if(data[a-4*size]<128)edge(x+1,y,x,y)
    if(data[a+4*size]<128)edge(x,y+1,x+1,y+1)
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  g.computeVertexNormals()
  return g
}

export function windowRelief(paper, image) {
  if(!window.WebGL2RenderingContext)return null
  const target=document.createElement('canvas')
  const context=target.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})
  if(!context)return null
  const engine=new THREE.WebGLRenderer({canvas:target,context,antialias:true,alpha:true})
  engine.setSize(window.innerWidth<580?896:1280,window.innerWidth<580?896:1280,false)
  const scene=new THREE.Scene()
  const camera=new THREE.PerspectiveCamera(31,1,1,2200)
  camera.position.set(0,0,1520)
  const group=new THREE.Group()
  const map=new THREE.CanvasTexture(paper)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=Math.min(4,engine.capabilities.getMaxAnisotropy())
  const face=new THREE.PlaneGeometry(size,size,156,156)
  const pos=face.attributes.position
  for(let i=0;i<pos.count;i++)pos.setZ(i,fold(pos.getX(i),pos.getY(i)))
  face.computeVertexNormals()
  const cutout=new THREE.MeshStandardMaterial({
    map,side:THREE.DoubleSide,alphaTest:.48,roughness:.87,metalness:0,
    emissiveMap:map,emissive:0xffdb94,emissiveIntensity:.32
  })
  const back=new THREE.Mesh(face,cutout)
  back.position.z=-depth
  const side=new THREE.Mesh(cutEdges(image),new THREE.MeshStandardMaterial({
    color:0x903822,side:THREE.DoubleSide,roughness:.79
  }))
  group.add(new THREE.Mesh(face,cutout),side,back)
  const sun=new THREE.DirectionalLight(0xfff3cf,1.96)
  sun.position.set(-1,1,2)
  scene.add(group,sun,new THREE.HemisphereLight(0xfff2de,0xd4a693,1.66))
  return {
    render(pitch,yaw) {
      group.rotation.set(pitch,yaw,0)
      engine.render(scene,camera)
      return target
    },
    dispose() {
      map.dispose();face.dispose();cutout.dispose()
      side.geometry.dispose();side.material.dispose()
      engine.dispose();engine.forceContextLoss()
    }
  }
}
