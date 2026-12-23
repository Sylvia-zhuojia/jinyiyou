import {chromium} from 'playwright'
import {saltData} from '../festival-salt-data.js'
import {saltNotes} from '../salt-notes.js'
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'

const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const fallback=process.env.NO_WEBGL==='1'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined,args:fallback?['--disable-webgl','--disable-webgl2']:['--enable-unsafe-swiftshader']})
const url=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const directory=mkdtempSync(join(tmpdir(),'jinyou-salt-'))
const errors=[]
console.log(directory)
assert.equal(saltNotes.length,5)
async function test(width,height){
  const touch=width<1000
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,offline:true,reducedMotion:'reduce'})
  p.setDefaultTimeout(5100)
  p.on('pageerror',e=>errors.push([width,e.message]))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push([width,r.url()])})
  const cdp=await p.context().newCDPSession(p)
  const get=s=>p.locator(s),stage=get('.salt-layer')
  const click=el=>touch?el.tap():el.click()
  const undo=()=>click(get('.salt-read [aria-label="撤销一步"]'))
  const count=()=>get('.salt-field output').innerText()
  const total=()=>p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('jinyou-marks'))?.sx23787?.levels||{}).length)
  let box
  const act=async(kind,[u,v])=>{
    const x=box.x+u*box.width/640,y=box.y+v*box.height/520
    if(touch)return cdp.send('Input.dispatchTouchEvent',{type:'touch'+kind,touchPoints:kind==='End'?[]:[{x,y}]})
    if(kind==='End')return p.mouse.up()
    await p.mouse.move(x,y)
    if(kind==='Start')await p.mouse.down()
  }
  async function drag(...path){
    await act('Start',path[0])
    for(const q of path.slice(1))await act('Move',q)
    await act('End',path.at(-1))
  }
  async function solve(l){
    if(l===1){
      await drag([87,95])
      assert.equal(await count(),'0 / 3')
      for(const [i,v] of [.55,.72,.49].entries()){
        const pos=[87,95+144*i]
        await act('Start',pos)
        await p.waitForFunction(()=>document.querySelector('.salt-read strong').textContent.includes('到了'))
        await act('End',pos)
        assert.equal(await count(),(i+1)+' / 3',v+' '+await get('.salt-read strong').innerText())
      }
    }
    if(l===2){
      await drag([133,182]);assert.equal(await count(),'0 / 5')
      const path=[[320,81],[496,182],[133,182],[133,332],[496,332],[320,418]]
      await drag(path[1]);await undo()
      assert.equal(await count(),'0 / 5')
      for(let k=1;k<6;k++)await drag(path[k-1],path[k])
    }
    if(l===3){
      const a=[320,134],b=[190,352],c=[462,352]
      await drag(a);await drag(b);await undo()
      await click(get('[aria-label="提示一步"]'))
      assert.match(await get('.salt-read strong').innerText(),/大池倒进中池/)
      await drag(b)
      for(const [i,j] of [[b,c],[c,a],[b,c],[a,b],[b,c],[c,a]])await drag(i,j)
    }
    if(l===4){
      await drag([320,270]);await undo()
      if(width<400){
        const before=await stage.getAttribute('data-weather')
        await click(get('[aria-label="换一组风日"]'))
        assert.notEqual(await stage.getAttribute('data-weather'),before)
        for(let j=0;j<8;j++){
          await click(get('[aria-label="提示一步"]'))
          const match=/([左中右])畦/.exec(await get('.salt-read strong').innerText())
          assert(match)
          await drag([140+'左中右'.indexOf(match[1])*180,270])
        }
      }else for(const i of [1,0,0,2,1,2,2,2])await drag([140+i*180,270])
    }
    if(l===5){
      await drag([145,115],[274,117])
      assert.equal(await count(),'0 / 10')
      await drag([274,117],[199,195],[173,404])
      await drag([120,255],[243,282],[173,404])
      await drag([411,102],[508,159],[323,189],[467,404])
      await drag([399,271],[493,245],[467,404])
    }
  }
  await p.goto(url.href+'#sx23787')
  if(fallback)assert(await p.evaluate(()=>['webgl','webgl2'].every(k=>!document.createElement('canvas').getContext(k))))
  for(let l=1;l<=5;l++){
    const shot=s=>p.screenshot({path:join(directory,width+'-'+l+'-'+s+'.png')})
    try{
      await get('.salt-field[data-level="'+l+'"]').waitFor()
      await p.evaluate(()=>document.fonts.ready)
      box=await stage.boundingBox()
      assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height)
      const rendered=await stage.evaluate(can=>{
        const ctx=can.getContext('2d'),rgba=ctx.getImageData(0,0,can.width,can.height).data
        let pixels=0
        for(let i=3;i<rgba.length;i+=4)if(rgba[i])pixels++
        return {pixels,fallback:!can.dataset.scene}
      })
      assert(rendered.pixels>1300)
      if(fallback)assert.equal(rendered.fallback,true)
      await shot('start')
      await solve(l)
      assert.match(await get('.salt-read strong').innerText(),/完成/)
      await shot('done')
      const quiz=get('dialog[open] .jy-check')
      await quiz.waitFor()
      const [question,right,wrong]=saltData.levels[l-1].quiz
      assert.equal(await quiz.locator('strong').textContent(),question)
      await click(quiz.getByRole('button',{name:wrong,exact:true}))
      assert.equal(await total(),l-1)
      await click(quiz.getByRole('button',{name:right,exact:true}))
      await get('dialog[open] .press-seal').waitFor()
      assert.equal(await total(),l)
      console.log('PASS',width,l,rendered)
      if(l!==5)await click(get('.level-actions [data-ui="play"]'))
    }catch(e){errors.push([width,l,e.message.slice(0,400)]);console.log('FAIL',errors.at(-1));await shot('fail');break}
  }
  await p.close()
}
try{
  for(const [w,h] of (fallback?[[360,640]]:[[1366,768],[320,568],[720,360]]))await test(w,h)
}finally{await browser.close()}
assert.deepEqual(errors,[])
