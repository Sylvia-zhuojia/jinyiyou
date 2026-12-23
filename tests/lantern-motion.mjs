import {chromium} from 'playwright'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {claim} from './claim.mjs'

const dir=mkdtempSync(tmpdir()+'/lantern-motion-')
console.log(dir)
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--enable-unsafe-swiftshader']})
const url=pathToFileURL(process.env.DISCOVER_HTML||'dist/index.html').href
const errors=[]
try{
  for(const tilt of [false,true])for(const [id,level] of [['lantern',4],['sx15106',5]]){
    const lantern=id==='lantern'
    const p=await browser.newPage({viewport:tilt?{width:360,height:640}:{width:1366,height:768},offline:true,hasTouch:tilt})
    p.setDefaultTimeout(8000)
    p.on('pageerror',e=>errors.push(e.message))
    const tag=id+(tilt?'-tilt':'-keys')
    const counter=lantern?'.cm-stage output':'.rv-night aside b'
    const sample=val=>p.evaluate(([lamp,n])=>{
      window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{gamma:lamp?n:0,beta:lamp?0:n}))
    },[lantern,val])
    const hit=n=>p.locator(counter).filter({hasText:n+' /'}).waitFor()
    try{
      await p.goto(url+'#'+id+'/'+level)
      await hit(0)
      await p.evaluate(()=>document.fonts.ready)
      if(tilt){
        await p.locator('.jy-motion').tap()
        await p.locator('.jy-motion[aria-pressed=true]').waitFor()
        await sample(0)
      }
      const photo=t=>p.screenshot({path:dir+'/'+tag+t+'.png'})
      await photo('-start')
      const cv=p.locator('#stage canvas').first()
      const read=()=>cv.evaluate(el=>{
        const c=document.createElement('canvas')
        c.width=175;c.height=175
        const ctx=c.getContext('2d')
        ctx.drawImage(el,0,0,175,175)
        const data=new Uint32Array(ctx.getImageData(0,0,175,175).data.buffer)
        return [new Set(data).size,data.reduce((a,b)=>a+b,0)]
      })
      const [colors,start]=await read()
      assert(colors>130)
      for(let i=0;i<3;i++){
        if(lantern){
          for(let j=0;j<95;j++){
            if(!(await p.locator(counter).innerText()).startsWith(i+' /'))break
            if(tilt){await sample(i===2?22:-22);await p.waitForTimeout(25)}
            else await p.keyboard.press(i===2?'ArrowRight':'ArrowLeft')
          }
          if(tilt)for(let k=0;k<8;k++)await sample(0)
        }else{
          const key=i===1?'ArrowDown':'ArrowUp'
          if(!tilt)await p.keyboard.down(key)
          for(let j=0;j<75;j++){
            if(tilt)await sample(i===1?21:-21)
            await p.waitForTimeout(20)
            if((await p.locator('.rv-night output').innerText()).includes('对准了'))break
          }
          if(tilt)for(let k=0;k<8;k++)await sample(0)
          else await p.keyboard.up(key)
        }
        await hit(i+1)
      }
      await photo('-done')
      assert.notEqual(start,(await read())[1])
      await claim(p,id,level)
      console.log(tag,'passed')
    }catch(e){
      await p.screenshot({path:dir+'/'+tag+'-error.png'})
      console.log(tag,await p.locator('#stage').innerText())
      throw e
    }finally{await p.close()}
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
