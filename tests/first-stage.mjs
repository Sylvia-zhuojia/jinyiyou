// Build the offline application before running node tests/first-stage.mjs
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { discover } from '../discover.js'
import { questionFor } from '../rounds.js'

const file=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const dir=mkdtempSync(join(tmpdir(),'jinyou-stage-'))
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const errors=[]
console.log('Screenshots',dir)
const steps={
  async jinju(drag){
    await drag([[240,220],[102,220,320],[384,220,340]])
  },
  async puju(drag){
    await drag([[130,218],[355,218],[130,218],[355,218],[130,218]])
  },
  async sheng(drag){
    for(const x of [151,331,241])await drag([[x,174,960]])
  },
  async bloom(drag){
    await drag([[350,285],[105,103]])
    await drag([[130,285],[375,103]])
  },
  async lion(drag){
    await drag([[88,287],[258,121]])
    await drag([[258,156],[258,333]])
  },
  async parasol(drag){
    await drag(Array.from({length:11},(_,i)=>{
      const a=-1.02+i*.227
      return [240+212*Math.sin(a),257-212*Math.cos(a)]
    }))
  },
  async suona(drag){
    for(const length of [198,198,1240])await drag([[249,135,length]])
  },
  async cymbals(drag){
    await drag([[365,163],[212,163],[364,163],[212,163]])
  },
  async power(drag){
    await drag([[116,82]])
    await drag([[364,41],[364,110]])
    await drag([[116,252,860]])
    await drag([[364,252]])
    await drag([[364,252]])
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
  for(const [id,play] of Object.entries(steps)){
    if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue
    try{
      const hash='#'+id+'/1'
      if(page.url()==='about:blank')await page.goto(file.href+hash)
      else await page.evaluate(h=>{location.hash=h},hash)
      const game=page.locator('.fs-game[data-id="'+id+'"]')
      await game.waitFor()
      await page.evaluate(()=>document.fonts.ready)
      await page.waitForFunction(()=>document.querySelector('.fs-game img')?.naturalWidth>10)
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
      const path=join(dir,mode+'-'+id+'.png')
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
      await play(drag)
      const dialog=page.locator('dialog[open]')
      await dialog.waitFor()
      const check=dialog.locator('.jy-check')
      const [clue,answer,other]=questionFor(discover.find(g=>g.id===id),1)
      await check.waitFor()
      assert.equal(await check.locator('strong').innerText(),clue)
      await check.locator('button').filter({hasText:other}).click()
      assert.match(await check.locator('p').innerText(),/再想想/)
      assert.equal(await dialog.locator('.level-proof').count(),0)
      assert.equal(await page.evaluate(id=>!!JSON.parse(localStorage.getItem('jinyou-marks')||'{}')[id],id),false)
      await check.locator('button').filter({hasText:answer}).click()
      await dialog.locator('.level-proof').waitFor()
      assert.equal(await check.count(),0)
      assert.match(await dialog.locator('.proof-note').innerText(),/答对了/)
      await page.screenshot({path:join(dir,mode+'-'+id+'-win.png')})
      const title=await dialog.locator('.level-proof').innerText()
      assert(title.includes('1 / 5'),title)
      console.log(mode,id,'ok')
    }catch(e){
      console.error(id,errors,await page.locator('.fs-game').allTextContents())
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
