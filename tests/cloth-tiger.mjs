import {chromium} from 'playwright'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {claim} from './claim.mjs'
import {tigerData} from '../festival-tiger-data.js'

const id='sx14226'
const url=process.env.DISCOVER_HTML?pathToFileURL(process.env.DISCOVER_HTML):new URL('../dist/index.html',import.meta.url)
const dir=mkdtempSync(tmpdir()+'/cloth-tiger-')
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const errors=[]
console.log(dir)
async function test(viewport,mobile){
  const p=await browser.newPage({viewport,hasTouch:mobile,offline:true})
  p.setDefaultTimeout(8000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())})
  const cd=mobile?await p.context().newCDPSession(p):null
  try{
    for(const k of [1,2,3,4,5]){
      const name=viewport.width+'-'+k
      await p.goto(url.href+'#'+id+'/'+k)
      const board=p.locator('canvas[data-count]')
      await p.locator('.ct-stage h2').filter({hasText:tigerData.levels[k-1].title}).waitFor()
      await p.evaluate(()=>document.fonts.ready)
      await board.waitFor()
      const r=await board.boundingBox()
      assert(r.y>=0&&r.y+r.height<viewport.height&&r.x>=0&&r.x+r.width<=viewport.width,JSON.stringify(r))
      assert(await p.locator('.ct-stage').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1))
      const pixels=()=>board.evaluate(async c=>{
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
        const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data
        const arr=new Uint32Array(d.buffer)
        const colors=new Set()
        let hash=0
        for(let i=0;i<arr.length;i+=61){
          colors.add(arr[i]);hash=(hash*31+arr[i])|0
        }
        return [colors.size,hash]
      })
      const [n,initial]=await pixels()
      assert(n>1000,'Canvas contains too few colors '+n)
      const drag=async(...points)=>{
        for(const [i,[x,y]] of points.entries()){
          const pos={x:r.x+r.width*x/680,y:r.y+r.height*y/680}
          if(mobile)await cd.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[pos]})
          else{
            await p.mouse.move(pos.x,pos.y,{steps:i?2:1})
            if(!i)await p.mouse.down()
          }
        }
        if(mobile)await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
        else await p.mouse.up()
      }
      await p.screenshot({path:dir+'/'+name+'.png'})
      if(k===1){
        await drag([340,379],[253,371],[171,337],[130,272],[147,206],[169,167],[138,109],[165,62],[213,88],[244,104],[340,84],[436,104],[467,88],[515,62],[542,109],[511,167],[533,206],[550,272],[509,337],[427,371],[340,379])
      }else if(k===2){
        await drag([105,614],[501,104])
        assert.equal(await board.getAttribute('data-count'),'0')
        await drag([105,614],[234,224]);await drag([262,614],[446,224])
        await drag([418,614],[179,104]);await drag([575,614],[501,104])
      }else if(k===3){
        await drag([508,615])
        await drag([300,113],[380,113]);await drag([340,100],[340,165])
        await drag([302,137],[378,137]);await drag([292,162],[388,162])
        await drag([340,615])
        await drag([152,269],[180,276],[206,293]);await drag([528,269],[500,276],[474,293])
        assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('jinyou-lihou-palette'))?.[0]),'#08625b')
      }else if(k===4){
        const tail=mobile?218:277
        if(!mobile)await p.locator('[data-tail="277"]').click()
        await drag([148,569],[125,202]);await drag([532,569],[555,202])
        await drag([125,286],[125,119+tail]);await drag([555,374],[555,119+tail])
        assert.equal(await p.evaluate(()=>Number(localStorage.getItem('jinyou-lihou-tail'))),tail)
      }else{
        await drag([328,448],[391,448]);await drag([340,325],[340,245]);await drag([188,614],[340,447])
      }
      const count=await board.getAttribute('data-count'),total=await board.getAttribute('data-total')
      assert.equal(count,total,'Incomplete '+name+' at '+count)
      assert.notEqual((await pixels())[1],initial)
      await p.screenshot({path:dir+'/'+name+'-done.png'})
      await claim(p,id,k)
      await p.screenshot({path:dir+'/'+name+'-claimed.png'})
      console.log('passed',name)
    }
  }catch(e){
    await p.screenshot({path:dir+'/'+viewport.width+'-fail.png'})
    console.error(e.message,await p.locator('body').innerText())
    errors.push(e.message)
  }finally{await p.close()}
}
try{
  for(const [width,height,touch] of [[360,640,true],[1366,800,false],[720,360,true]])await test({width,height},touch)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
