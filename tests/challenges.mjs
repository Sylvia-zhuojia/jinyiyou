import {claim} from './claim.mjs'
import {playTower} from './play-tower.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'

const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--enable-unsafe-swiftshader']})
const pageURL=pathToFileURL(process.env.JIN_FILE||'dist/index.html').href
const dir=mkdtempSync(tmpdir()+'/jin-levels-')
const failures=[]
console.log(dir)
const filter=process.argv.slice(2)
const op=s=>'[data-op="'+s+'"]'

async function test(id,level){
  const game=id+'/'+level
  const mobile=level!==2
  const viewport=level===1?{width:390,height:844}:mobile?{width:360,height:640}:{width:1366,height:768}
  const p=await browser.newPage({viewport,hasTouch:mobile,offline:true})
  p.setDefaultTimeout(7000)
  p.on('pageerror',e=>failures.push([game,e.message]))
  const get=s=>p.locator(s).first()
  const tap=s=>mobile?get(s).tap():get(s).click()
  const snap=label=>p.screenshot({path:dir+'/'+id+level+label+'.png'})
  const wait=n=>p.waitForTimeout(n)
  const preview='.jy-check'
  const note=()=>get('.ci-note').innerText()
  async function checkScreen(){
    const overflow=await p.evaluate(()=>[...document.querySelectorAll('#stage button,.jy-nav button')].filter(b=>{
      const r=b.getBoundingClientRect()
      return r.width&&r.height&&(r.x<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||r.y< -1)
    }).map(e=>e.title||e.innerText))
    assert.deepEqual(overflow,[])
  }
  async function support(){
    if(level>1){
      await tap('[data-ui=lesson]')
      await tap('[data-ui=teach]')
    }
    await p.waitForSelector('.jy-guide')
    for(let i=0;i<30;i++){
      await wait(220)
      if(await get(preview).isVisible())return
      if(await get('.jy-finger').getAttribute('hidden')!==null)continue
      const a=await p.evaluate(()=>{
        const finger=document.querySelector('.jy-finger'),{x,y}=finger.getBoundingClientRect()
        const delta=axis=>parseFloat(finger.style.getPropertyValue('--d'+axis))||0
        return {x,y,dx:delta('x'),dy:delta('y'),op:document.elementFromPoint(x,y)?.closest('button')?.dataset.op}
      })
      if(Math.abs(a.dx)+Math.abs(a.dy)>.1){
        await p.mouse.move(a.x,a.y)
        await p.mouse.down()
        await p.mouse.move(a.x+a.dx,a.y+a.dy,{steps:7})
        await p.mouse.up()
      }else if(mobile)await p.touchscreen.tap(a.x,a.y)
      else await p.mouse.click(a.x,a.y)
      if(a.op==='steam')break
      if(id==='shadow'&&!a.dx&&!a.dy)await wait(1400)
    }
  }
  async function silk(){
    const swatches=[[0,4,3],[1,0,4],[2,1,0]]
    const dye=i=>tap('[data-color="'+i+'"]')
    for(let layer=0;layer<3;layer++){
      for(let shape=0;shape<3;shape++){
        await tap('[data-shape="'+shape+'"]')
        if(level>1&&layer===0&&shape===1){
          await dye(0)
          await tap('.jin-slot.match')
          assert.match(await get('.jin-count').innerText(),/1 \/ 9/)
        }
        await dye(level===3?swatches[layer][shape]:shape)
        await tap('.jin-slot.match')
        const n=3*layer+shape+1
        await p.waitForFunction(n=>document.querySelector('.jin-count').textContent.includes(n===9?'三层成花':n+' / 9'),n)
      }
    }
    assert(await get('.jin-done').isDisabled())
    await get('.jin-grain input').fill(level===3?'-30':'40')
    await tap('[data-act=light]')
    await tap('.jin-done')
  }
  const tower=()=>playTower(p,level,{touch:mobile,snap})
  async function drum(){
    const notes=[
      [[0,1,0,1],[0,2,1,0],[3,0,4,1]],
      [[1,0,1,0,0,1],[0,2,1,2,0,1],[3,4,0,3,1,4]],
      [[0,1,1,0,1,0],[2,0,1,2,1,0],[4,3,0,1,3,4]]
    ][level-1]
    for(let row=0;row<3;row++){
      await tap(op(row?'next':'demo'))
      await p.waitForFunction(()=>document.querySelector('.ci-note')?.textContent.includes('轮到你'))
      if(level===2){
        const masked=()=>p.locator('.jg-staff b').evaluateAll(nodes=>nodes.filter(n=>n.textContent==='？').length)
        assert.equal(await masked(),row+1)
        await tap(op('help'))
        assert.equal(await masked(),0)
        await tap(op('help'))
        assert.equal(await masked(),row+1)
        if(!row){
          await tap('[data-ui=sound]')
          assert.equal(await masked(),0)
          await tap('[data-ui=sound]')
          assert.equal(await masked(),1)
          await snap('memory')
        }
      }
      await p.evaluate(async ({seq,ms,swing})=>{
        const begin=performance.now()
        for(const [i,n] of seq.entries()){
          const offset=(i+swing*(i%2))*ms
          if(i)await new Promise(r=>setTimeout(r,begin+offset-performance.now()))
          document.querySelector('[data-hit="'+n+'"]').dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true}))
        }
      },{seq:notes[row],ms:[780,735,670][row],swing:level===3?.35:0})
      await p.waitForFunction(()=>document.querySelector('.ci-note').textContent.includes('拍合上'))
      assert.match(await note(),level===1?/4 \/ 4/:/6 \/ 6/)
    }
  }
  async function cart(){
    const cart=s=>'[data-cart='+s+']'
    await tap(cart('help'))
    await get('[data-hint=speedHelp]').check()
    await tap(cart('resume'))
    await tap(cart('start'))
    const box=await get('.sc-dial').boundingBox()
    const hold=async()=>{
      await p.mouse.move(box.x+box.width/2,box.y+box.height/2-box.width*.425*.3)
      await p.mouse.down()
    }
    await hold()
    if(level===2){
      for(const [i,value] of [-64,46].entries()){
        await p.waitForSelector('.sc-bend:not([hidden])',{timeout:45000})
        await p.mouse.up()
        await checkScreen()
        await snap('turn'+i)
        const scene=()=>get('.sc-view').evaluate(el=>{
          const out=document.createElement('canvas')
          out.width=112;out.height=84
          const c=out.getContext('2d')
          c.drawImage(el,0,0,112,84)
          const a=new Uint32Array(c.getImageData(0,0,112,84).data.buffer)
          return [new Set(a).size,a.reduce((x,y)=>x+y,0)]
        })
        const [n,start]=await scene()
        assert(n>100)
        const target=get('.sc-bend input')
        await target.fill(String(-value))
        assert(await get(cart('cross')).isDisabled())
        await target.fill(String(value))
        await p.waitForSelector('.sc-bend button:not(:disabled)')
        await snap('turned'+i)
        assert.notEqual((await scene())[1],start)
        await tap(cart('cross'))
        await hold()
      }
    }
    await p.waitForFunction(()=>document.querySelector('.sc-score small').textContent.includes('操控达标'),null,{timeout:32000})
    await p.mouse.up()
    await p.waitForSelector('.sc-eval',{timeout:150000})
    assert.match(await get('.sc-paper').innerText(),[/随队出村/,/双弯过关/,/跟队入会/][level-1])
    if(level===2){
      await tap(cart('answer'))
      return
    }
    await tap('.sc-paper '+cart('find'))
    await snap('match')
    assert.equal(await p.locator('.sc-parts button').count(),level===1?2:4)
    for(let k=0;k<(level===1?2:4);k++){
      await tap('[data-part="'+k+'"]')
      await tap('[data-dest="'+k+'"]')
    }
  }
  try{
    // Advance driving animation frames more quickly without changing its fixed-step physics.
    if(id==='cart')await p.addInitScript(()=>{
      const raf=window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>f(t*6))
    })
    await p.goto(pageURL+'#'+(level===1?id:game))
    await p.waitForSelector('#stage canvas')
    await p.evaluate(()=>document.fonts.ready)
    await checkScreen()
    await snap('start')
    await ({silk,drum,cart,tower,bun:support,shadow:support,paper:support})[id]()
    await p.waitForSelector(preview)
    assert.match(await get('dialog').innerText(),new RegExp('第 *'+level+' *关'))
    await claim(p,id,level)
    assert.equal(await p.locator('dialog [data-ui=play][data-l="'+(level+1)+'"]').count(),level<5?1:0)
    await snap('win')
    console.log(game,'passed')
  }catch(e){
    const detail=await get('#stage').innerText({timeout:300}).catch(()=>'')
    failures.push([game,e.message.slice(0,240),detail.slice(0,270)])
    console.error(failures.at(-1))
    await snap('error')
  }finally{await p.close()}
}
try{
  for(const id of ['drum','tower','silk','bun','shadow','paper','cart']){
    for(const level of [1,2,3]){
      if(!filter.length||filter.includes(id)||filter.includes(id+'/'+level))await test(id,level)
    }
  }
}finally{await browser.close()}
assert.deepEqual(failures,[])
