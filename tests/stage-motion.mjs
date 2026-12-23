import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'

const file=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const dir=mkdtempSync(join(tmpdir(),'jy-sensors-'))
console.log(dir)
const errors=[]
try{
  for(const touch of [false,true]){
    const p=await browser.newPage({hasTouch:touch,viewport:touch?{width:390,height:844}:{width:1366,height:768},offline:true})
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(4800)
    const orient=(x,y)=>p.evaluate(([x,y])=>{
      for(let i=0;i<7;i++)window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{gamma:x,beta:32+y}))
    },[x,y])
    const enable=async()=>{
      await p.locator('.jy-motion').tap()
      await p.locator('.jy-motion[aria-pressed=true]').waitFor()
    }
    for(const tier of [4,5]){
      await p.goto(file.href+'#jinju/'+tier)
      const canvas=p.locator('canvas[data-flower]')
      await canvas.waitFor()
      if(touch){await enable();await orient(0,0)}
      for(let i=0;i<tier-1;i++){
        const [x,y]=(await canvas.getAttribute('data-flower')).split(',').map(Number)
        const a=x<240?-1:1,b=y<128?-1:1
        const keys=tier===4?[a<0?'ArrowLeft':'ArrowRight',b<0?'ArrowUp':'ArrowDown']:[a<0?'a':'d',b<0?'w':'s']
        if(touch)await orient(a*22,b*22)
        else for(const key of keys)await p.keyboard.down(key)
        if(tier===5)await p.waitForFunction(()=>document.querySelector('.ht-stage output')?.textContent.includes('中间'))
        else await p.waitForFunction(n=>document.querySelectorAll('.fs-meter .on').length===n,i+1)
        if(touch)await orient(0,0)
        else for(const key of keys)await p.keyboard.up(key)
        await p.waitForFunction(n=>document.querySelectorAll('.fs-meter .on').length===n,i+1)
      }
      await p.screenshot({path:join(dir,(touch?'tilt':'keys')+tier+'.png')})
      await p.locator('.jy-check').waitFor()
      console.log(touch?'orientation':'keyboard','jinju',tier,'passed')
    }
    if(touch){
      await p.goto(file.href+'#drum/4')
      await enable()
      const shake=()=>p.evaluate(()=>{
        for(const x of [0,13])window.dispatchEvent(new DeviceMotionEvent('devicemotion',{acceleration:{x,y:0,z:0}}))
      })
      await shake()
      assert.equal(await p.locator('.jg-pads .is-hit').count(),0)
      await p.locator('[data-op=free]').tap()
      await p.waitForTimeout(310)
      await shake()
      await p.locator('[data-hit="0"].is-hit').waitFor()
      await p.locator('[data-hit="4"]').tap()
      await p.locator('[data-hit="4"].is-hit').waitFor({state:'hidden'})
      await p.waitForTimeout(310)
      await shake()
      await p.locator('[data-hit="4"].is-hit').waitFor()
      await p.screenshot({path:join(dir,'shake.png')})
      await p.locator('.jy-motion').tap()
      await p.waitForTimeout(310)
      await shake()
      assert.equal(await p.locator('.jg-pads .is-hit').count(),0)
      console.log('shake drum passed')
    }
    await p.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
