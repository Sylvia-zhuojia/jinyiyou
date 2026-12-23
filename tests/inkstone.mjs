import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {claim} from './claim.mjs'

const dir=mkdtempSync(tmpdir()+'/jin-ink-')
console.log(dir)
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--enable-unsafe-swiftshader']})
const errors=[]
const url=pathToFileURL(process.env.JIN_FILE||'dist/index.html').href
const id='sx14559'
async function check(width,height,n){
  const touch=width<600
  const p=await browser.newPage({offline:true,viewport:{width,height},hasTouch:touch})
  p.setDefaultTimeout(11200)
  p.on('pageerror',e=>errors.push(e.message))
  const shot=name=>p.screenshot({path:dir+'/'+n+'-'+width+'-'+name+'.png'})
  const tap=op=>p.locator('[data-op='+op+']')[touch?'tap':'click']()
  const status=()=>p.locator('.ink-atelier .ci-bar').evaluate(e=>({...e.dataset}))
  const cdp=await p.context().newCDPSession(p)
  const dispatch=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]})
  const down=async pt=>{
    if(touch)return dispatch('touchStart',pt)
    await p.mouse.move(pt.x,pt.y)
    await p.mouse.down()
  }
  const move=pt=>touch?dispatch('touchMove',pt):p.mouse.move(pt.x,pt.y)
  const up=()=>touch?dispatch('touchEnd'):p.mouse.up()
  const path=async points=>{
    await down(points[0])
    for(const pt of points.slice(1))await move(pt)
    await up()
    await p.waitForTimeout(95)
  }
  const pixels=()=>p.evaluate(()=>{
    const can=document.querySelector('.ink-atelier canvas'),tmp=document.createElement('canvas')
    tmp.width=256;tmp.height=224
    const ctx=tmp.getContext('2d')
    ctx.drawImage(can,0,0,256,224)
    const a=ctx.getImageData(0,0,256,224).data
    return [new Set(new Uint32Array(a.buffer)).size,can.toDataURL().length]
  })
  try{
    await p.goto(url+'#'+id+'/'+n)
    await p.locator('.ink-atelier canvas').waitFor()
    await p.evaluate(()=>document.fonts.ready)
    await p.waitForFunction(()=>document.querySelector('.ink-atelier canvas').width>80)
    await p.waitForTimeout(235)
    const b=await p.locator('.ink-atelier canvas').boundingBox()
    const u=Math.min(b.width/(n===1?5.284:n===4?5.98:4.986),b.height/(n===1?4.77:5.677))
    const world=(x,z,y=.68)=>({x:b.x+b.width*.5+u*x,y:b.y+b.height*.5+u*(Math.sin(1.224)*z-Math.cos(1.224)*(y-.483))})
    const original=await pixels()
    assert(original[0]>550)
    await shot('ready')
    assert(await p.locator('.ink-atelier button').evaluateAll(a=>a.every(el=>{
      const r=el.getBoundingClientRect()
      return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&el.scrollWidth<=el.clientWidth+1
    })))
    if(n===1){
      await path([0,.09,-.09].map(x=>world(x,0)))
      assert.equal((await status()).progress,'0')
      await path([0,.82,-.82,.82,-.82,.82,-.82].map(x=>world(x,0)))
    }
    if(n===2){
      for(const [x,z] of [[-1.07,-1.46],[.14,-1.65],[1.1,-.72],[-.84,-.22],[-.26,.92],[.98,1.44]]){
        await path([-.446,-.214,.1,.38].map(t=>world(x+t,z,.79)))
      }
    }
    if(n===3){
      await path([world(-1.29,-2.112),world(-1,-1.33)])
      assert.equal((await status()).progress,'0')
      for(let j=0;j<3;j++){
        await path(Array.from({length:25},(_,i)=>{
          const t=i/24
          return world(-1.29+2.58*t,[-2.112,1.96,2.224][j]+.096*Math.sin(Math.PI*5*t+j*.6))
        }))
        assert.equal((await status()).progress,String(j+1))
      }
    }
    if(n===4){
      const button=await p.locator('[data-op=stoke]').boundingBox()
      const center={x:button.x+button.width/2,y:button.y+button.height/2}
      let held=false
      const start=Date.now()
      while(Date.now()-start<14500){
        const state=await status()
        if(state.task==='辨色')break
      const target=Number(state.step) ? .763 : .415
        if(+state.heat<target-.04&&!held){await down(center);held=true}
        if(+state.heat>target+.04&&held){await up();held=false}
        await p.waitForTimeout(56)
      }
      if(held)await up()
      assert.equal((await status()).task,'辨色')
      await shot('color')
      for(let i=0;i<4;i++){
        if(await p.locator('[data-op=sample'+i+']').count()===0)break
        await tap('sample'+i)
      }
    }
    if(n===5){
      for(let i=0;i<3;i++){
        await tap('water')
        await p.waitForTimeout(451)
      }
      assert.equal((await status()).task,'研墨')
      await path(Array.from({length:64},(_,i)=>{
        const t=i*Math.PI/10*(touch?-1:1)
        return world(.761*Math.cos(t),.412+.761*Math.sin(t),.616)
      }))
      assert.equal((await status()).task,'收墨')
      await shot('ink')
      await path([-.294,-.57,-.82].map(z=>world(0,z,.616)))
      assert.equal((await status()).task,'收墨')
      await path([-.82,-1.052,-1.281].map(z=>world(0,z,.616)))
    }
    await claim(p,id,n)
    await shot('win')
    await p.keyboard.press('Escape')
    await p.waitForTimeout(164)
    const after=await pixels()
    assert.notEqual(after[1],original[1])
    assert(after[0]>550)
    await shot('done')
    console.log(width,n,'OK',original[0],after[0])
  }catch(e){
    console.log(n,width,await status().catch(()=>null))
    await shot('error')
    throw e
  }finally{await p.close()}
}
try{
  for(const [width,height] of [[360,640],[1272,802],[320,568]])for(const n of width===320?[4,5]:[1,2,3,4,5]){
    const filters=process.argv.slice(2)
    if(!filters.length||filters.includes(String(n))||filters.includes(width+'/'+n))await check(width,height,n)
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
