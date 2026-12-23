// Build the offline application before running node tests/trace-play.mjs
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { discover } from '../discover.js'
import { questionFor } from '../rounds.js'

const file=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const dir=mkdtempSync(join(tmpdir(),'jinyou-trace-'))
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const errors=[]
console.log('Screenshots',dir)
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const steps={
  async jinju(drag){
    for(const s of [-1,1])await drag(sample(10,u=>[240+s*(48+143*u),126-86*Math.sin(Math.PI*u)+31*u]))
  },
  async lion(drag,page){
    for(let i=0;i<3;i++){
      const x=70+i*112,y=245-i*61
      await drag([[x,y],[x+112,y-61]])
      await page.waitForTimeout(625)
    }
  },
  async parasol(drag){
    const arc=sample(14,u=>[58+364*u,190-116*Math.sin(Math.PI*u)])
    await drag(arc)
    await drag([...arc].reverse())
  },
  async lacquer(drag){
    await drag([[365,148],[119,148]])
    for(const y of [82,145,205,254])await drag([[93,y],[383,y]])
  },
  async tiger(drag){
    for(const s of [-1,1])for(const p of sample(4,u=>[240+s*(44+102*u),208-27*Math.sin(Math.PI*u)+33*u]))await drag([p])
  },
  async bloom(drag){
    await drag([[58,236],[116,202],[177,225],[227,222],[271,73],[325,116],[373,147],[428,105]])
  },
  async blackglaze(drag,page){
    const five=page.viewportSize().width>1000
    await drag([[five?309:170,201]])
    for(const s of five?[-1,-.45,0,.45,1]:[-1,0,1]){
      await drag(sample(7,u=>[240+s*109*u+Math.sin(u*Math.PI)*(s?12:18),236-(125-53*Math.abs(s))*u-25*Math.sin(Math.PI*u)]))
    }
  },
  async embroidery(drag){
    await drag(sample(36,u=>{
      const a=Math.PI*(2*u-.5),r=101+22*Math.cos(10*Math.PI*u)
      return [240+r*Math.cos(a),175+r*Math.sin(a)]
    }))
  },
  async lantern(drag){
    await drag([[240,184],[186,138],[156,112],[141,112]])
    await drag([[240,288],[240,341]])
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
      const level=['jinju','lion','parasol'].includes(id)?2:3
      const hash='#'+id+'/'+level
      if(page.url()==='about:blank')await page.goto(file.href+hash)
      else await page.evaluate(h=>{location.hash=h},hash)
      const game=page.locator('.tp-game[data-id="'+id+'"]')
      await game.waitFor()
      await page.evaluate(()=>document.fonts.ready)
      await page.waitForFunction(()=>document.querySelector('.tp-game img')?.naturalWidth>10)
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
      await play(drag,page)
      const dialog=page.locator('dialog[open]')
      await dialog.waitFor()
      const check=dialog.locator('.jy-check')
      const [clue,answer,other]=questionFor(discover.find(g=>g.id===id),level)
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
      console.error(id,errors,await page.locator('.tp-game').allTextContents())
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
