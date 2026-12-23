import {chromium} from 'playwright'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {claim} from './claim.mjs'
import {stageLessons} from '../stage-masters.js'

const dir=mkdtempSync(tmpdir()+'/stages-')
console.log('Screenshots',dir)
const base=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const errors=[]
async function test([width,height]){
  const touch=width<800
  const page=await browser.newPage({offline:true,viewport:{width,height},hasTouch:touch})
  page.setDefaultTimeout(5000)
  const cdp=await page.context().newCDPSession(page)
  page.on('pageerror',e=>errors.push(e.message))
  const btn=k=>page.locator('[data-sm="'+k+'"]')
  const hit=async k=>touch?btn(k).tap():btn(k).click()
  const run=async a=>{for(const i of a)await hit(i)}
  const until=s=>page.waitForFunction(s=>document.querySelector('.sm-tip')?.textContent.includes(s),s)
  const pause=ms=>page.waitForTimeout(ms)
  const drag=async(k,dx,delay=0)=>{
    const b=await btn(k).boundingBox()
    const x=b.x+b.width/2-dx/2,y=b.y+b.height/2
    if(touch){
      const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
      await send('touchStart',[{x,y}])
      if(dx)await send('touchMove',[{x:x+dx,y}])
      if(delay)await pause(delay)
      await send('touchEnd',[])
    }else{
      await page.mouse.move(x,y)
      await page.mouse.down()
      await page.mouse.move(x+dx,y,{steps:3})
      if(delay)await pause(delay)
      await page.mouse.up()
    }
  }
  for(const id of Object.keys(stageLessons))for(const level of [4,5]){
    const tag=id+level,prefix=width+'-'+tag
    if(process.env.STAGE_CASE&&!new RegExp(process.env.STAGE_CASE).test(tag))continue
    try{
      await page.goto(base.href+'#'+id+'/'+level)
      await page.locator('.sm-'+id).waitFor()
      await page.screenshot({path:dir+'/'+prefix+'.png'})
      const hidden=await page.locator('.sm').evaluate(root=>
        [...root.querySelectorAll('button,input,.sm-tip,.sm-goal')].filter(el=>{
          const b=el.getBoundingClientRect()
          return b.width<20||b.height<16||b.top<0||b.bottom>innerHeight+.5||b.left<0||b.right>innerWidth+.5||
            el.matches('button,input')&&!el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
        }).map(el=>el.outerHTML.slice(0,60)))
      assert.deepEqual(hidden,[],prefix+' clipped controls '+hidden)
      switch(tag){
        case 'puju4':
          await hit(1);await until('右划')
          for(const v of [30,0,null,-30,null,0,30,-30])v===null?await hit(2):await drag(v?0:1,v,420*!v)
          break
        case 'puju5':
          await run([1,'tempo','tempo'])
          for(const bar of [[0,1,-1,1,2],[0,1,0,-1,2,1]]){
            const start=Date.now()
            for(const [i,k] of bar.entries()){
              if(k<0)continue
              await pause(Math.max(0,start+780*i-Date.now()))
              await hit(k)
            }
          }
          break
        case 'sheng4':
          await run(['hear','set'])
          for(const target of [-4,7,2]){
            const slider=page.locator('.sm-slider input')
            const diff=target-(+await slider.inputValue())
            for(let j=0;j<Math.abs(diff);j++)await slider.press(diff>0?'ArrowRight':'ArrowLeft')
            await hit('set')
          }
          break
        case 'sheng5':
          for(const notes of [[0,2,1],[1,0,1,2],[2,1,0,2,1]]){
            await hit('hear');await until('轮到你')
            await run(notes)
          }
          break
        case 'bloom4':await run([0,4,1,4,2,3,4,5]);break
        case 'bloom5':
        case 'suona4':
          await hit('1-1')
          for(const a of tag==='bloom5'?[[0,2,1,2,1,0],[0,2,1,2,1,0]]:[[0,1,2,1,0],[2,1,0,1,2,1],[0,1,2,2,1,0]]){
            assert.ok(await page.locator('.sm-contour').evaluate(el=>{
              const area=el.getBoundingClientRect(),way=[...el.querySelectorAll('.sm-way')]
              return way.every((key,i)=>{
                const b=key.getBoundingClientRect(),note=+key.dataset.sm.split('-')[1]
                return Math.abs(b.x+b.width/2-area.x-(i+.5)*area.width/way.length)<1&&
                  Math.abs(b.y+b.height/2-area.y-(2.5-note)*area.height/3)<1
              })
            }))
            for(const [i,y] of a.entries())await hit(i+'-'+y)
          }
          break
        case 'suona5':await run(['play',0,2,1,0,'play']);break
        case 'parasol4':await run([0,1,1,2,0,2,1,2,0,2,1,2]);break
        case 'parasol5':{
          const cells=await page.locator('.sm-parade button').allTextContents()
          const stops=['壹','贰','叁'].map(n=>cells.indexOf(n))
          function trace(path){
            const last=path.at(-1)
            if(last===11)return path.length===12?path:null
            for(let i=0;i<12;i++){
              if(path.includes(i)||Math.abs(i%4-last%4)+Math.abs(Math.floor(i/4)-Math.floor(last/4))!==1)continue
              if(stops.includes(i)&&i!==stops.find(p=>!path.includes(p)))continue
              const route=trace([...path,i])
              if(route)return route
            }
          }
          const path=trace([0])
          assert.equal(path?.length,12)
          await run([path[1],'undo',...path.slice(1)])
          break
        }
        case 'cymbals4':await run(['l2','l2','play']);break
        case 'cymbals5':
          await run(['play','play'])
          for(let j=0;j<5;j++){
            await hit('play')
            await page.waitForFunction(()=>{
              const area=document.querySelector('.sm-clash').getBoundingClientRect()
              const disc=document.querySelector('.sm-clash svg').getBoundingClientRect()
              return (disc.x+disc.width/2-area.x)/area.width>.41
            })
            await hit('play')
            await page.waitForFunction(n=>document.querySelector('.sm output').textContent===n+' / 5',j+1)
          }
          break
        case 'power4':{
          const seen={}
          for(let i=0;i<8;i++){
            await hit(i)
            const name=await btn(i).locator('b').textContent()
            ;(seen[name]??=[]).push(i)
          }
          for(const group of Object.values(seen))if(!(await btn(group[0]).isDisabled()))await run(group)
          break
        }
        case 'power5':await run([2,0,1,0,2,1,0,1,3,4,0,1,0,1,4,3,2]);break
      }
      await claim(page,id,level)
      console.log(prefix,'ok')
    }catch(err){
      await page.screenshot({path:dir+'/'+prefix+'-error.png'})
      const reason=prefix+' '+await page.locator('.sm').textContent({timeout:500}).catch(()=>'-')+' '+err.message.slice(0,240)
      errors.push(reason);console.error(reason)
    }
  }
  await page.close()
}
try{
  await Promise.all([[360,640],[1366,800],[568,320]].map(test))
  assert.deepEqual(errors,[])
}finally{await browser.close()}
