import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {claim} from './claim.mjs'

const file=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const dir=mkdtempSync(join(tmpdir(),'hequ-river-'))
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined})
const id='sx15106',errors=[]
console.log('Screenshots',dir)

async function verify(touch){
  const mode=touch?'phone':'desktop'
  const page=await browser.newPage({offline:true,hasTouch:touch,viewport:touch?{width:360,height:640}:{width:1366,height:800}})
  const session=await page.context().newCDPSession(page)
  page.setDefaultTimeout(10000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
  page.on('request',r=>{if(/^http/i.test(r.url()))errors.push(r.url())})
  let box
  async function drag(steps){
    for(const [i,[a,b,pause]] of steps.entries()){
      const scale=Math.min(box.width/540,box.height/575)
      const x=box.x+box.width/2+(a-270)*scale,y=box.y+box.height/2+(b-287.5)*scale
      if(touch)await session.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
      else{await page.mouse.move(x,y,{steps:i?4:1});if(!i)await page.mouse.down()}
      if(pause)await page.waitForTimeout(pause)
    }
    if(touch)await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await page.mouse.up()
  }
  const note=word=>page.locator('.rv-night output').filter({hasText:word}).waitFor()
  const advance=n=>page.locator('.rv-night aside b').filter({hasText:n+' /'}).waitFor()
  async function sample(canvas){
    return canvas.evaluate(c=>{
      const ctx=c.getContext('2d'),a=ctx.getImageData(0,0,c.width,c.height).data
      const colors=new Set()
      let count=0,sum=0
      for(let i=0;i<a.length;i+=68){
        if(a[i+3])count++
        const value=(a[i]<<16)+(a[i+1]<<8)+a[i+2]
        colors.add(value);sum+=value
      }
      return {count,sum,colors:colors.size}
    })
  }
  try{
    await page.goto(file.href+'#'+id+'/1')
    for(let level=1;level<=5;level++){
      const game=page.locator('.rv-night[data-level="'+level+'"]')
      await game.waitFor()
      await page.evaluate(()=>document.fonts.ready)
      const canvas=game.locator('canvas')
      box=await canvas.boundingBox()
      await page.waitForTimeout(180)
      const a=await sample(canvas)
      assert(a.colors>190&&a.count>9900,JSON.stringify(a))
      const snap=tag=>page.screenshot({path:join(dir,mode+'-'+level+tag+'.png')})
      await snap('')
      await page.waitForTimeout(140)
      const b=await sample(canvas)
      assert.notEqual(a.sum,b.sum)
      const overlap=await game.evaluate(g=>{
        const footer=g.querySelector('footer').getBoundingClientRect(),header=g.querySelector('header').getBoundingClientRect()
        return footer.bottom>innerHeight+1||footer.top<header.bottom||g.scrollWidth>g.clientWidth+1
      })
      assert(!overlap)
      if(level===1){
        await drag([[91,368,835]])
        await advance(1);await drag([[91,388],[343,319]])
      }else if(level===2){
        await drag([[72,312],[198,300]]);await advance(1)
        await drag([[460,305],[351,307]]);await advance(2)
        await drag([[267,440],[267,352]])
      }else if(level===3){
        if(!touch)await game.locator('.rv-route').click()
        await drag(touch?[[240,414],[240,294]]:[[240,277],[240,425]]);await advance(1)
        await drag(touch?[[240,283],[240,401]]:[[240,426],[240,292]])
      }else if(level===4){
        await drag([[69,354]])
        for(let i=0;i<3;i++){await note('现在');await drag([[69,354]]);await advance(i+2)}
      }else{
        if(!touch)await game.locator('.rv-route').click()
        const route=touch?[[336,290],[376,402],[412,302]]:[[254,399],[401,288],[316,396]]
        for(const [i,[x,y]] of route.entries()){
          await drag((i===1)===touch?[[250,270],[250,394]]:[[252,421],[252,300]])
          await note('按住圈里的灯')
          await drag([[x,y,812]])
          await advance(i+1)
        }
      }
      await advance([2,3,2,4,3][level-1])
      await snap('-finish')
      await claim(page,id,level)
      await snap('-proof')
      if(level<5)await page.locator('.level-actions [data-ui=play]').click()
      console.log(mode,level,'ok')
    }
  }catch(e){
    await page.screenshot({path:join(dir,'failure.png')})
    console.error(errors,await page.locator('.rv-night').allTextContents())
    throw e
  }finally{await page.close()}
}
try{
  await verify(true)
  await verify(false)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
