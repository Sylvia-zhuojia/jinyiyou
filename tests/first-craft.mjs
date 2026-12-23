import {claim} from './claim.mjs'
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const file=pathToFileURL(process.env.DISCOVER_HTML||'dist/index.html').href
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const dir=mkdtempSync(tmpdir()+'/jin-craft-')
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
   const canvas=p.locator('.fc-view canvas')
   const action=p.locator('.fc-move')
   const value=()=>p.locator('.fc-meter progress').evaluate(el=>el.value)
   const use=()=>mobile?action.tap():action.click()
   const point=async ([x,y])=>{
    const r=await canvas.boundingBox()
    return {x:r.x+x*r.width/540,y:r.y+y*r.height/440}
   }
   async function drag(path){
    const first=await point(path[0])
    if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[first]})
    else{await p.mouse.move(first.x,first.y);await p.mouse.down()}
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
    await p.goto(file+'#'+id+'/1')
    await canvas.waitFor()
    await p.evaluate(()=>document.fonts.ready)
    await p.waitForFunction(()=>document.querySelector('.fc-workshop img')?.naturalWidth>50)
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const before=await canvas.evaluate(el=>{
      const a=el.getContext('2d').getImageData(0,0,el.width,el.height).data
      return new Set(new Uint32Array(a.buffer)).size
    })
    assert(before>200,'empty scene')
    for(const el of [canvas,action,p.locator('.fc-workshop header'),p.locator('.fc-workshop footer')]){
      const rect=await el.boundingBox()
      assert(rect.width&&rect.height&&rect.x>=-1&&rect.x+rect.width<=width+1&&rect.y+rect.height<=height+1,JSON.stringify(rect))
    }
    await snap('start')
    if(id==='copper'){
      await tap(270,215)
      assert.equal(await value(),0)
      for(let i=0;i<6;i++)for(let k=0;k<1+i%2;k++){
        const a=i*Math.PI/3+.02
        await tap(270+178*Math.cos(a),212+135*Math.sin(a))
      }
    }else if(id==='lacquer'){
      await drag([[445,107],[87,107]])
      assert.equal(await value(),0)
      for(const y of [107,171,235,299])await drag(Array.from({length:10},(_,i)=>[86+i*42,y]))
    }else if(id==='bayi'){
      await tap(270,137);await use()
      assert.equal(await value(),0)
      for(const xy of [[106,137],[434,137],[270,304]]){await drag([[270,219],xy]);await use()}
    }else if(id==='glass'){
      await drag(Array.from({length:69},(_,i)=>[189+124*Math.sin(i*Math.PI/16),225-124*Math.cos(i*Math.PI/16)]))
    }else if(id==='blackglaze'){
      await drag([[270,351],[232,325],[201,301],[169,261],[146,221],[131,178],[175,182],[220,207],[251,237],[267,280],[270,324],[277,281],[296,236],[331,193],[366,160],[409,151],[398,199],[372,245],[341,276],[302,305],[270,324]])
    }else if(id==='iron'){
      for(let k=0;k<2;k++){
        await drag([[443,111],[443,220],[443,340]])
        await p.getByText('取出犁镜',{exact:true}).waitFor()
        await tap(212,196)
      }
    }else if(id==='liuli'){
      await tap(430,308)
      await drag([[270,129],[317,206],[406,270],[432,350]])
      await use()
    }else if(id==='print'){
      for(let row=0;row<6;row++)await drag(Array.from({length:5},(_,i)=>[179+45*i,67+row*60]))
      await p.getByText('揭起印纸',{exact:true}).waitFor()
      await drag([[378,386],[381,244],[380,128],[380,63]])
    }
    await claim(p,id,1)
    assert.equal(await value(),1)
    assert.equal(await p.locator('.jy-preview').count(),1)
    console.log(width,id,'ok')
    await p.keyboard.press('Escape')
    await snap('end')
   }catch(e){
    const error=[width,id,e.message.slice(0,220),await p.locator('.fc-caption').textContent({timeout:300}).catch(()=>'')]
    failures.push(error);console.log(error)
    await snap('error')
   }
  }
  await p.close()
 }
}finally{await browser.close()}
assert.deepEqual(failures,[])
