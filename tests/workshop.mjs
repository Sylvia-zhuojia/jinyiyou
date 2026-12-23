import {claim} from './claim.mjs'
import { chromium } from 'playwright'
import { existsSync,mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { workshopData } from '../workshop-data.js'

const html=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const dir=mkdtempSync(tmpdir()+'/workshop-')
console.log(dir)
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined,args:['--enable-unsafe-swiftshader']})
const errors=[]
async function play(id,k,viewport){
  const name=id+k+'-'+viewport.width
  const mobile=viewport.width<900
  const p=await browser.newPage({offline:true,hasTouch:mobile,viewport})
  const cd=mobile?await p.context().newCDPSession(p):null
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>errors.push(e.message))
  try{
    await p.goto(html.href+'#'+id+'/'+k)
    if(id==='cart'){
      const c=p.locator('.lc canvas')
      await c.waitFor()
      const wait=()=>p.waitForFunction(()=>document.querySelector('.lc canvas')?.dataset.next)
      const shot=key=>p.screenshot({path:dir+'/'+name+key+'.png'})
      await shot('start')
      await wait()
      const pixels=()=>c.evaluate(can=>{
        const small=document.createElement('canvas')
        small.width=160;small.height=110
        const ctx=small.getContext('2d')
        ctx.drawImage(can,0,0,160,110)
        return new Set(new Uint32Array(ctx.getImageData(0,0,160,110).data.buffer)).size
      })
      const start=await pixels()
      assert(start>400)
      const r=await c.boundingBox()
      const fire=async (type,x,y)=>{
        if(mobile)await cd.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:type==='End'?[]:[{x:x+r.x,y:y+r.y}]})
        else if(type==='End')await p.mouse.up()
        else{await p.mouse.move(x+r.x,y+r.y);if(type==='Start')await p.mouse.down()}
      }
      const drag=async(x,y,u,v)=>{
        await fire('Start',x,y)
        await fire('Move',(x+u)/2,(y+v)/2)
        await fire('Move',u,v)
        await fire('End')
      }
      const n=k===5?4:8
      for(let i=0;i<n;i++){
        await wait()
        const [x,y,u,v]=(await c.getAttribute('data-next')).split(',').map(Number)
        for(const [a,b] of [[x,y],[u,v]]){
          assert(a>13&&a<r.width-13&&b>13&&b<r.height-13)
          assert(await c.evaluate((can,[x,y])=>document.elementFromPoint(x,y)===can,[a+r.x,b+r.y]))
        }
        await shot('-'+i)
        if(!i){
          await drag(x,y,x+6,y+1)
          assert.equal(await c.getAttribute('data-count'),'0')
        }
        await drag(x,y,u,v)
        await p.waitForFunction(j=>+document.querySelector('.lc canvas').dataset.count===j,i+1)
        if(i+1<n&&(k===5||i%2===1))await p.locator('[data-rig=next]').click()
      }
      await p.waitForFunction(()=>document.querySelector('.lc canvas')?.dataset.busy==='0')
      await shot('done')
      assert.notEqual(await pixels(),start)
      await claim(p,id,k)
      console.log(name,'passed');return
    }
    const board=p.locator('.ws-stage canvas')
    await board.waitFor()
    await p.waitForFunction(()=>document.querySelector('.ws-stage canvas').dataset.next||document.querySelector('.ws-stage canvas').dataset.tension)
    await p.screenshot({path:dir+'/'+name+'.png'})
    const r=await board.boundingBox()
    const pixelCount=await board.evaluate(c=>{
      const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data
      return new Set(new Uint32Array(data.buffer)).size
    })
    assert(pixelCount>200)
    {
      const total={cart:[8],shadow:[3,6]}[id][k-4]
      for(let i=0;i<total;i++){
        await p.waitForFunction(()=>document.querySelector('.ws-stage canvas').dataset.next)
        const [x,y,u,v]=(await board.getAttribute('data-next')).split(',').map(Number)
        const via=id==='shadow'?(await board.getAttribute('data-via')).split(',').map(Number):[(x+u)/2,(y+v)/2]
        if(id==='shadow'&&!i){
          await p.mouse.move(r.x+x*r.width/700,r.y+y*r.height/500)
          await p.mouse.down()
          await p.mouse.move(r.x+u*r.width/700,r.y+v*r.height/500,{steps:3})
          await p.mouse.up()
          assert.equal(await board.getAttribute('data-count'),'0')
          assert.match(await p.locator('.ws-footer p').innerText(),/碰到黑结/)
        }
        for(const [a,[px,py]] of [[x,y],via,[u,v]].entries()){
          const pt={x:r.x+px*r.width/700,y:r.y+py*r.height/500}
          if(mobile)await cd.send('Input.dispatchTouchEvent',{type:a?'touchMove':'touchStart',touchPoints:[pt]})
          else{await p.mouse.move(pt.x,pt.y);if(!a)await p.mouse.down()}
        }
        if(mobile)await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
        else await p.mouse.up()
        await p.waitForFunction(j=>+document.querySelector('.ws-stage canvas').dataset.count===j,i+1)
      }
    }
    await p.screenshot({path:dir+'/'+name+'-done.png'})
    const q=workshopData[id][k-4].quiz
    const answer=p.locator('dialog[open] .jy-check button').filter({hasText:q[1]})
    if(mobile)await answer.tap()
    else await answer.click()
    await p.locator('dialog[open] .level-proof').waitFor()
    console.log(name,'passed')
  }catch(e){
    errors.push([name,e.message])
    console.log(name,e.message,await p.locator('body').innerText())
    await p.screenshot({path:dir+'/'+name+'-fail.png'})
  }finally{await p.close()}
}
try{
  for(const viewport of [{width:360,height:640},{width:1366,height:800},{width:320,height:568},{width:720,height:360}]){
    for(const k of [4,5])await Promise.all((process.env.ONLY_CART||[320,720].includes(viewport.width)?['cart']:['cart','shadow']).map(id=>play(id,k,viewport)))
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
