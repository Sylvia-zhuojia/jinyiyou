import {chromium} from 'playwright'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {claim} from './claim.mjs'
import {soloLessons} from '../solo.js'

const dir=mkdtempSync(tmpdir()+'/solo-')
console.log('Screenshots',dir)
const base=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const errors=[]
async function test([width,height]){
  const touch=width<800
  const page=await browser.newPage({offline:true,viewport:{width,height},hasTouch:touch})
  const cdp=await page.context().newCDPSession(page)
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>errors.push(e.message))
  const btn=k=>page.locator('[data-sm="'+k+'"]')
  const hit=k=>touch?btn(k).tap():btn(k).click()
  const run=async list=>{for(const k of list)await hit(k)}
  const until=word=>page.waitForFunction(s=>document.querySelector('.sm-tip').textContent.includes(s),word)
  async function hold(){
    const b=await btn('play').boundingBox()
    const x=b.x+b.width/2,y=b.y+b.height/2
    if(touch){
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
      await page.waitForTimeout(510)
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }else{
      await page.mouse.move(x,y)
      await page.mouse.down()
      await page.waitForTimeout(510)
      await page.mouse.up()
    }
  }
  for(const id of Object.keys(soloLessons)){
    if(process.env.SOLO_CASE&&!new RegExp(process.env.SOLO_CASE).test(id))continue
    const label=width+'-'+id
    try{
      await page.goto(base.href+'#'+id+'/3')
      await page.locator('[data-solo="'+id+'"]').waitFor()
      await page.evaluate(async()=>Promise.all([...document.querySelectorAll('.solo img')].map(img=>img.decode())))
      await page.screenshot({path:dir+'/'+label+'.png'})
      const hidden=await page.locator('.solo').evaluate(root=>
        [...root.querySelectorAll('button,input,.sm-tip,.sm-goal')].filter(el=>{
          const b=el.getBoundingClientRect()
          return b.width<20||b.height<16||b.top<0||b.bottom>innerHeight+.5||b.left<0||b.right>innerWidth+.5||
            el.matches('button,input')&&!el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
        }).map(el=>el.outerHTML.slice(0,60)))
      assert.deepEqual(hidden,[],label+' control clipping')
      switch(id){
        case 'copper':{
          const levels=await page.locator('.so-rim button').evaluateAll(bs=>bs.map(b=>+b.dataset.height))
          await hit(levels.indexOf(0))
          await hit('heavy')
          await hit(levels.indexOf(1))
          for(const [k,h] of levels.entries())if(h>1)await hit(k)
          await hit('light')
          for(const [k,h] of levels.entries())if(h%2)await hit(k)
          break
        }
        case 'glass':await run([3,...Array.from({length:16},(_,i)=>i%8)]);break
        case 'noodles':
          await hit('cut')
          for(const steps of [[0,1,1,2,2],[0,0,1,2],[0,1,2,2]]){
            await run([...steps,'cut'])
            await page.waitForTimeout(470)
          }
          break
        case 'jinju':
          await hit('pose')
          for(const delta of [-4,7,-5]){
            for(let i=0;i<Math.abs(delta);i++)await page.locator('.solo input').press(delta<0?'ArrowLeft':'ArrowRight')
            await until('定住了');await hit('pose')
          }
          break
        case 'lion':
          await hit('pose')
          for(const delta of [-3,4,-5]){
            await run(Array(Math.abs(delta)).fill(delta<0?'left':'right'));await hit('pose')
          }
          break
        case 'puju':
          await run([0,2,4,'play'])
          await until('换一句')
          await run([0,1,3,5,'play'])
          break
        case 'parasol':
          for(let j=0;j<3;j++){
            const actor=await page.locator('.so-crowd button').evaluateAll(els=>els.findIndex(el=>el.querySelector('path[fill="#fffbec"]')))
            assert.ok(actor>=0)
            await run([(actor+1)%4,actor])
          }
          break
        case 'sheng':await run([0,4,5,1,7,2,4,3,6]);break
        case 'suona':await run(['play','play']);await hold();await hit('play');await hold();break
        case 'cymbals':await hit('play');await hold();await hold();await hit('play');break
        case 'power':
          await run(['0-4','1-4','2-4','3-4','play'])
          await until('第 2 拍')
          await run(['0-2','1-2','2-2','3-2','play'])
          break
      }
      await claim(page,id,3)
      console.log(label,'ok')
    }catch(e){
      await page.screenshot({path:dir+'/'+label+'-error.png'})
      const error=label+' '+await page.locator('.sm').textContent({timeout:500}).catch(()=>'-')+' '+e.message.slice(0,250)
      errors.push(error);console.error(error)
    }
  }
  await page.close()
}
try{
  await Promise.all([[360,640],[1366,800],[568,320]].map(test))
  assert.deepEqual(errors,[])
}finally{await browser.close()}
