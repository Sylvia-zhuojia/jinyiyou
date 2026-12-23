// Usage: node scripts/seal-gallery.mjs [destination]. The renderer uses Ego Lite
// so exported images exercise the same SVG implementation as the game.
import {execFileSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,unlinkSync,rmdirSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {games} from '../catalog.js'
import {albums} from '../festivals.js'
import {discover} from '../discover.js'
import {scene} from '../seal-scenes.js'
import {sealFrame} from '../seal-frame.js'
import {stampNote} from '../seal-notes.js'

const all=[...games,...discover,...albums]
const size=10,folios=Math.ceil(all.length/size)
const out=resolve(process.argv[2]||'.')
const temp=mkdtempSync(join(tmpdir(),'jin-gallery-'))
const input=join(temp,'gallery.json')
const entries=all.map(g=>({
  name:g.label,city:g.city,
  marks:Array.from({length:5},(_,i)=>{
    const drawing=scene(g.id,i+1)
    if(!drawing)throw Error(g.id+' / '+(i+1)+' missing illustration')
    const {svg}=sealFrame(g.id,i+1,true,g.city,'壹贰叁肆伍'[i],drawing)
    return {svg,name:stampNote(g.id,i+1).name}
  })
}))

async function draw({start,rows,total,folio,folios}){
  const c=document.createElement('canvas')
  const width=c.width=1920,height=c.height=325+rows.length*313
  const ctx=c.getContext('2d')
  const ink='#164b47',gold='#906322',gilt='#ceaf76'
  const pad=i=>(''+i).padStart(2,'0')
  function write(str,x,y,px,color=ink,align='left',family='Songti SC'){
    ctx.fillStyle=color
    ctx.font='700 '+px+'px "'+family+'",serif'
    ctx.textAlign=align;ctx.textBaseline='middle'
    ctx.fillText(str,x,y)
  }
  function rule(y){
    ctx.beginPath();ctx.strokeStyle=gilt;ctx.lineWidth=1.25
    ctx.moveTo(65,y);ctx.lineTo(width-65,y);ctx.stroke()
  }
  ctx.fillStyle='#fcfaf1';ctx.fillRect(0,0,width,height)
  ctx.strokeStyle=ink;ctx.lineWidth=5;ctx.strokeRect(22,22,width-44,height-44)
  ctx.strokeStyle=gilt;ctx.lineWidth=2;ctx.strokeRect(32,32,width-64,height-64)
  write('晋艺游',80,102,74,ink,'left','Kaiti SC')
  write('山西非遗 · 集章图录',352,105,50)
  write('全 '+total+' 枚       '+pad(folio)+' / '+pad(folios),width-84,105,39,gold,'right')
  rule(167)
  write('项目 / 地区',80,217,33,gold)
  for(let j=0;j<5;j++)write('第'+'一二三四五'[j]+'关',583+j*281,217,33,gold,'center')
  rule(261)
  for(const [i,g] of rows.entries()){
    const cy=417+i*313,chars=Array.from(g.name)
    const split=chars.length<=8?chars.length:g.name.endsWith('酿制技艺')?chars.length-4:Math.max(6,Math.ceil(chars.length/2))
    const second=chars.slice(split).join('')
    write(pad(start+i+1)+'   ·   '+g.city,80,cy-(second?62:43),31,gold)
    write(chars.slice(0,split).join(''),80,cy+(second?-1:28),42)
    if(second)write(second,80,cy+55,42)
    for(const [j,{svg,name}] of g.marks.entries()){
      const x=583+j*281
      const image=new Image()
      image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg width="550" height="550" '))
      await image.decode()
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
      ctx.drawImage(image,x-128,cy-147,256,256)
      write(name,x,cy+124,31,ink,'center')
    }
    rule(cy+157)
  }
  return c.toDataURL('image/png').split(',')[1]
}

function run(input){
  return execFileSync('ego-browser',['nodejs'],{input,encoding:'utf8',maxBuffer:2048*1024,stdio:['pipe','pipe','inherit']})
}
mkdirSync(out,{recursive:true})
writeFileSync(input,JSON.stringify(entries))
try{
  const space=Number(process.env.SEAL_EGO_SPACE||0)
  const source=`
    const task=await taskSpace(${space||'"晋艺游集章图录导出"'})
    const page=task.page("p1")
    const fs=await import('node:fs/promises')
    const entries=JSON.parse(await fs.readFile(${JSON.stringify(input)},'utf8'))
    const draw=${draw.toString()}
    await page.goto('about:blank')
    console.log('SPACE='+task.spaceId)
    for(let i=0;i<${folios};i++){
      const start=i*${size}
      const data=await page.evaluate(draw,{start,rows:entries.slice(start,start+${size}),total:entries.length*5,folio:i+1,folios:${folios}})
      const path=${JSON.stringify(join(out,'晋艺游-集章图录-'))}+(''+(i+1)).padStart(2,'0')+'.png'
      const png=Buffer.from(data,'base64')
      await fs.writeFile(path,png)
      console.log(path,png.length)
    }`
  const result=run(source)
  console.log(result.trim())
  const created=result.match(/SPACE=(\d+)/)?.[1]
  if(!space&&created)run('const task=await taskSpace('+created+'); await task.finish({keep:[]})')
}finally{
  unlinkSync(input)
  rmdirSync(temp)
}
