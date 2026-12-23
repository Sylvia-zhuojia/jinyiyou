import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdtempSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {claim} from './claim.mjs'
import {pathToFileURL} from 'node:url'

const dir=mkdtempSync(tmpdir()+'/woodprint-')
console.log(dir)
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined})
const errors=[]
try{
 for(const [width,height] of [[360,640],[1470,765],[320,568],[720,360]]){
  const touch=width<1000
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,offline:true})
  p.setDefaultTimeout(5500)
  p.on('pageerror',e=>errors.push(e.message))
  const cd=await p.context().newCDPSession(p)
  const get=q=>p.locator(q)
  const btn=key=>get('[data-press="'+key+'"]')
  const press=async key=>touch?btn(key).tap():btn(key).click()
  const cv=get('.bp-frame canvas')
  const shot=name=>p.screenshot({path:dir+'/'+width+name+'.png'})
  const live=()=>get('.bp-guide output').innerText()
  const pixels=()=>cv.evaluate(el=>{
    const d=el.getContext('2d').getImageData(0,0,el.width,el.height).data
    let sum=0
    for(let i=0;i<d.length;i+=172)sum+=d[i]*(1+(i%37))
    return sum
  })
  const drag=async points=>{
    const b=await cv.boundingBox()
    for(const [i,[dx,dy]] of points.entries()){
      const x=b.x+b.width*(.5+dx/460),y=b.y+b.height*(.5+dy/520)
      if(touch)await cd.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
      else{await p.mouse.move(x,y,{steps:i?4:1});if(!i)await p.mouse.down()}
    }
    if(touch)await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await p.mouse.up()
  }
  await p.goto(pathToFileURL(process.env.DISCOVER_HTML||'dist/index.html').href+'#print/3')
  await p.evaluate(()=>document.fonts.ready)
  for(const level of [3,4,5]){
    const count=level-1
    await get('.blockprint[data-lesson="'+(level-3)+'"]').waitFor()
    await shot('-level'+level)
    const bad=await p.evaluate(()=>[...document.querySelectorAll('.blockprint button,.bp-frame canvas,.bp-guide')].filter(el=>{
      const b=el.getBoundingClientRect()
      return b.width<30||b.height<35||b.left<0||b.right>innerWidth+1||b.top<0||b.bottom>innerHeight+1||!el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
    }).map(el=>el.outerHTML.slice(0,80)))
    assert.deepEqual(bad,[])
    if(level===5&&(width===320||width===1470)){
      const initial=await pixels()
      await press('style')
      assert.notEqual(initial,await pixels())
      await shot('-alternate')
    }
    if(!touch){
      await btn('print').hover()
      const contrast=await btn('print').evaluate(el=>{
        const lum=rgb=>rgb.match(/\d+/g).slice(0,3).reduce((sum,channel,i)=>{
          const n=channel/255
          return sum+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
        },0)
        const style=getComputedStyle(el),fg=lum(style.color),bg=lum(style.backgroundColor)
        return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)
      })
      assert(contrast>=4.5,'primary hover contrast '+contrast)
    }
    await press('print')
    assert.match(await live(),/还没对准/)
    const first=await pixels()
    assert(first>1000000)
    await cv.click()
    assert.notEqual(first,await pixels())
    for(let i=0;i<count;i++){
      await get('.blockprint[data-index="'+i+'"][data-phase=fit]').waitFor()
      const s=await live()
      const deg=s.match(/(逆时针|顺时针)(\d+)°/)
      if(deg)for(let j=0;j<Number(deg[2])/3;j++)await press(deg[1]==='逆时针'?'ccw':'cw')
      const horizontal=s.match(/([左右])(\d+)格/),vertical=s.match(/([上下])(\d+)格/)
      const dx=(horizontal[1]==='右'?1:-1)*Number(horizontal[2]),dy=(vertical[1]==='下'?1:-1)*Number(vertical[2])
      if(i===1&&level===3){
        for(let j=0;j<Math.abs(dx);j++)await press(dx<0?'left':'right')
        for(let j=0;j<Math.abs(dy);j++)await press(dy<0?'up':'down')
      }else await drag([[0,0],[dx*4,dy*4],[dx*8,dy*8]])
      assert.match(await live(),/对位完成/)
      await press('print')
      if(level===4){
        await press('print')
        assert.match(await live(),/没擦到/)
        for(let y=-154;y<160;y+=77)await drag([[-108,y],[0,y],[108,y]])
        assert.match(await live(),/可以揭纸/)
        await press('print')
      }
    }
    await shot('-done'+level)
    await claim(p,'print',level)
    assert(await get('.jy-preview').evaluate(async el=>{await el.decode();return el.naturalWidth>900}))
    if(level!==5)await get('.level-actions [data-ui=play]').click()
  }
  console.log(width,'passed')
  await p.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
