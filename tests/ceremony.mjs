import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdtempSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {questionFor} from '../rounds.js'

const dir=mkdtempSync(join(tmpdir(),'seal-ceremony-'))
const file=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const errors=[]
console.log(dir)

async function play(width,height,reduced){
  const touch=width<1000
  const id=width+'x'+height+(reduced?'-reduced':'')
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,offline:true,reducedMotion:reduced?'reduce':'no-preference'})
  p.setDefaultTimeout(4500)
  p.on('pageerror',e=>errors.push([id,e.message]))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push([id,r.url()])})
  const get=selector=>p.locator(selector)
  const shot=name=>p.screenshot({path:join(dir,id+'-'+name+'.png')})
  const click=loc=>touch?loc.tap():loc.click()
  const record=()=>p.evaluate(()=>localStorage.getItem('jinyou-marks'))
  const layer=get('dialog[open] .seal-ceremony')
  const proof=get('dialog[open] .level-proof')
  const next=get('.level-actions [data-ui=play][data-l="3"]')
  const history=()=>p.evaluate(()=>window.sealTimings)
  async function checkNext(){
    assert(await next.evaluate(button=>{
      const b=button.getBoundingClientRect()
      return b.width>0&&b.height>0&&b.x>=0&&b.y>=0&&b.right<=innerWidth&&b.bottom<=innerHeight&&
        button.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
    }),'next button occluded')
  }
  async function checkAnimation(n){
    await layer.waitFor({state:'attached'})
    assert.equal(await layer.count(),1)
    assert.equal(await layer.evaluate(el=>getComputedStyle(el).pointerEvents),'none')
    await checkNext()
    await p.waitForFunction(()=>performance.now()-window.sealTimings.at(-1).start>=450)
    await shot('press-'+n)
    await layer.waitFor({state:'detached'})
    const events=await history()
    assert.equal(events.length,n)
    const duration=events.at(-1).duration
    assert(duration>=950&&duration<2600,'unexpected seal duration '+duration+'ms')
    return Math.round(duration)
  }
  try{
    await p.goto(file.href+'#embroidery/2')
    await get('.applique').waitFor()
    await p.evaluate(()=>document.fonts.ready)
    for(let i=0;i<3;i++)await click(get('[data-swatch="'+i+'"]'))
    for(const [i,slots] of [[0,[0,1]],[1,[2,3,4]],[2,[5]]]){
      await click(get('[data-swatch="'+i+'"]'))
      for(const slot of slots)await click(get('[data-slot="'+slot+'"]'))
    }
    const check=get('dialog[open] .jy-check')
    await check.waitFor()
    const [q,right,wrong,explanation]=questionFor({id:'embroidery'},2)
    assert.equal(await check.locator('strong').textContent(),q)
    assert.equal(await record(),null)
    await p.evaluate(()=>{
      // Record even an incorrectly flashed animation on the wrong answer.
      window.sealTimings=[]
      let current
      const sheet=document.querySelector('dialog')
      new MutationObserver(()=>{
        const layer=sheet.querySelector('.seal-ceremony')
        if(layer===current)return
        const now=performance.now()
        if(current)window.sealTimings.at(-1).duration=now-window.sealTimings.at(-1).start
        if(layer)window.sealTimings.push({start:now})
        current=layer
      }).observe(sheet,{subtree:true,childList:true})
    })
    await click(check.getByRole('button',{name:wrong,exact:true}))
    assert.match(await check.locator('p').innerText(),/再想想/)
    assert.equal(await proof.count(),0)
    assert.equal(await record(),null)
    assert.deepEqual(await history(),[])
    await shot('retry')
    await click(check.getByRole('button',{name:right,exact:true}))
    await proof.waitFor()
    assert.equal(await get('.press-seal').count(),1)
    assert.equal(await check.count(),0)
    assert.ok((await get('.proof-note').textContent()).includes(explanation))
    const saved=await record()
    assert.deepEqual(Object.keys(JSON.parse(saved).embroidery.levels),['2'])
    const timings=[]
    if(!reduced)timings.push(await checkAnimation(1))
    const stamp=proof.locator('.jy-seal.is-inked')
    await stamp.waitFor()
    assert(await stamp.evaluate(el=>{
      for(let node=el;node;node=node.parentElement)if(getComputedStyle(node).opacity==='0')return false
      const rect=el.getBoundingClientRect()
      return rect.width>0&&rect.height>0&&rect.top>=0&&rect.bottom<=innerHeight
    }),'static seal hidden')
    await shot('earned')
    if(reduced){
      assert.equal(await layer.count(),0)
      assert.deepEqual(await history(),[])
    }else{
      const replay=proof.locator('[data-ui=seal-replay]')
      await click(replay)
      timings.push(await checkAnimation(2))
      assert.equal(await record(),saved,'replay changed the collection')
    }
    await checkNext()
    // Try to move on during the replay, before the flying seal lands.
    await click(proof.locator('[data-ui=seal-replay]'))
    if(reduced)assert.deepEqual(await history(),[])
    else await layer.waitFor({state:'visible'})
    await click(next)
    await p.waitForURL(file.href+'#embroidery/3')
    await get('#stage canvas').first().waitFor()
    assert.equal(await get('.seal-ceremony').count(),0)
    if(!reduced){
      const events=await history()
      assert.equal(events.length,3)
      assert(events.at(-1).duration<timings[1],'navigation waited for the stamp')
    }
    assert.equal(await record(),saved)
    console.log(id,'passed',timings)
  }catch(e){
    errors.push([id,e.message.slice(0,500)])
    await shot('failure')
    console.error(errors.at(-1))
  }finally{await p.close()}
}
try{
  for(const [w,h] of [[1366,768],[320,568],[720,360]])for(const reduced of [false,true])await play(w,h,reduced)
}finally{await browser.close()}
assert.deepEqual(errors,[])
