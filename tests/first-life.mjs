import {claim} from './claim.mjs'
// node tests/first-life.mjs [game IDs] after building. LIFE_ISOLATED=1 exercises the source without rebuilding dist.
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { discover } from '../discover.js'
import { questionFor } from '../rounds.js'

const dir=mkdtempSync(join(tmpdir(),'first-life-'))
console.log('Screenshots',dir)
const isolated=process.env.LIFE_ISOLATED==='1'
let url=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
if(isolated){
  const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8')
  const source=read('first-life.js').replace("import './first-life.css'",'')
  url=pathToFileURL(join(dir,'index.html'))
  writeFileSync(url,`<!doctype html><meta charset="utf-8"><style>${read('style.css')}${read('first-life.css')}</style>
    <nav class="jy-nav"></nav><section id="stage"></section><script type="module">
    ${source}
    const game=${JSON.stringify(discover)}.find(g=>g.id===location.hash.split('/')[0].slice(1))
    const controller=new AbortController()
    firstLife(document.querySelector('#stage'),game,{level:1,art:()=>'<svg></svg>',tone(){},signal:controller.signal,muted:()=>false,
      win(message){document.body.dataset.win=message}})
    </script>`)
}
const games=['vinegar','tiger','noodles','luchou','dough','fenjiu','embroidery','lantern']
const selected=process.argv.length>2?process.argv.slice(2):games
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const errors=[]
async function check(id,format){
  const mobile=format!=='desktop',name=format+'-'+id
  const viewport=format==='landscape'?{width:720,height:360}:mobile?{width:360,height:640}:{width:1366,height:800}
  const page=await browser.newPage({viewport,offline:true,hasTouch:mobile})
  page.setDefaultTimeout(10500)
  page.on('pageerror',error=>errors.push(error.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  const cdp=mobile?await page.context().newCDPSession(page):null
  try{
    await page.goto(url.href+'#'+id+'/1')
    const board=page.locator('.fl-game canvas')
    await board.waitFor()
    await page.waitForFunction(()=>document.querySelector('.fl-game canvas')?.dataset.rect)
    await page.evaluate(()=>document.fonts.ready)
    const box=await board.boundingBox()
    const [x,y,s]=(await board.getAttribute('data-rect')).split(',').map(Number)
    const pt=([u,v])=>({x:box.x+x+u*s,y:box.y+y+v*s})
    const progress=async count=>page.locator('.fl-game canvas[data-count="'+count+'"]').waitFor()
    const drag=async(...points)=>{
      for(let i=0;i<points.length;i++){
        const p=pt(points[i])
        if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[p]})
        else{
          await page.mouse.move(p.x,p.y)
          if(i===0)await page.mouse.down()
        }
      }
      if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      else await page.mouse.up()
    }
    await page.screenshot({path:join(dir,name+'.png')})
    const layout=await page.evaluate(()=>{
      const c=document.querySelector('.fl-game canvas')
      const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data
      const colors=new Set()
      for(let i=0;i<data.length;i+=100)colors.add(data.slice(i,i+3).join(','))
      return {colors:colors.size,over:[...document.querySelectorAll('.fl-head,.fl-foot')].some(el=>el.scrollWidth>el.clientWidth+1)}
    })
    assert(layout.colors>90&&!layout.over,JSON.stringify(layout))
    switch(id){
      case 'vinegar':await drag([121,145],[230,106],[343,139],[315,218],[184,218]);break
      case 'tiger':
        await drag([40,45]);await progress(0)
        for(const p of [[340,153],[399,209],[339,262]])await drag(p)
        break
      case 'noodles':
        await drag([100,225],[107,225]);await progress(0)
        for(let i=0;i<3;i++){await drag([95,225],[161,183],[241,147]);await progress(i+1)}
        break
      case 'luchou':
        await drag(...Array.from({length:54},(_,i)=>[282+120*Math.cos(i*Math.PI/12),177+120*Math.sin(i*Math.PI/12)]))
        break
      case 'dough':
        for(let i=0;i<6;i++)await drag([240+136*Math.sin(i*Math.PI/3),210-136*Math.cos(i*Math.PI/3)],[240,210])
        break
      case 'fenjiu':
        for(const [i,u] of [89,384,221].entries()){await drag([u,324]);await progress(i+1)}
        break
      case 'embroidery':
        for(const [start,target] of [[[83,353],[310,191]],[[240,353],[240,112]],[[392,353],[170,191]]])await drag(start,target)
        break
      case 'lantern':
        for(const x of [132,204,276,348])await drag([x,98],[x,190],[x,299])
        break
      default:assert.fail(id)
    }
    await page.locator('.fl-game canvas[data-done=yes]').waitFor()
    await page.screenshot({path:join(dir,name+'-finish.png')})
    if(isolated)await page.locator('body[data-win]').waitFor()
    else{
      await claim(page,id,1)
      await page.screenshot({path:join(dir,name+'-question.png')})
    }
    console.log(name,'passed')
  }catch(err){
    await page.screenshot({path:join(dir,name+'-fail.png')})
    console.error(name,errors,await page.locator('body').innerText())
    throw err
  }finally{await page.close()}
}
try{
  for(const format of ['landscape','phone','desktop'])for(const id of selected)await check(id,format)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
