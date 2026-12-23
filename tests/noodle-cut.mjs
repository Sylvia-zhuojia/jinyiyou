import {chromium} from 'playwright'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {claim} from './claim.mjs'

const url=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const dir=mkdtempSync(tmpdir()+'/noodle-cut-')
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const errors=[]
console.log(dir)

async function test(viewport,mobile){
  const p=await browser.newPage({viewport,offline:true,hasTouch:mobile})
  p.setDefaultTimeout(9000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())})
  const cd=mobile?await p.context().newCDPSession(p):null
  try{
    for(const k of [4,5]){
      const name=viewport.width+'-'+k
      await p.goto(url.href+'#noodles/'+k)
      await p.locator('.nc-game h2').filter({hasText:k===4?'削出柳叶':'一锅齐整'}).waitFor()
      await p.evaluate(()=>document.fonts.ready)
      const board=p.locator('.nc-field')
      const r=await board.boundingBox()
      assert(r.y>=0&&r.y+r.height<viewport.height&&r.x>=0&&r.x+r.width<=viewport.width,JSON.stringify(r))
      assert(await p.locator('.nc-game').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1))
      const pixels=()=>board.locator('canvas').first().evaluate(async c=>{
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
        const d=document.createElement('canvas')
        d.width=c.width;d.height=c.height
        const ctx=d.getContext('2d')
        ctx.drawImage(c,0,0)
        const arr=new Uint32Array(ctx.getImageData(0,0,c.width,c.height).data.buffer)
        const colors=new Set()
        let hash=0
        for(let i=0;i<arr.length;i+=53){
          colors.add(arr[i]);hash=(hash*31+arr[i])|0
        }
        return [colors.size,hash]
      })
      const [colors,initial]=await pixels()
      assert(colors>500,'Insufficient canvas colors '+colors)
      const drag=async(...points)=>{
        for(const [i,[x,y]] of points.entries()){
          const pos={x:r.x+r.width*x/700,y:r.y+r.height*y/600}
          if(mobile)await cd.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[pos]})
          else{
            await p.mouse.move(pos.x,pos.y,{steps:i?2:1})
            if(!i)await p.mouse.down()
          }
        }
        if(mobile)await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
        else await p.mouse.up()
      }
      const point=async key=>(await board.getAttribute('data-'+key)).split(',').map(Number)
      const phase=state=>p.locator('.nc-field[data-phase='+state+']').waitFor()
      const status=p.locator('.nc-game [role=status]')
      await p.screenshot({path:dir+'/'+name+'.png'})
      await drag(await point('start'),[252,156])
      assert.match(await status.innerText(),/短/)
      if(k===5){
        const [a,b]=await point('goal')
        await drag(await point('start'),[a,b+44])
        assert.match(await status.innerText(),/厚/)
        await drag(await point('start'),[a,b])
        await phase('flight')
        await phase('ready')
        assert.match(await status.innerText(),/没接住/)
      }
      assert.equal(await board.getAttribute('data-count'),'0')
      for(let i=1;i<k;i++){
        await phase('ready')
        await drag(await point('start'),await point('goal'))
        await phase('flight')
        if(i===1){
          assert.notEqual(initial,(await pixels())[1])
          await p.screenshot({path:dir+'/'+name+'-flight.png'})
        }
        if(k===5)await drag([...(await point('pot')),438],[...(await point('catch')),438])
        await p.locator('.nc-field[data-count="'+i+'"]').waitFor()
      }
      await phase('done')
      await p.screenshot({path:dir+'/'+name+'-done.png'})
      await claim(p,'noodles',k)
      console.log('passed',name,colors)
    }
  }catch(e){
    await p.screenshot({path:dir+'/'+viewport.width+'-fail.png'})
    console.error(e.message,await p.locator('body').innerText())
    errors.push(e.message)
  }finally{await p.close()}
}
try{
  await Promise.all([[360,640,true],[1366,800,false],[720,360,true]].map(([width,height,touch])=>test({width,height},touch)))
  assert.deepEqual(errors,[])
}finally{await browser.close()}
