import {albums,albumById} from '../festivals.js'
import {chromium} from 'playwright'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {entries} from '../candidates.js'
import records from '../official-records.json' with {type:'json'}
import {games} from '../catalog.js'
import {discover} from '../discover.js'

const previews=new Map(entries.filter(g=>!g.gameId&&!albumById[g.id]).map(g=>[g.id,g]))
const playable=[...games,...discover,...albums]
const expected=new Set([...playable.map(g=>g.id),...previews.keys()])
const counts=[62,62,62]
assert.equal(previews.size,148)
assert.equal(playable.length*5,190)
assert.equal(expected.size,186)
const dir=mkdtempSync(join(tmpdir(),'jinyou-reserve-'))
const url=pathToFileURL('dist/index.html').href
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
const errors=[]
console.log('Screenshots',dir)
try{
  const p=await browser.newPage({viewport:{width:1366,height:800},offline:true,hasTouch:true})
  p.setDefaultTimeout(14000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Online request '+r.url())})
  const icons=p.locator('.treasure[data-id]')
  const sheet=p.locator('#sheet[open]')
  const activate=el=>p.viewportSize().width<700?el.tap():el.click()
  const close=async()=>{
    await activate(sheet.locator('[data-ui=close]').first())
    await sheet.waitFor({state:'hidden'})
  }
  const checkStampCount=async()=>{
    const text=(await p.locator('.gly-tools b').first().textContent()).replace(/\s/g,'')
    assert.equal(text,'0/190')
  }
  async function checkNote(item){
    await sheet.locator('.future-note').waitFor()
    const note=await sheet.locator('.heritage-record').innerText()
    assert(records[item.id].every(value=>note.includes(value)),item.id+' registry')
    assert((await sheet.locator('.future-note').first().innerText()).trim().length>0,item.id+' blank note')
    const links=await sheet.locator('a[href]').evaluateAll(a=>a.map(el=>el.href))
    assert(links.some(href=>{
      const dest=new URL(href)
      return /^(www\.)?ihchina\.cn$/i.test(dest.hostname)&&dest.pathname==='/project_details/'+item.ref+'.html'
    }),item.id+' wrong source '+links.join(' '))
    await close()
  }
  async function turn(direction){
    const old=await icons.first().getAttribute('data-id')
    await activate(p.locator('[data-turn="'+direction+'"]').first())
    await p.waitForFunction(id=>{
      const first=document.querySelector('.treasure[data-id]')
      return first&&first.dataset.id!==id
    },old)
  }
  async function inspectPage(mode,index){
    await icons.first().waitFor()
    assert.equal(await icons.count(),counts[index],mode+' page '+(index+1))
    const report=await icons.evaluateAll(async cells=>{
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=48
      const ctx=canvas.getContext('2d',{willReadFrequently:true})
      const result=[]
      for(const cell of cells){
        const id=cell.dataset.id
        const img=cell.querySelector('img')
        if(!img?.getAttribute('src')?.trim())throw new Error('Missing image '+id)
        await img.decode()
        if(!img.naturalWidth||!img.naturalHeight)throw new Error('Undecodable image '+id)
        const r=img.getBoundingClientRect()
        if(!r.width||!r.height)throw new Error('Hidden image '+id)
        ctx.clearRect(0,0,48,48)
        ctx.drawImage(img,0,0,48,48)
        const pixels=new Uint32Array(ctx.getImageData(0,0,48,48).data.buffer)
        if(new Set(pixels).size<12||pixels.filter(n=>n>>>24>8).length<24)throw new Error('Blank image '+id)
        result.push(id)
      }
      return result
    })
    await checkStampCount()
    await p.screenshot({path:join(dir,mode+'-'+(index+1)+'.png')})
    return report
  }
  for(const mode of ['jin','shanxi']){
    if(mode==='shanxi')await p.setViewportSize({width:375,height:800})
    await p.goto(url+'#'+mode)
    await p.waitForSelector(mode==='jin'?'.gly-stage.single':'.gly-stage.twin')
    await p.evaluate(()=>document.fonts.ready)
    const pages=[],opened=new Set()
    for(let i=0;i<counts.length;i++){
      if(i)await turn(1)
      const ids=await inspectPage(mode,i)
      pages.push(ids)
      for(const id of ids){
        const item=previews.get(id)
        if(!item)continue
        const cell=p.locator('.treasure[data-id="'+id+'"]')
        await activate(cell)
        await checkNote(item)
        assert.equal(new URL(p.url()).hash,'#'+mode,id+' navigated away')
        assert(await cell.isVisible(),id+' lost after close')
        opened.add(id)
      }
    }
    assert.deepEqual(new Set(pages.flat()),expected)
    assert.deepEqual(opened,new Set(previews.keys()))
    for(let i=counts.length-2;i>=0;i--){
      await turn(-1)
      assert.deepEqual(await icons.evaluateAll(a=>a.map(x=>x.dataset.id)),pages[i])
    }
    await checkStampCount()
    console.log(mode,opened.size,'previews checked')
  }
  await activate(p.locator('[data-ui=directory]').first())
  await activate(sheet.getByRole('button',{name:'新作',exact:true}))
  assert.equal(await sheet.locator('.jy-row').count(),albums.length)
  for(const g of albums)assert.equal(await sheet.locator('[data-ui=play][data-id="'+g.id+'"]').count(),1)
  await close()
  const tiger=[...previews.values()].find(g=>g.label.includes('窑洞营造'))
  assert(tiger)
  await activate(p.locator('[data-ui=directory]').first())
  await sheet.locator('.jy-search').fill('窑洞营造')
  const row=sheet.locator('.jy-row').filter({hasText:'窑洞营造'})
  await row.first().waitFor()
  assert.equal(await row.count(),1)
  await activate(row)
  await checkNote(tiger)
  await checkStampCount()
  await activate(p.locator('.gly-home a[href="#folio"]'))
  await p.waitForSelector('.atlas.v-folio')
  await activate(p.locator('.city-stop[data-city="大同"]'))
  const play=p.locator('.art-entry[href="#copper"]')
  await play.waitFor()
  const local=[...previews.values()].filter(g=>g.city==='大同')
  const entry=p.locator('.art-entry').filter({hasText:/北路梆子|雁北耍孩儿|灵丘罗罗腔/}).first()
  await entry.waitFor()
  const text=await entry.innerText()
  const match=local.find(g=>text.includes(g.label))
  assert(match,'Missing Datong preview '+text)
  await activate(entry)
  await checkNote(match)
  await p.goto(url+'#jin')
  await p.waitForSelector('.gly-home')
  await checkStampCount()
  assert.deepEqual(errors,[])
  console.log('Passed 2 layouts, 6 pages, 296 previews, directory, Datong and stamp totals')
}finally{
  await browser.close()
}
