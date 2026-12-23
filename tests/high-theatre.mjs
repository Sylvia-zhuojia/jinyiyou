// Build the offline application before running node tests/high-theatre.mjs
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { discover } from '../discover.js'
import { questionFor } from '../rounds.js'

const file=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const dir=mkdtempSync(join(tmpdir(),'jinyou-high-theatre-'))
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const errors=[]
console.log('Screenshots',dir)
const steps={
  async opera(drag,page,level){
    for(let i=0;i<level-1;i++){
      const [x,y]=(await page.locator('.ht-stage canvas').getAttribute('data-flower')).split(',').map(Number)
      const dx=x<240?-103:103,dy=y<128?-43:46
      const path=[[240,145],[240+dx,145+dy,325]]
      if(level===5)path.push([240,145,904])
      await drag(path)
    }
  },
  async leap(drag,page,level){
    for(let i=0;i<level-2;i++){
      const [a,b,x,y]=(await page.locator('.ht-stage canvas').getAttribute('data-jump')).split(',').map(Number)
      await drag([[a,b-43],[x,b-99]])
      await page.waitForTimeout(824)
      if(level===5)await drag([[x,y-43,875]])
      await page.waitForTimeout(515)
    }
  }
}
async function run(touch){
  const page=await browser.newPage({viewport:touch?{width:360,height:640}:{width:1366,height:800},offline:true,hasTouch:touch})
  page.setDefaultTimeout(8000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
  const session=await page.context().newCDPSession(page)
  const send=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y}]})
  const mode=touch?'phone':'desktop'
  for(const id of ['jinju','lion'])for(const level of [4,5]){
    if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue
    try{
      const play=id==='jinju'?steps.opera:steps.leap
      const hash='#'+id+'/'+level
      if(page.url()==='about:blank')await page.goto(file.href+hash)
      else await page.evaluate(h=>{location.hash=h},hash)
      const game=page.locator('.ht-stage[data-id="'+id+'"]')
      await game.waitFor()
      await game.locator('small').filter({hasText:'第'+level+'关'}).waitFor()
      await page.evaluate(()=>document.fonts.ready)
      await page.waitForFunction(()=>document.querySelector('.ht-stage img')?.naturalWidth>10)
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
      const canvas=game.locator('canvas')
      const box=await canvas.boundingBox()
      const state=await game.evaluate(el=>{
        const c=el.querySelector('canvas'),ctx=c.getContext('2d')
        const a=ctx.getImageData(0,0,c.width,c.height).data
        const pixels=new Uint32Array(a.buffer).reduce((s,v)=>s+(v!==0),0)
        const off=[...el.querySelectorAll('canvas,header,footer,strong,output,h2')].some(e=>{
          const r=e.getBoundingClientRect()
          return r.left<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5
        })
        return {pixels,off}
      })
      assert(!state.off&&state.pixels>10000,JSON.stringify(state))
      const path=join(dir,mode+'-'+id+'-'+level+'.png')
      await page.screenshot({path})
      async function drag(points){
        for(const [i,[u,v,hold]] of points.entries()){
          const x=box.x+box.width*u/480,y=box.y+box.height*v/360
          if(touch)await send(i?'touchMove':'touchStart',x,y)
          else{
            await page.mouse.move(x,y,{steps:i&&points.length<7?5:1})
            if(i===0)await page.mouse.down()
          }
          if(hold)await page.waitForTimeout(hold)
        }
        if(touch)await send('touchEnd')
        else await page.mouse.up()
      }
      assert.equal(await page.locator('.jy-check').count(),0)
      await play(drag,page,level)
      const dialog=page.locator('dialog[open]')
      await dialog.waitFor()
      const check=dialog.locator('.jy-check')
      const [clue,answer,other]=questionFor(discover.find(g=>g.id===id),level)
      await check.waitFor()
      assert.equal(await check.locator('strong').innerText(),clue)
      await check.locator('button').filter({hasText:other}).click()
      assert.match(await check.locator('p').innerText(),/再想想/)
      assert.equal(await dialog.locator('.level-proof').count(),0)
      assert.equal(await page.evaluate(([id,l])=>!!JSON.parse(localStorage.getItem('jinyou-marks')||'{}')[id]?.levels[l],[id,level]),false)
      await check.locator('button').filter({hasText:answer}).click()
      await dialog.locator('.level-proof').waitFor()
      assert.equal(await check.count(),0)
      assert.match(await dialog.locator('.proof-note').innerText(),/答对了/)
      await page.screenshot({path:join(dir,mode+'-'+id+'-'+level+'-win.png')})
      const title=await dialog.locator('.level-proof').innerText()
      assert(title.includes((level-3)+' / 5'),title)
      console.log(mode,id,level,'ok')
    }catch(e){
      console.error(id,errors,await page.locator('.ht-stage').allTextContents())
      await page.screenshot({path:join(dir,'failure.png')})
      throw e
    }
  }
  await page.close()
}

try{
  await run(true)
  await run(false)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
