import {claim} from './claim.mjs'
import {chromium} from 'playwright'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {groupByPlace} from '../places.js'
import {games} from '../catalog.js'
import {discover} from '../discover.js'
import {entries} from '../candidates.js'
import {albums,albumById} from '../festivals.js'
const all=[...games,...discover,...albums]
const playable=new Set(all.map(g=>g.id))
const library=[...all,...entries.filter(e=>!e.gameId&&!albumById[e.id])]
const mock=Array.from({length:50},(_,i)=>({...games.find(g=>g.id==='cart'),id:'test'+i}))
const cities=groupByPlace([...all,...mock])
assert.equal(cities.length,11)
assert.equal(cities.filter(c=>c.games.length).length,11)
assert.equal(cities.find(c=>c.name==='长治').districts.get('平顺县').length,51)
const dir=mkdtempSync(tmpdir()+'/atlas-')
console.log(dir)
const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const url=pathToFileURL('dist/index.html').href
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 for(const [width,height] of [[375,800],[1366,800],[320,568],[812,375],[820,1140],[920,500]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,offline:true})
  p.setDefaultTimeout(14000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready)
  const tap=async s=>width<900?p.locator(s).first().tap():p.locator(s).first().click()
  const snap=async name=>p.screenshot({path:dir+'/'+width+name+'.png'})
  async function index(){
    if(await p.locator('.atlas-focus').count())await tap('[data-action=expand]')
    await p.waitForSelector('.folio-index')
  }
  async function pick(city){
    await index()
    await tap('.city-stop[data-city="'+city+'"]')
    await p.waitForSelector('.city-heading h2')
    assert.equal(await p.locator('.city-heading h2').textContent(),city)
    assert.equal(await p.locator('.city-stop[aria-pressed=true]').getAttribute('data-city'),city)
  }
  for(const name of ['jin','shanxi','folio','atlas','route']){
    if(name==='folio'){
      await p.goto(url+'#map')
      await p.waitForFunction(()=>location.hash==='#folio')
    }else await p.goto(url+'#'+name)
    const folio=['folio','atlas','route'].includes(name)
    await p.waitForSelector(folio?'.v-'+name:'.gly-symbol')
    await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
    await p.waitForTimeout(85)
    await snap(name)
    const selector=folio?'.city-stop,.provincial-link':'.treasure'
    assert.equal(await p.locator(selector).count(),folio?12:62)
    const bugs=await p.evaluate(selector=>{
      let boxes=[],bad=[]
      const controls='.atlas-bar a,.atlas-bar button,.gly-home header a,.gly-home header button,.gly-home footer a,.gly-home footer button'
      for(const node of document.querySelectorAll(selector+','+controls)){
        const r=node.getBoundingClientRect()
        if(!r.width)continue
        const panel=node.closest('.folio-index')
        const bounds=panel?.getBoundingClientRect()
        const scroll=panel&&panel.scrollHeight>panel.clientHeight
        if(r.left<-.5||r.right>innerWidth+.5||(!scroll&&(r.top<-.5||r.bottom>innerHeight+.5)))bad.push(['clip',node.ariaLabel||node.textContent])
        const cy=r.y+r.height/2
        if((!scroll||cy>bounds.top&&cy<bounds.bottom)&&!node.contains(document.elementFromPoint(r.x+r.width/2,cy)))bad.push(['covered',node.ariaLabel||node.textContent])
        if(boxes.some(([b,area])=>area===panel&&Math.min(b.right,r.right)-Math.max(b.x,r.x)>1&&Math.min(b.bottom,r.bottom)-Math.max(b.y,r.y)>1))bad.push(['overlap',node.ariaLabel||node.textContent])
        boxes.push([r,panel])
      }
      return bad
    },selector)
    if(bugs.length)errors.push([width,name,bugs])
    if(folio){
      assert.equal(await p.locator('.atlas-bar h1').textContent(),'三晋非遗画册')
      assert.equal(await p.locator('.atlas-bar nav [aria-current=page]').getAttribute('href'),'#'+name)
      assert.equal(await p.locator('.folio-index .city-stop').count(),11)
      assert.equal(await p.locator('.map-sheet,.map-large,[data-region],[data-action=enlarge]').count(),0)
      await pick('阳泉')
      assert.equal(await p.locator('.atlas-items .art-entry').count(),5)
      await pick('长治')
      assert(await p.locator('.art-entry[href="#silk"]').isVisible())
      assert(await p.locator('.art-entry[href="#cart"]').isVisible())
      if(name==='folio'){
        await index()
        if(width===1366){
          const covers=p.locator('.city-stop')
          await covers.first().focus()
          await p.keyboard.press('ArrowRight')
          const city=await covers.nth(1).getAttribute('data-city')
          assert.equal(await p.locator('.city-stop:focus').getAttribute('data-city'),city)
          await p.keyboard.press('Enter')
          assert.equal(await p.locator('.city-heading h2').textContent(),city)
        }
        const unassigned=p.locator('.provincial-link[data-id=sx14643]')
        assert.match(await unassigned.textContent(),/未分市\s*1\s*条/)
        await tap('.provincial-link[data-id=sx14643]')
        assert((await p.locator('.future-note strong').textContent()).includes('猫耳朵'))
        await tap('[data-ui=close]')
        const seen=['sx14643']
        for(const {name:city} of cities){
          await pick(city)
          const rows=library.filter(g=>g.city===city)
          const live=rows.filter(g=>playable.has(g.id)).length
          const cover=p.locator('.city-stop.picked')
          const caption=await cover.getAttribute('aria-label')
          assert(caption.includes(city)&&caption.includes(rows.length+' 项收录')&&caption.includes(live+' 项可玩'),caption)
          const items=p.locator('.atlas-items .art-entry')
          const localArt=await cover.evaluate(btn=>{
            const works=new Set([...document.querySelectorAll('.atlas-items .art-entry img')].map(el=>el.src))
            const images=[...btn.querySelectorAll('.atlas-art img')].map(el=>el.src)
            return images.length===3&&new Set(images).size===3&&images.every(src=>works.has(src))
          })
          assert(localArt,city+' cover must feature three local projects')
          const actual=await items.evaluateAll(els=>els.map(e=>[e.dataset.id,e.getAttribute('href')||e.dataset.ui]))
          const ids=actual.map(([id])=>id)
          assert.deepEqual(ids.sort(),rows.map(g=>g.id).sort())
          for(const [id,target] of actual)assert.equal(target,playable.has(id)?'#'+id:'future',id)
          seen.push(...ids)
          assert.equal(await p.locator('.atlas-items .art-entry.now').count(),live)
        }
        assert.deepEqual(seen.sort(),library.map(g=>g.id).sort())
        await pick('长治')
        assert(await p.locator('.art-entry[href="#sx23555"]').isVisible())
        await tap('[data-filter=play]')
        assert.equal(await p.locator('.atlas-items .art-entry').count(),5)
        if(!await p.locator('.atlas-focus').count())await tap('[data-action=expand]')
        await p.locator('.city-filters select').first().selectOption({label:'上党区'})
        assert.equal(await p.locator('.art-entry[href="#sx23555"]').count(),1)
        if(width===375||width===1366){
          await tap('.art-entry[href="#sx23555"]')
          await p.waitForSelector('#stage')
          await tap('.jy-nav [data-ui=home]')
          await p.waitForSelector('.v-folio.atlas-focus .city-heading')
          assert.equal(await p.locator('.city-heading h2').textContent(),'长治')
          assert.equal(await p.locator('.city-filters select').first().inputValue(),'上党区')
          assert.equal(await p.locator('[data-filter=play]').getAttribute('aria-pressed'),'true')
          assert.equal(await p.locator('.atlas-items .art-entry').count(),1)
        }
        await p.locator('.city-filters select').last().selectOption({label:'传统音乐'})
        await tap('[data-action=reset]')
        assert.equal(await p.locator('.atlas-items .art-entry').count(),22)
        await pick('运城')
        assert(await p.locator('.art-entry[href="#sx23787"]').isVisible())
      }
      if(name==='route'){
        await tap('[data-action=next]')
        assert.notEqual(await p.locator('.city-heading h2').textContent(),'长治')
        await tap('[data-action=prev]')
        assert.equal(await p.locator('.city-heading h2').textContent(),'长治')
      }
    }else{
      assert.match(await p.locator('.gly-home a[href="#folio"]').textContent(),/非遗画册/)
    }
  }
  await tap('[data-ui=directory]')
  await p.locator('.jy-search').fill('尖草坪区')
  assert.equal(await p.locator('.jy-row[data-id=lantern]').count(),1)
  await p.locator('.jy-search').fill('平顺县')
  assert.equal(await p.locator('.jy-row').count(),1)
  await tap('[data-ui=close]')
  await tap('[aria-label=返回首页]')
  await p.waitForSelector('.gly-home')
  await tap('.treasure[data-id=vinegar]')
  await p.waitForSelector('#stage canvas')
  await tap('[data-ui=story]')
  assert.equal(await p.locator('dialog .jy-source').count(),3)
  assert.equal(await p.locator('dialog .jy-source').first().getAttribute('href'),'https://www.ihchina.cn/project_details/14369.html')
  await tap('[data-ui=close]')
  await tap('[data-ui=home]')
  await tap('.treasure[data-id=embroidery]')
  await tap('[data-ui=levels]')
  await tap('[data-l="2"]')
  async function finishFlower(){
    for(let i=0;i<3;i++)await tap('[data-swatch="'+i+'"]')
    for(const [i,slots] of [[0,[0,1]],[1,[2,3,4]],[2,[5]]]){
      await tap('[data-swatch="'+i+'"]')
      for(const slot of slots)await tap('[data-slot="'+slot+'"]')
    }
  }
  await snap('patchwork')
  await finishFlower()
  await p.waitForSelector('.jy-check')
  await snap('quiz')
  await p.keyboard.press('Escape')
  await tap('[data-ui=resume]')
  await claim(p,'embroidery',2)
  await p.waitForTimeout(740)
  await snap('stamp')
  if(width===375||width===1366){
    await tap('[data-ui=card]')
    await p.waitForSelector('img.postcard')
    assert.deepEqual(await p.locator('img.postcard').evaluate(async img=>{
      await img.decode()
      return [img.naturalWidth,img.naturalHeight]
    }),[1080,1440])
    const download=p.waitForEvent('download')
    await tap('dialog a[download]')
    await (await download).saveAs(dir+'/'+width+'export.png')
    await tap('[data-ui=close]')
    await tap('[data-ui=levels]')
    await tap('dialog [data-l="3"]')
  }else{
  await tap('dialog [data-ui=play]')
  }
  await p.waitForFunction(()=>location.hash==='#embroidery/3')
  await tap('[data-ui=levels]')
  await snap('levels')
  await tap('[data-l="2"]')
  await finishFlower()
  await claim(p,'embroidery',2)
  assert.equal(await p.locator('.press-seal').count(),0)
  await tap('dialog [data-ui=album]')
  await p.waitForSelector('dialog [data-project]')
  await snap('book')
  await p.keyboard.press('Escape')
  await tap('[data-ui=home]')
  assert.equal(await p.locator('.gly-tools b').textContent(),'1/190')
  await p.close()
  console.log(width,'checked')
 }
}finally{await browser.close()}
console.log('Issues',JSON.stringify(errors))
assert.deepEqual(errors,[])
