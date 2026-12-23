import {chromium} from 'playwright'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {claim} from './claim.mjs'

const dir=mkdtempSync(tmpdir()+'/glaze-')
const base=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const fallback=process.env.NO_WEBGL==='1'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined,args:fallback?['--disable-webgl','--disable-webgl2']:[]})
const errors=[]
console.log('Screenshots',dir)
async function test([width,height]){
  const touch=width<800
  const p=await browser.newPage({viewport:{width,height},offline:true,hasTouch:touch})
  p.setDefaultTimeout(6000)
  p.on('pageerror',err=>errors.push(err.message))
  const point=p.locator('[data-paint]')
  const click=el=>touch?el.tap():el.click()
  const fire=k=>click(p.locator('[data-glaze="'+k+'"]'))
  const pixels=()=>p.locator('.glaze-work canvas').evaluate(el=>{
    const sample=document.createElement('canvas')
    sample.width=sample.height=64
    const c=sample.getContext('2d')
    c.drawImage(el,0,0,64,64)
    const data=c.getImageData(0,0,64,64).data
    let opaque=0,bright=0,hash=0
    for(let j=0;j<data.length;j+=4){
      if(data[j+3]>80)opaque++
      if(data[j]>125)bright++
      hash=(hash*17+data[j]+data[j+1])%100000007
    }
    return {opaque,bright,hash}
  })
  for(let level=1;level<=5;level++){
    const name=width+'-'+level
    try{
      await p.goto(base.href+'#sx23555/'+level)
      await p.locator('.glaze-school').waitFor()
      if(fallback)assert(await p.locator('.glaze-work canvas').evaluate(el=>!!el.getContext('2d')&&['webgl','webgl2'].every(k=>!document.createElement('canvas').getContext(k))))
      await p.screenshot({path:dir+'/'+name+'.png'})
      const before=await pixels()
      assert.ok(before.opaque>1800&&before.bright>1000,name+' plate '+JSON.stringify(before))
      const clipped=await p.locator('.glaze-school').evaluate(root=>[...root.querySelectorAll('button,input,canvas,.glaze-tip')].filter(el=>{
        const b=el.getBoundingClientRect()
        return b.width<16||b.height<16||b.left<0||b.right>innerWidth+.5||b.top<0||b.bottom>innerHeight+.5
      }).map(el=>el.outerHTML.slice(0,75)))
      assert.deepEqual(clipped,[])
      if(level===1||level===2||level===4){
        for(let j=0;j<[0,19,18,0,25][level];j++)await click(point.first())
        if(level===2)await fire('fire')
      }else if(level===3){
        await click(p.locator('[data-paint="1"]'))
        await p.locator('.glaze-tip.bad').waitFor()
        for(let k=0;k<3;k++){
          await click(p.locator('[data-color="'+k+'"]'))
          for(let j=k;j<12;j+=3)await click(p.locator('[data-paint="'+j+'"]'))
        }
      }else{
        const slider=p.locator('.glaze-heat input')
        let n=0
        for(let stage=0;stage<3;stage++){
          const value=Number(await slider.getAttribute('data-goal'))
          const diff=value-(+await slider.inputValue())
          for(let j=0;j<Math.abs(diff);j++)await slider.press(diff<0?'ArrowLeft':'ArrowRight')
          await p.waitForFunction(n=>document.querySelector('.glaze-layout output')?.textContent===n+' / 3',++n)
        }
        await fire('keep')
        await p.locator('.glaze-tip.bad').waitFor()
        const front=await pixels()
        await fire('inspect')
        await p.screenshot({path:dir+'/'+name+'-side.png'})
        let side=await pixels()
        assert.notEqual(side.hash,front.hash)
        assert.notEqual(side.hash,before.hash)
        if(fallback){
          const box=await p.locator('.glaze-work canvas').boundingBox()
          const x=box.x+box.width/2,y=box.y+box.height/2
          const cdp=await p.context().newCDPSession(p)
          for(const [dx,dy] of [[65,0],[-54,-46]]){
            await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
            await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy}]})
            await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
            const dragged=await pixels()
            assert.notEqual(dragged.hash,side.hash,'plate did not react to touch')
            side=dragged
          }
          await p.screenshot({path:dir+'/'+name+'-drag.png'})
        }
        await fire('keep')
      }
      await claim(p,'sx23555',level)
      console.log(name,'ok')
    }catch(e){
      await p.screenshot({path:dir+'/'+name+'-error.png'})
      const failure=name+' '+await p.locator('.glaze-layout').textContent({timeout:500}).catch(()=>'-')+' '+e.message.slice(0,260)
      errors.push(failure);console.error(failure)
    }
  }
  await p.close()
}
try{
  await Promise.all((fallback?[[360,640]]:[[360,640],[1366,800],[568,320]]).map(test))
  assert.deepEqual(errors,[])
}finally{await browser.close()}
