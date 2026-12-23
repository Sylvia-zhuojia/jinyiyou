import {chromium} from 'playwright'
import {tmpdir} from 'node:os'
import {mkdtempSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {claim} from './claim.mjs'
const out=mkdtempSync(tmpdir()+'/village-')
console.log(out)
const file='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(file)?file:undefined})
function solve(){
 const q=[[[[0,1,2],[1,2,0],[2,0,1],[]],[]]],seen=new Set()
 for(const [s,m] of q){
  const hash=JSON.stringify(s)
  if(seen.has(hash))continue
  seen.add(hash)
  if(s.every((v,i)=>v.every(x=>x===i)))return m
  for(const [a,y] of s.entries())for(const [b,z] of s.entries())if(y.length&&a!==b&&z.length<3){
   const copy=s.map(a=>a.slice())
   copy[b].push(copy[a].pop());q.push([copy,[...m,[a,b]]])
  }
 }
}
const solution=solve()
console.log(solution)
const errors=[]
try{
 for(const [width,height] of [[320,568],[720,360],[1366,768]]){
  const touch=width<1000
  const p=await browser.newPage({viewport:{width,height},offline:true,hasTouch:touch})
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(4600)
  const client=await p.context().newCDPSession(p)
  const btn=async k=>p.locator('[data-vi="'+k+'"]')[touch?'tap':'click']()
  for(const id of ['vinegar','fenjiu'])for(const level of [4,5]){
   await p.goto(new URL('../dist/index.html#'+id+'/'+level,import.meta.url).href)
   const board=p.locator('.vi-board svg')
   await board.waitFor()
   await p.evaluate(()=>document.fonts.ready)
   const frame=await board.boundingBox()
   console.log(width,id,level,frame)
   assert(frame.x>=-1&&frame.x+frame.width<=width+1&&frame.y+frame.height<=height+1)
   const event=async(...points)=>{
    for(const [i,[a,b]] of points.entries()){
     const x=frame.x+frame.width*a/540,y=frame.y+frame.height*b/370
     if(touch)await client.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
     else{await p.mouse.move(x,y,{steps:i?4:1});if(!i)await p.mouse.down()}
    }
    if(touch)await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await p.mouse.up()
   }
   await p.screenshot({path:out+'/'+width+id+level+'.png'})
   if(id==='vinegar'&&level===4){
    for(const pt of [[79,95],[186,176],[300,264],[99,278],[186,176],[292,84]])await event(pt)
    for(const pt of [[95,124],[186,88],[281,133],[97,229],[194,270],[280,224]])await event(pt,[452,224])
   }else if(id==='vinegar'){
    await btn('shift')
    await p.locator('.vi-board + article .bad').waitFor()
    const set=[1,0,1]
    await btn('pair')
    await event([95,190])
    await btn('back')
    await btn('pair')
    for(let i=0;i<4;i++){
      const goals=(await board.getAttribute('data-goals')).split(',').map(Number)
      for(const [i,k] of goals.entries())while(set[i]!==k){await event([95+i*175,190]);set[i]=(set[i]+1)%3}
      await btn('shift')
    }
   }else if(level===4){
    for(let r=0;r<2;r++){
     const items=await board.evaluate(el=>[...el.querySelectorAll('[data-sample]')].map(g=>{
       const {e:x,f:y}=g.firstElementChild.transform.baseVal.consolidate().matrix
       return [x,y,+g.dataset.sample]
     }))
     for(const k of [0,1,2])assert.equal(items.filter(item=>item[2]===k).length,3)
     assert.equal(items.length,9)
     for(const [x,y,k] of items)await event([x,y],[96+k*174,277])
    }
   }else{
    await event([68,172],[473,173]);await btn('undo')
    if(width===320){
     await btn('remix')
     for(let m=0;m<20;m++){
       const v=JSON.parse(await board.getAttribute('data-stacks'))
       if(v.every((arr,i)=>arr.every(k=>k===i)))break
       await btn('move-tip')
       const col=Number((await p.locator('.vi-board + article p').innerText()).match(/放到第 (\d) 列/)[1])-1
       await event([68+col*135,168])
     }
    }else for(const [a,b] of solution)await event([68+a*135,168],[68+b*135,173])
   }
   await claim(p,id,level)
   console.log(width,id,level,'passed')
  }
  await p.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
