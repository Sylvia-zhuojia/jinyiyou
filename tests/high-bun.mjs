import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {claim} from './claim.mjs'
const dir=mkdtempSync(tmpdir()+'/jin-bun-')
console.log(dir)
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--enable-unsafe-swiftshader']})
const errors=[]
const url=pathToFileURL(process.env.JIN_FILE||'dist/index.html').href
try{
  for(const [tier,width,height] of [[4,1280,824],[5,360,640],[4,320,568],[5,914,412]]){
    const p=await browser.newPage({offline:true,viewport:{width,height},hasTouch:true})
    p.setDefaultTimeout(10000)
    p.on('pageerror',e=>errors.push(e.message))
    const shot=name=>p.screenshot({path:dir+'/'+tier+'-'+width+'-'+name+'.png'})
    const tap=op=>p.locator('[data-op='+op+']').tap()
    const state=()=>p.locator('.banquet .ci-bar').evaluate(e=>({...e.dataset}))
    const pair=tier===5
    const valid=async()=>{
      assert(await p.locator('.banquet button').evaluateAll(a=>a.every(el=>{
        const r=el.getBoundingClientRect()
        return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&el.scrollWidth<=el.clientWidth+1
      })))
      const canvas=await p.locator('.banquet canvas').boundingBox()
      const dock=await p.locator('.banquet .ci-dock').boundingBox()
      assert(canvas.y+canvas.height<dock.y+1)
    }
    const pixels=()=>p.evaluate(()=>{
      const can=document.querySelector('.banquet canvas'),tmp=document.createElement('canvas')
      tmp.width=256;tmp.height=224
      const ctx=tmp.getContext('2d')
      ctx.drawImage(can,0,0,256,224)
      const a=ctx.getImageData(0,0,256,224).data
      return [new Set(new Uint32Array(a.buffer)).size,can.toDataURL().length]
    })
    await p.goto(url+'#bun/'+tier)
    await p.locator('.banquet canvas').waitFor()
    await p.evaluate(()=>document.fonts.ready)
    await p.waitForFunction(()=>document.querySelector('.banquet canvas').width>80)
    const before=await pixels()
    assert(before[0]>600)
    await valid()
    await shot('ready')
    await tap('dye')
    assert.equal((await state()).mode,'pinch')
    const box=await p.locator('.banquet canvas').boundingBox()
    const unit=Math.min(box.width/5.61,box.height/5.49)
    const x=box.x+box.width/2+(pair?.814:0)*unit,y=box.y+box.height/2-(pair?.45:.81)*unit
    if(width<600){
      const cdp=await p.context().newCDPSession(p)
      const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points})
      await touch('touchStart',[{x,y}])
      await touch('touchMove',[{x,y:y-.38*unit}])
      await touch('touchEnd',[])
      await cdp.detach()
    }else{
      await p.mouse.move(x,y)
      await p.mouse.down()
      await p.mouse.move(x,y-.38*unit,{steps:4})
      await p.mouse.up()
    }
    await p.waitForTimeout(100)
    assert.equal((await state()).progress,'1')
    assert.notEqual((await pixels())[1],before[1])
    await tap('undo')
    assert.equal((await state()).progress,'0')
    if(pair){
      await p.touchscreen.tap(box.x+box.width/2-.814*unit,box.y+box.height/2+.31*unit)
      assert.equal((await state()).index,'4')
      await tap('dye')
    }
    const forms=pair?[2,0,2,0,0,2,0,2]:[2,0,2,0,2,0]
    for(const len of forms)await tap(len?'longer':'shorter')
    assert.equal((await state()).progress,String(forms.length))
    await tap('dye')
    await valid()
    await tap('steam')
    assert.equal((await state()).mode,'dye')
    await tap('color1')
    assert.equal((await state()).progress,'0')
    await tap('undo')
    await tap('undo')
    assert.equal((await state()).mode,'pinch')
    await tap('dye')
    for(const dye of pair?[0,1,2,3,1,0,3,2]:[0,1,0,1,0,1])await tap('color'+dye)
    assert.equal((await state()).progress,String(forms.length))
    await shot('dyed')
    await tap('steam')
    await claim(p,'bun',tier)
    await p.keyboard.press('Escape')
    await p.waitForTimeout(135)
    await shot('cooked')
    const cooked=await pixels()
    await tap('compare')
    await p.waitForSelector('[data-op=compare][title="看成品"]')
    assert.notEqual((await pixels())[1],cooked[1])
    console.log(tier,width,'OK',cooked[0])
    await p.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
