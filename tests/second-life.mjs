import {claim} from './claim.mjs'
// LIFE_ISOLATED=1 node tests/second-life.mjs, or run against an integrated dist/index.html.
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { discover } from '../discover.js'
import { questionFor } from '../rounds.js'

const dir=mkdtempSync(join(tmpdir(),'second-life-'))
console.log('Screenshots',dir)
const isolated=process.env.LIFE_ISOLATED==='1'
let url=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
if(isolated){
  const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8')
  const source=read('second-life.js').replace("import './second-life.css'",'')
  url=pathToFileURL(join(dir,'index.html'))
  writeFileSync(url,`<!doctype html><meta charset="utf-8"><style>${read('style.css')}${read('first-life.css')}${read('second-life.css').replace("@import './first-life.css';",'')}</style>
    <nav class="jy-nav"></nav><section id="stage"></section><script type="module">
    ${source}
    const game=${JSON.stringify(discover)}.find(g=>g.id===location.hash.split('/')[0].slice(1))
    const controller=new AbortController()
    secondLife(document.querySelector('#stage'),game,{level:2,art:()=>'<svg></svg>',tone(){},signal:controller.signal,muted:()=>false,
      win(message){document.body.dataset.win=message}})
    </script>`)
}
const games=['vinegar','tiger','noodles','luchou','dough','fenjiu']
const selected=process.argv.length>2?process.argv.slice(2):games
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const errors=[]
async function check(id,format){
  const mobile=format!=='desktop',name=format+'-'+id
  const viewport=format==='landscape'?{width:720,height:360}:mobile?{width:360,height:640}:{width:1366,height:800}
  const page=await browser.newPage({viewport,offline:true,hasTouch:mobile})
  page.setDefaultTimeout(7500)
  page.on('pageerror',error=>errors.push(error.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  const cdp=mobile?await page.context().newCDPSession(page):null
  try{
    await page.goto(url.href+'#'+id+'/2')
    const board=page.locator('.sl-life canvas')
    await board.waitFor()
    await page.waitForFunction(()=>document.querySelector('.sl-life canvas')?.dataset.rect)
    await page.evaluate(()=>document.fonts.ready)
    const box=await board.boundingBox()
    const [x,y,s]=(await board.getAttribute('data-rect')).split(',').map(Number)
    const pt=([u,v])=>({x:box.x+x+u*s,y:box.y+y+v*s})
    const drag=async(...points)=>{
      for(let i=0;i<points.length;i++){
        if(typeof points[i]==='number'){
          await page.waitForFunction(min=>Number(document.querySelector('.sl-life canvas').dataset.progress)>=min,points[i])
          continue
        }
        const p=pt(points[i])
        if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[p]})
        else{await page.mouse.move(p.x,p.y);if(i===0)await page.mouse.down()}
      }
      if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      else await page.mouse.up()
    }
    await page.screenshot({path:join(dir,name+'.png')})
    const layout=await page.evaluate(()=>{
      const c=document.querySelector('.sl-life canvas')
      const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data
      const colors=new Set()
      for(let i=0;i<data.length;i+=100)colors.add(data.slice(i,i+3).join(','))
      return {colors:colors.size,over:[...document.querySelectorAll('.fl-head,.fl-foot')].some(el=>el.scrollWidth>el.clientWidth+1)}
    })
    assert(layout.colors>90&&!layout.over,JSON.stringify(layout))
    switch(id){
      case 'vinegar':
        await drag([250,229],[250,91]);await page.locator('[data-sky=rain]').waitFor()
        await drag([250,91],[250,229]);await page.locator('[data-sky=sun]').waitFor()
        await drag([250,229],[250,91]);break
      case 'tiger':{
        const points=[[114,168],[326,168],[171,232],[266,249],[356,209]]
        for(let j=1;j<points.length;j++)await drag(points[j-1],points[j])
        break
      }
      case 'noodles':for(let j=0;j<3;j++)await drag([250,232],[250,124],[250,232]);break
      case 'luchou':for(const x of [100,175,250,325,400])await drag([x,316],[x,61]);break
      case 'dough':
        await drag([180,207],25);await drag([320,207],50);await drag([250,298],75)
        await page.locator('[data-ready=yes]').waitFor()
        await drag([250,61],[250,211]);break
      case 'fenjiu':
        for(let j=0;j<3;j++)await drag([160,247],[340,247],[160,247])
        await page.locator('[data-ready=yes]').waitFor()
        await drag([250,260],[250,105]);break
      default:assert.fail(id)
    }
    await page.locator('.sl-life canvas[data-done=yes]').waitFor()
    await page.screenshot({path:join(dir,name+'-finish.png')})
    if(isolated)await page.locator('body[data-win]').waitFor()
    else{
      await claim(page,id,2)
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
  for(const format of ['phone','desktop','landscape'])for(const id of selected)await check(id,format)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
