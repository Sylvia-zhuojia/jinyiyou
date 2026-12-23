// Offline smoke test. Gameplay and scoring are checked separately by check-all.mjs.
import { chromium } from 'playwright'
import { existsSync, mkdtempSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
import { games } from '../catalog.js'
import { discover } from '../discover.js'
import { albums } from '../festivals.js'
import { claim } from './claim.mjs'
import { reviews } from '../reviews.js'
import records from '../official-records.json' with {type:'json'}

const url=process.env.JIN_FILE?pathToFileURL(process.env.JIN_FILE):new URL('../dist/index.html',import.meta.url)
const build=readFileSync(url)
const hash=createHash('sha256').update(build).digest('hex')
const out=mkdtempSync(join(tmpdir(),'jinyou-audit-'))
const file=join(out,'index.html')
writeFileSync(file,build)
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined,args:['--enable-unsafe-swiftshader']})
const reports=[]
const args=process.argv.slice(2)
const catalog=[...games,...discover,...albums]
const selected=catalog.filter(g=>!args.length||args.includes(g.id))
if(!selected.length){await browser.close();throw new Error('Unknown game IDs')}
const layouts=(process.env.VIEWPORTS||'360x640,720x360,1366x768').split(',').map(dim=>dim.split('x').map(Number))
console.log(out,hash)

function inspect(){
  const stage=document.getElementById('stage')
  const errors=[],notes=[]
  const label=el=>el.getAttribute('aria-label')||el.title||el.innerText?.trim()?.slice(0,20)||el.className||el.tagName
  const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'
  const inBounds=b=>b.left>=-1&&b.right<=innerWidth+1&&b.top>=-1&&b.bottom<=innerHeight+1
  const hit=(el,x,y)=>el.contains(document.elementFromPoint(x,y))
  const scrollable=el=>{
    let p=el.parentElement
    while(p&&p!==stage&&p!==document.body){
      if(/auto|scroll/.test(getComputedStyle(p).overflowY)&&p.scrollHeight>p.clientHeight+1)return true
      p=p.parentElement
    }
    return false
  }
  let controls=0,ready=0
  const canvases=[]
  for(const el of document.querySelectorAll('#stage canvas,.jy-nav button,#stage button:enabled,#stage input:enabled,.register-work,.vi-board>svg,.cm-world')){
    if(!visible(el))continue
    const b=el.getBoundingClientRect()
    if(el.tagName==='CANVAS'){
      if(!b.width||!b.height||!el.width||!el.height)errors.push('zero sized canvas '+label(el))
      if(!inBounds(b))notes.push('overflow canvas '+label(el))
      if(getComputedStyle(el).touchAction==='none'&&getComputedStyle(el).pointerEvents!=='none'){
        const points=[.25,.5,.75]
        if(!points.some(x=>points.some(y=>hit(el,b.left+b.width*x,b.top+b.height*y)))){
          const covering=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)
          if(covering?.tagName!=='CANVAS')errors.push('canvas covered '+label(el)+' by '+(covering?label(covering):'nothing'))
        }
      }
      canvases.push([Math.round(b.width),Math.round(b.height)])
      continue
    }
    if(el.matches('.vi-board>svg,.cm-world')){
      if(!inBounds(b)||b.width<100||b.height<90)errors.push('interactive SVG bounds '+label(el))
      if(![.25,.5,.75].some(x=>[.25,.5,.75].some(y=>hit(el,b.x+x*b.width,b.y+y*b.height))))errors.push('interactive SVG covered '+label(el))
      controls++;ready++
      continue
    }
    if(stage.contains(el))controls++
    const x=b.left+b.width/2,y=b.top+b.height/2
    if(!inBounds(b)){
      const report=scrollable(el)?notes:errors
      report.push('offscreen '+label(el)+' '+[b.x,b.y,b.width,b.height].map(Math.round).join(','))
    }else if(!hit(el,x,y)){
      const covering=document.elementFromPoint(x,y)
      errors.push('covered '+label(el)+' by '+(covering?label(covering):'nothing'))
    }else if(stage.contains(el))ready++
    if(b.width<24||b.height<24)notes.push('small '+label(el))
  }
  if(!canvases.length&&!ready)errors.push('no reachable controls')
  if([...stage.querySelectorAll('img')].some(img=>visible(img)&&!img.naturalWidth))errors.push('broken picture')
  if(stage.querySelector('.jy-load')||!stage.children.length)errors.push('scene failed to mount')
  if(stage.innerText.includes('undefined'))errors.push('missing text')
  return {controls,ready,canvases,errors,notes,scene:stage.firstElementChild?.className}
}

async function audit(width,height){
  const mobile=width<900
  const p=await browser.newPage({viewport:{width,height},hasTouch:mobile,offline:true})
  p.setDefaultTimeout(4500)
  let row
  p.on('pageerror',e=>row?.errors.push('script '+e.message))
  p.on('console',m=>{if(m.type()==='error')row?.errors.push(m.text().slice(0,200))})
  p.on('request',r=>{if(/^https?:/.test(r.url()))row?.errors.push('network '+r.url())})
  async function press(selector){
    const item=p.locator(selector).first(),box=await item.boundingBox()
    if(!box)throw new Error('missing '+selector)
    const x=box.x+box.width/2,y=box.y+box.height/2
    if(mobile)await p.touchscreen.tap(x,y)
    else await p.mouse.click(x,y)
  }
  async function completeModel(game,level){
    const buttons=p.locator('.ad-model button')
    const sizes=()=>buttons.evaluateAll(els=>els.map(e=>+e.dataset.size))
    const count=await buttons.count()
    for(let i=0;i<count;i++){
      const values=await sizes()
      for(let step=0;step<4&&values[i]!==3;step++){
        await press('.ad-model button[data-k="'+i+'"]')
        values[i]=values[i]%5+1
        const changed=await sizes()
        if(values.some((v,j)=>changed[j]!==v))throw new Error('model hit wrong part at '+i)
      }
    }
    await claim(p,game.id,level)
    await press('dialog[open] .jy-title [data-ui=close]')
    row.checked.push('model solved with '+(mobile?'touch':'mouse'))
  }
  try{
    await p.goto(pathToFileURL(file).href+'#jin')
    await p.locator('.gly-home').waitFor()
    await p.evaluate(()=>document.fonts.ready)
    for(const game of selected){
      for(let i=1;i<=5;i++){
        const route=game.id+'/'+i
        row={width,height,route,label:game.label,errors:[],notes:[],checked:[]}
        reports.push(row)
        try{
          await p.evaluate(hash=>{location.hash=hash},route)
          await p.waitForFunction(i=>document.querySelector('[data-ui=levels]')?.textContent.includes(String(i))&&document.querySelector('#stage>:not(.jy-load)'),i)
          await p.evaluate(async()=>{
            await document.fonts.ready
            await Promise.allSettled([...document.querySelectorAll('#stage img')].map(i=>i.decode()))
            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
          })
          const info=await p.evaluate(inspect)
          Object.assign(row,info,{errors:row.errors.concat(info.errors)})
          row.checked.push('scene')
          if(row.errors.length||process.env.CAPTURE)await p.screenshot({path:join(out,width+'-'+game.id+'-'+i+'.png')})
          for(const [name,expected] of [['lesson','.folio'],['story','.folio .jy-source'],['levels','.level-list .level-row:nth-child(5)']]){
            await press('.jy-nav [data-ui='+name+']')
            await p.locator('dialog[open] '+expected).first().waitFor()
            const content=await p.locator('dialog').innerText()
            if(name==='story'){
              const ref=reviews[game.id]
              const view=await p.locator('dialog .folio-body').evaluate(el=>({
                text:el.innerText,urls:[...el.querySelectorAll('.jy-source')].map(a=>a.href),overflow:el.scrollWidth>el.clientWidth+1
              }))
              if(!view.text.includes(ref.look)||!view.text.includes(ref.limit)||view.overflow)row.errors.push('reference text or width')
              if(!(records[game.id]||['地方资料']).every(value=>view.text.includes(value)))row.errors.push('missing registry fields')
              if(![ref.url,ref.extraUrl].filter(Boolean).every(u=>view.urls.includes(new URL(u).href)))row.errors.push('reference mismatch')
              row.checked.push('reference')
              if(process.env.CAPTURE&&i===1)await p.screenshot({path:join(out,width+'-'+game.id+'-story.png')})
            }
            if(!content.trim()||/undefined|\[object Object\]/.test(content))row.errors.push('dialog '+name+' has malformed text')
            await press('dialog[open] .jy-title [data-ui=close]')
            await p.locator('dialog[open]').waitFor({state:'hidden'})
            row.checked.push(name)
          }
          if(await p.locator('.ad-model').count())await completeModel(game,i)
          await press('.jy-nav [data-ui=home]')
          await p.locator('.gly-home').waitFor()
          row.checked.push('home')
        }catch(error){
          row.errors.push(error.message.slice(0,300))
          await p.screenshot({path:join(out,width+'-'+game.id+'-'+i+'-failure.png')}).catch(()=>{})
          await p.goto(pathToFileURL(file).href+'#jin')
        }
        if(row.errors.length)console.log(width,route,row.errors.join(' / '))
      }
      writeFileSync(join(out,'audit.json'),JSON.stringify({sha256:hash,reports},null,2))
      if(reports.length%25===0)console.log('Checked',reports.length,'of',layouts.length*selected.length*5)
    }
  }finally{await p.close()}
}
try{
  for(const [width,height] of layouts)await audit(width,height)
}finally{await browser.close()}
const failures=reports.filter(r=>r.errors.length)
console.log(reports.length,'level layouts,',failures.length,'issues. Report:',join(out,'audit.json'))
if(failures.length)process.exitCode=1
