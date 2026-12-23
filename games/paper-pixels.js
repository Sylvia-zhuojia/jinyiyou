import {size} from './paper-art.js'

const total=size*size
const queue = new Uint32Array(total)
const neighbors = [1,-1,size,-size]

// A cut separates the edge-connected regions. The blank border is never inked.
export function splitPaper(image) {
  const a=image.data, tag=new Uint32Array(total)
  let index=0, largest=0, max=0, count=0
  for(let i=0;i<total;i++){
    if(tag[i]||a[i*4+3]<128) continue
    index++
    let head=0,tail=1
    queue[0]=i;tag[i]=index
    while(head<tail) {
      const j=queue[head++]
      for(const offset of neighbors){
        const next=j+offset
        if(tag[next]||a[next*4+3]<128)continue
        tag[next]=index;queue[tail++]=next
      }
    }
    if(tail>max){largest=index;max=tail}
    if(tail>=70)count++
  }
  if (count<=1) return {count:0}
  const scraps=new ImageData(size,size)
  const loose=new Uint32Array(scraps.data.buffer),paper=new Uint32Array(a.buffer)
  for(let i=0;i<total;i++){
    if(tag[i]&&tag[i]!==largest){loose[i]=paper[i];paper[i]=0}
  }
  return {scraps,count:count-1}
}

// Flood outward only through fibres. Even a narrow through-cut stops a wash.
const dist=new Uint16Array(total)
export function pigment(image,x,y,color,radius) {
  const a=image.data
  x=Math.round(x);y=Math.round(y)
  if(x<0||x>=size||y<0||y>=size)return false
  let i=y*size+x
  if (a[i*4+3]<120)return false
  dist.fill(0)
  let head=0,tail=1
  queue[0]=i;dist[i]=1
  while(head<tail) {
    i=queue[head++]
    const d=dist[i],k=4*i
    const dx=i%size-x,dy=Math.floor(i/size)-y
    const cost=.72*Math.sqrt(dx*dx+dy*dy)+.28*d
    const f=Math.min(1,(1-cost/radius)*1.55)
    const strength=f*f*(3-2*f)*(.53+.12*Math.sin(i*19.31))
    const shade=Math.min(1,.55+(a[k]+a[k+1]+a[k+2])/1040)
    for(let j=0;j<3;j++){
      a[k+j]+=strength*(color[j]*shade-a[k+j])
    }
    if(d<radius-1) for(const o of neighbors) {
      const n=i+o
      if(dist[n]||a[n*4+3]<120)continue
      dist[n]=d+1
      queue[tail++]=n
    }
  }
  return true
}
