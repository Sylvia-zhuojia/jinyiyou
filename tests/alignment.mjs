import {chromium} from 'playwright'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {claim} from './claim.mjs'

const dir=mkdtempSync(tmpdir()+'/align-')
console.log('Screenshots',dir)
const base=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const errors=[]
try{
  for(const [width,height] of [[360,640],[1366,800],[320,568],[720,360],[568,320]]){
    const touch=width<800
    const p=await browser.newPage({offline:true,viewport:{width,height},hasTouch:touch})
    const cdp=await p.context().newCDPSession(p)
    p.setDefaultTimeout(5000)
    p.on('pageerror',err=>errors.push(err.message))
    const field=p.locator('.register-work')
    const confirm=p.locator('[data-dg=align]')
    const center=async sel=>{
      const b=await p.locator(sel).boundingBox()
      return [b.x+b.width/2,b.y+b.height/2]
    }
    const tap=async (x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y)
    const press=b=>touch?b.tap():b.click()
    async function drag(start,end,cancel=false){
      const send=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points})
      if(touch){
        await send('touchStart',[{x:start[0],y:start[1]}])
        for(let j=1;j<=4;j++)await send('touchMove',[{x:start[0]+(end[0]-start[0])*j/4,y:start[1]+(end[1]-start[1])*j/4}])
        await send(cancel?'touchCancel':'touchEnd',[])
      }else{
        await p.mouse.move(...start)
        await p.mouse.down()
        await p.mouse.move(...end,{steps:5})
        await p.mouse.up()
      }
    }
    for(const id of ['bayi','iron','dough','liuli','lantern']){
      const level=id==='lantern'?2:3
      const label=width+'-'+id
      await p.goto(base.href+'#'+id+'/'+level)
      await p.locator('.reg-'+id).waitFor()
      await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('.dg img')].map(img=>img.decode()))})
      await p.screenshot({path:dir+'/'+label+'.png'})
      const off=await p.locator('.dg').evaluate(root=>[...root.querySelectorAll('.reg-knob,.reg-target,.dg-controls button,.dg-note,.dg-clue,footer span')].filter(el=>{
        const r=el.getBoundingClientRect()
        return !r.width||r.top<0||r.left<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5
      }).map(el=>el.className))
      assert.deepEqual(off,[],label+' clipped controls '+off)
      const count=Number(await field.getAttribute('data-count'))
      await press(confirm)
      await p.locator('.dg-note.is-warn').waitFor()
      assert.equal(await p.locator('.reg-layer').count(),0)
      const b=await field.boundingBox()
      await tap(b.x+12,b.y+b.height-14)
      assert.equal(await p.locator('.register-work.is-close').count(),0)
      if(touch){
        const from=await center('.reg-knob')
        await drag(from,await center('.reg-target'),true)
        assert.deepEqual(await center('.reg-knob'),from,label+' cancelled drag')
      }
      for(let i=0;i<count;i++){
        const target=await center('.reg-target')
        if(i===0){
          await drag(await center('.reg-knob'),[target[0]+6,target[1]+5])
        }else if(i===1){
          await tap(...await center('.register-work'))
        }else if(touch){
          await tap(...target)
        }else{
          await field.focus()
          for(let j=0;j<16&&await p.locator('.dg-direction.towards').count();j++){
            const cmd=await p.locator('.dg-direction.towards').first().getAttribute('data-dg')
            await p.keyboard.press('Arrow'+cmd[0].toUpperCase()+cmd.slice(1))
          }
        }
        await p.locator('.register-work.is-close').waitFor()
        assert.equal(await p.locator('.reg-layer').count(),i)
        assert.match(await p.locator('.dg-note').innerText(),/已对齐/)
        if(i===0)await p.screenshot({path:dir+'/'+label+'-aligned.png'})
        if(!touch&&i===count-1){await field.focus();await p.keyboard.press('Enter')}
        else await press(confirm)
        assert.equal(await p.locator('.reg-layer').count(),i+1)
      }
      await p.screenshot({path:dir+'/'+label+'-finished.png'})
      await claim(p,id,level)
      console.log(label,'ok')
    }
    await p.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
