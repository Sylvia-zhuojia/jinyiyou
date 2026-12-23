import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdtempSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {claim} from './claim.mjs'

const dir=mkdtempSync(tmpdir()+'/print-start-')
const file=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
console.log(dir)
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined})
const errors=[]
try{
  for(const [width,height] of [[360,640],[1366,768],[720,360],[320,568]]){
    const touch=width<1000
    const p=await browser.newPage({viewport:{width,height},hasTouch:touch,offline:true})
    const cd=await p.context().newCDPSession(p)
    p.setDefaultTimeout(4800)
    p.on('pageerror',e=>errors.push([width,e.message]))
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push([width,r.url()])})
    const get=selector=>p.locator(selector)
    const shot=label=>p.screenshot({path:dir+'/'+width+'-'+label+'.png'})
    const gesture=async (canvas,points)=>{
      const box=await canvas.boundingBox()
      const [w,h]=await canvas.evaluate(el=>[el.width/2,el.height/2])
      for(const [i,[u,v]] of points.entries()){
        const x=box.x+box.width*u/w,y=box.y+box.height*v/h
        assert(x>0&&x<width&&y>0&&y<height,'stroke outside screen')
        if(touch)await cd.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
        else{
          await p.mouse.move(x,y)
          if(!i)await p.mouse.down()
        }
      }
      if(touch)await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      else await p.mouse.up()
    }
    const next=async level=>{
      await claim(p,'print',level)
      assert(await get('.jy-preview').evaluate(async el=>{await el.decode();return el.naturalWidth>900}))
      const button=get('.level-actions [data-ui=play]')
      if(touch)await button.tap()
      else await button.click()
      await p.waitForURL(file.href+'#print/'+(level+1))
    }
    try{
      await p.goto(file.href+'#print/1')
      const paper=get('.fc-view canvas'),plate=get('.sc2 canvas')
      await paper.waitFor()
      await p.evaluate(()=>document.fonts.ready)
      for(let row=0;row<6;row++)await gesture(paper,Array.from({length:5},(_,i)=>[179+i*45,67+row*60]))
      await p.getByRole('button',{name:'揭起印纸'}).waitFor()
      await shot('before-peel')
      // One move can reach 100% before the next frame gets a chance to run.
      await gesture(paper,[[380,385],[380,12]])
      await get('dialog[open] .jy-check').waitFor()
      await next(1)
      for(const [i,path] of [
        [[161,104],[360,110],[211,285],[378,298]],
        [[270,57],[270,340]],
        [[109,198],[426,198]]
      ].entries()){
        await get('.sc2[data-step="'+i+'"]').waitFor()
        await shot('block-'+i)
        if(i===0)for(const point of path)await gesture(plate,[point])
        else await gesture(plate,path)
      }
      await next(2)
      await get('.blockprint[data-lesson="0"] .bp-frame canvas').waitFor()
      await shot('third')
      const guide=get('.bp-guide output')
      const old=await guide.innerText()
      const arrow=get('[data-press=left]')
      if(touch)await arrow.tap()
      else await arrow.click()
      assert.notEqual(await guide.innerText(),old)
      console.log(width,'woodprint 1 → 2 → 3 passed')
    }catch(e){
      const state=await get('body').innerText()
      errors.push([width,e.message.slice(0,280),state.slice(0,360)])
      await shot('error')
      console.log(errors.at(-1))
    }finally{await p.close()}
  }
}finally{await browser.close()}
assert.deepEqual(errors,[])
