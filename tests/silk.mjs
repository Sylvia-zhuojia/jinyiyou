import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'

const pageURL=pathToFileURL(process.argv[2]||'dist/index.html').href+'#silk'
const dir=mkdtempSync(tmpdir()+'/silk-')
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--enable-unsafe-swiftshader']})
console.log(dir)
try{
  for(const [width,height] of [[360,640],[1366,768]]){
    const touch=width<500
    const page=await browser.newPage({viewport:{width,height},offline:true,hasTouch:touch})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(6500)
    const $=s=>page.locator(s).first()
    const tap=s=>touch?$(s).tap():$(s).click()
    const shape=i=>'[data-shape="'+i+'"]'
    const slot=i=>'.jin-slot[data-slot="'+i+'"]:visible'
    const count=async n=>assert((await $('.jin-count').innerText()).includes(n===9?'三层成花':n+' / 9'))
    const center=async s=>{
      const b=await $(s).boundingBox()
      return {x:b.x+b.width/2,y:b.y+b.height/2}
    }
    const cdp=await page.context().newCDPSession(page)
    const drag=async(i,k=i)=>{
      const start=await center(shape(i)),end=await center(slot(k))
      if(touch){
        const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
        await send('touchStart',[start])
        for(let j=1;j<=5;j++)await send('touchMove',[{x:start.x+(end.x-start.x)*j/5,y:start.y+(end.y-start.y)*j/5}])
        await send('touchEnd',[])
      }else{
        await page.mouse.move(start.x,start.y)
        await page.mouse.down()
        await page.mouse.move(end.x,end.y,{steps:5})
        await page.mouse.up()
      }
      assert.equal(await page.locator('.jin-ghost').count(),0)
    }
    await page.goto(pageURL)
    await page.waitForSelector('.jin-slot:visible')
    await page.evaluate(()=>document.fonts.ready)
    const pixels=()=>page.evaluate(()=>{
      const c=document.createElement('canvas')
      c.width=c.height=64
      const g=c.getContext('2d')
      g.drawImage(document.querySelector('.jin-view canvas'),0,0,64,64)
      return g.getImageData(0,0,64,64).data.reduce((n,x)=>n+x,0)
    })
    await tap(slot(0));await tap(shape(1));await count(0)
    assert.match(await $('.jin-status').innerText(),/这里缺/)
    const initial=await pixels()
    assert(initial>30000)
    await tap(shape(0));await count(1)
    await drag(1,2);await count(1)
    await drag(1);await count(2)
    await tap('[data-color="4"]')
    await drag(2);await count(3)
    assert.equal(await page.locator('.jin-cuts .selected').count(),0)
    await tap('[data-act=undo]');await count(2)
    assert(await $('[data-color="4"]').evaluate(b=>b.classList.contains('selected')))
    await tap(shape(2));await tap(slot(2));await count(3)
    for(let n=3;n<9;n++){
      await drag(n%3);await count(n+1)
      assert.equal(await page.locator('.jin-cuts .selected').count(),0)
    }
    assert(await $('.jin-done').isDisabled())
    await $('.jin-grain input').press('ArrowRight')
    await tap('[data-act=light]')
    assert(await $('.jin-done').isEnabled())
    await page.screenshot({path:dir+'/'+width+'.png'})
    assert.notEqual(await pixels(),initial)
    assert.deepEqual(errors,[])
    await page.close()
    console.log(width,'ok')
  }
}finally{await browser.close()}
