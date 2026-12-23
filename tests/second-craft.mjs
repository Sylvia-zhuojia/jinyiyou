import {claim} from './claim.mjs'
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const file=pathToFileURL(process.env.DISCOVER_HTML||'dist/index.html').href
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const dir=mkdtempSync(tmpdir()+'/jin-craft2-')
console.log(dir)
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined})
const failures=[],only=process.argv.slice(2)
try{
 for(const mobile of [true,false]){
  const width=mobile?360:1366,height=mobile?640:768
  const p=await browser.newPage({offline:true,hasTouch:mobile,viewport:{width,height}})
  const cdp=await p.context().newCDPSession(p)
  p.setDefaultTimeout(4800)
  p.on('pageerror',e=>failures.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))failures.push(r.url())})
  for(const id of ['copper','lacquer','bayi','glass','blackglaze','iron','liuli','print']){
   if(only.length&&!only.includes(id))continue
   const snap=step=>p.screenshot({path:dir+'/'+width+'-'+id+step+'.png'})
   const canvas=p.locator('.sc2 canvas')
   const action=p.locator('.sc2 button')
   const point=async ([x,y])=>{
    const r=await canvas.boundingBox()
    const [w,h]=await canvas.evaluate(el=>[el.width/2,el.height/2])
    return {x:r.x+x*r.width/w,y:r.y+y*r.height/h}
   }
   async function drag(path,delay=0){
    const first=await point(path[0])
    if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[first]})
    else{await p.mouse.move(first.x,first.y);await p.mouse.down()}
    if(delay)await p.waitForTimeout(delay)
    for(const xy of path.slice(1)){
      const {x,y}=await point(xy)
      if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y}]})
      else await p.mouse.move(x,y)
    }
    if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await p.mouse.up()
   }
   const tap=(x,y)=>drag([[x,y]])
   try{
    await p.goto(file+'#'+id+'/2')
    await canvas.waitFor()
    await p.evaluate(()=>document.fonts.ready)
    await p.waitForFunction(()=>document.querySelector('.sc2 img')?.naturalWidth>50)
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const before=await canvas.evaluate(el=>{
      const a=el.getContext('2d').getImageData(0,0,el.width,el.height).data
      return new Set(new Uint32Array(a.buffer)).size
    })
    assert(before>200,'empty scene')
    for(const el of [canvas,action,p.locator('.sc2 header'),p.locator('.sc2 footer')]){
      const rect=await el.boundingBox()
      assert(rect.width&&rect.height&&rect.x>=-1&&rect.x+rect.width<=width+1&&rect.y+rect.height<=height+1,JSON.stringify(rect))
    }
    await snap('start')
    const runs={
      copper:[[[122,180],[261,180],[382,180]],[[270,231],[176,189],[363,189],[207,247],[333,247]],[[270,226],[410,226],[130,226],[415,226],[150,226]]],
      lacquer:[[[270,88],[270,162],[270,238]],[[95,190],[265,190],[447,190]],[[115,229],[166,169],[245,153],[319,160],[385,185],[426,222]]],
      bayi:[[[322,153],[365,153],[458,153]],[[270,122],[363,127],[430,154],[369,179],[270,188],[171,179],[110,154],[173,128],[270,122]],null],
      glass:[[[270,130],[270,240],[270,306]],[[125,191],[238,191],[370,191]],[[270,81],[344,81],[188,81],[345,81],[185,81],[345,81]]],
      blackglaze:[[[270,252],[270,175],[270,62]],[[270,73],[270,131],[270,330]],[[138,194],[268,222],[402,194],[147,244],[270,267],[394,244],[169,286],[270,304],[371,286]]],
      iron:[[[270,92],[270,150],[270,231]],[[96,79],[120,56],[169,48],[200,72],[217,109]],[[270,236],[270,168],[270,73]]],
      liuli:[null,[[133,191],[270,191],[407,191]],null],
      print:[[[161,104],[360,110],[211,285],[378,298]],[[270,57],[270,118],[270,340]],[[109,198],[220,198],[426,198]]]
    }
    await tap(24,36)
    assert.equal(await p.locator('.sc2 li.completed').count(),0)
    const fingerprints=[]
    for(const [i,path] of runs[id].entries()){
      const work=p.locator('.sc2[data-step="'+i+'"]')
      await work.waitFor()
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
      fingerprints.push(await canvas.evaluate(el=>el.toDataURL().length))
      await snap('step'+i)
      const mode=await work.getAttribute('data-mode')
      if(!path)await drag([[455,322]],1260)
      else if(mode==='tap')for(const [x,y] of path)await tap(x,y)
      else await drag(path)
    }
    assert.equal(new Set(fingerprints).size,3)
    await claim(p,id,2)
    assert.equal(await p.locator('.sc2 li.completed').count(),3)
    assert.equal(await p.locator('.jy-preview').count(),1)
    console.log(width,id,'ok')
    await p.keyboard.press('Escape')
    await snap('end')
   }catch(e){
    const error=[width,id,e.message.slice(0,220),await p.locator('.sc2 aside').textContent({timeout:300}).catch(()=>'')]
    failures.push(error);console.log(error)
    await snap('error')
   }
  }
  await p.close()
 }
}finally{await browser.close()}
assert.deepEqual(failures,[])
