import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {claim} from './claim.mjs'
import {advanced} from '../advanced.js'
const dir=mkdtempSync(tmpdir()+'/vessels-')
console.log(dir)
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 for(const [width,height] of [[360,640],[1366,768],[812,375]]){
  const touch=width<900,p=await browser.newPage({viewport:{width,height},hasTouch:touch,offline:true})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(5200)
  const cd=await p.context().newCDPSession(p)
  const move=async (x,y,kind)=>{
    if(touch)return cd.send('Input.dispatchTouchEvent',{type:'touch'+kind,touchPoints:kind==='End'?[]:[{x,y}]})
    if(kind==='End')return p.mouse.up()
    await p.mouse.move(x,y)
    if(kind==='Start')await p.mouse.down()
  }
  for(const id of ['blackglaze','bayi','copper','glass']){
    await p.goto(new URL('../dist/index.html#'+id+'/4',import.meta.url).href)
    const scene=p.locator('.tw-overlay')
    await scene.waitFor()
    const mesh=p.locator('.tw-holder canvas').first()
    await p.evaluate(()=>document.fonts.ready)
    const b=await scene.boundingBox()
    const coords=(i,r)=>[b.x+(160+r)*b.width/320,b.y+(160-(.5-i/4)*(['bayi','copper'].includes(id)?118:170)*.97945)*b.height/320]
    const shot=s=>p.screenshot({path:dir+'/'+width+'-'+id+s+'.png'})
    const pixels=()=>mesh.evaluate(el=>el.toDataURL().length)
    const before=await pixels()
    assert.ok(before>40000)
    await shot('-initial')
    const goal=advanced[id][0].pattern
    for(const i of [4,3,2,1,0]){
      const target=goal[i]
      if(id==='copper'){
        for(let j=(i%3+2);j>0;j--){
          const [x,y]=coords(i,target-6*j)
          await move(x,y,'Start');await move(x,y,'End')
        }
      }else if(id==='glass'){
        const [x,y]=coords(i,target-23)
        await move(x,y,'Start')
        await p.waitForFunction(()=>document.querySelector('.turnware strong')?.textContent==='现在松手')
        await move(x,y,'End')
      }else{
        await move(...coords(i,target+(i%2===0?-16:19)),'Start')
        await move(...coords(i,target),'Move');await move(...coords(i,target),'End')
      }
      if(i===1)await shot('-shape')
    }
    assert.notEqual(before,await pixels())
    await claim(p,id,4)
    console.log(width,id,'passed')
  }
  await p.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
