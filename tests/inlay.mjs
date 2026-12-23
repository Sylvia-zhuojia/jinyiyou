import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {claim} from './claim.mjs'
const dir=mkdtempSync(tmpdir()+'/nijin-')
console.log(dir)
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const errors=[]
try{
 for(const [width,height] of [[360,640],[1300,800]]){
  const touch=width===360,p=await browser.newPage({viewport:{width,height},hasTouch:touch,offline:true})
  p.on('pageerror',e=>errors.push(e.message))
  const cd=await p.context().newCDPSession(p)
  const coords=(b,x,y)=>[b.x+b.width*x/480,b.y+b.height*y/480]
  const trace=async list=>{
    for(const [j,[x,y]] of list.entries()){
      if(touch)await cd.send('Input.dispatchTouchEvent',{type:j?'touchMove':'touchStart',touchPoints:[{x,y}]})
      else{await p.mouse.move(x,y);if(!j)await p.mouse.down()}
    }
    if(touch)await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await p.mouse.up()
  }
  p.setDefaultTimeout(6000)
  for(let n=1;n<=5;n++){
    const base=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
    await p.goto(base.href+'#sx14551/'+n)
    const plate=p.locator('.shell-plate canvas')
    await plate.waitFor()
    await p.evaluate(()=>document.fonts.ready)
    await p.screenshot({path:dir+'/'+width+'-'+n+'.png'})
    const b=await plate.boundingBox(),pt=(x,y)=>coords(b,x,y)
    const pix=()=>plate.evaluate(cv=>cv.toDataURL().length)
    const before=await pix()
    assert.ok(before>100000)
    if(n===1||n===5){
      const curves=n===1?[[[173,328],[88,215],[137,133],[185,158]],[[178,326],[213,288],[310,291],[346,209]],[[174,326],[201,273],[181,204],[240,174]]]:Array.from({length:4},(_,i)=>{
        const y=127+i*76,x=[149,91,92,142][i],l=[[x,y],[162,y-22],[327,y+24],[480-x,y]]
        return i%2?l.reverse():l
      })
      for(const ps of curves){
        await trace(Array.from({length:22},(_,j)=>{
          const t=j/21
          return pt(...[0,1].map(k=>ps[0][k]*(1-t)**3+3*ps[1][k]*t*(1-t)**2+3*ps[2][k]*t*t*(1-t)+ps[3][k]*t**3))
        }))
      }
    }else if(n===2){
      const small=await p.locator('.shell-tools canvas').boundingBox(),start=coords(small,240,240)
      await trace([start,pt(240,130)])
      assert.match(await p.locator('.shell-tip').textContent(),/时针/)
      for(const [x,y] of [[240,129],[326,243],[170,295]]){
        const distance=await p.locator('.shell-tools canvas').evaluate(el=>(el.dataset.goal-el.dataset.spin+8)%8)
        const k=distance>4?distance-8:distance
        for(let j=0;j<Math.abs(k);j++)await p.locator('[data-spin="'+Math.sign(k)+'"]').click()
        await trace([start,pt(x,y)])
      }
    }else{
      for(let iter=0;iter<2;iter++){
        await trace(Array.from({length:13},(_,j)=>Array.from({length:12},(_,k)=>pt(65+(j%2?k:11-k)*32,66+29*j))).flat())
        if(n===3&&!iter)await p.waitForFunction(()=>document.querySelector('.shell-game output').textContent.startsWith('第 2'))
      }
    }
    await p.locator('.jy-check').waitFor()
    assert.notEqual(before,await pix())
    await claim(p,'sx14551',n)
    console.log(width,n,'passed')
  }
  await p.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
