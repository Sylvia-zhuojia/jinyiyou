import { chromium } from 'playwright'
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'

const dir=mkdtempSync(tmpdir()+'/journal-check-')
console.log(dir)
const bundle=await build({
  write:false, bundle:true, format:'iife', outdir:dir,
  stdin:{resolveDir:process.cwd(),contents:`
    import './style.css'
    import {albums} from './festivals.js'
    import {journal} from './journal.js'
    import {games as core} from './catalog.js'
    import {discover} from './discover.js'
    import {emblem} from './emblems.js'
    import {createElement, Award,ChevronLeft,ChevronRight,ArrowLeft,Images,BookOpen,Play,RotateCcw,X} from 'lucide'
    const icons={Award,ChevronLeft,ChevronRight,ArrowLeft,Images,BookOpen,Play,RotateCcw,X}
    const games=[...core,...discover,...albums]
    const icon=(k,s)=>createElement(icons[k],{width:s,height:s}).outerHTML
    const sheet=document.querySelector('#sheet')
    const modal=(title,html)=>{
      sheet.innerHTML='<div class="jy-title"><h2>'+title+'</h2><button class="jy-tool" data-close>'+icon('X',20)+'</button></div>'+html
      sheet.querySelector('[data-close]').onclick=()=>sheet.close()
      sheet.showModal()
    }
    const marks={}
    for(const [i,g] of games.entries()){
      marks[g.id]={levels:{}}
      for(let n=1;n<=5-i%6;n++)marks[g.id].levels[n]={date:new Date(2026,11,16).getTime(),message:'这一关已完成，手账打卡成功。'}
    }
    window.openJournal=()=>journal({modal,sheet,games,marks,icon,
      art:g=>emblem(core.includes(g)?g.id:'paper'),
      play:(g,n)=>window.played=[g.id,n],photo:g=>modal('作品',g.id)})
    window.openJournal()
  `},
})
const source=suffix=>bundle.outputFiles.find(f=>f.path.endsWith(suffix)).text
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({executablePath:existsSync(chrome)?chrome:undefined})
try{
  for(const [width,height] of [[1366,800],[375,740],[360,600],[812,375]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<=812,offline:true,reducedMotion:'reduce'})
    page.setDefaultTimeout(4000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.setContent('<!doctype html><html lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><dialog id="sheet"></dialog></body></html>')
    await page.addStyleTag({content:source('.css')})
    await page.addScriptTag({content:source('.js')})
    const $=s=>page.locator(s)
    const action=async s=>width<=812?$(s).first().tap():$(s).first().click()
    await $('.jj-page').first().waitFor()
    await page.screenshot({path:dir+'/'+width+'.png'})
    assert.ok(await $('#sheet').evaluate(s=>s.scrollWidth<=s.clientWidth&&s.scrollHeight<=s.clientHeight+1))
    assert.equal(await $('.jj-page').count(),width>749?2:1)
    assert.ok(await $('[data-j=prev]').isDisabled())
    await action('[data-level="1"]')
    assert.match(await $('.jj-state').innerText(),/2026\.12\.16/)
    await page.screenshot({path:dir+'/'+width+'-detail.png'})
    await action('.jj-overlay [data-j=photo]')
    assert.equal(await $('#sheet h2').innerText(),'作品')
    assert.equal(await $('#sheet').getAttribute('class')||'','')
    await action('[data-close]')
    await page.evaluate(()=>window.openJournal())
    await action('[data-j=next]')
    await action('[data-j=prev]')
    const stamps=new Set()
    for(let i=0;i<19;i+=width>749?2:1){
      await $('select').selectOption(String(i))
      const data=await page.evaluate(()=>({
        overflow:[...document.querySelectorAll('.jj-project,.jj-caption,.jj-set button')].filter(el=>el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+2).map(e=>e.className+' '+e.innerText),
        ids:[...document.querySelectorAll('.jy-seal svg')].map(e=>e.outerHTML),
      }))
      assert.deepEqual(data.overflow,[],'overflow: '+width+' '+i+' '+data.overflow)
      for(const svg of data.ids)stamps.add(svg)
    }
    assert.equal(stamps.size,190)
    assert.ok(await $('[data-j=next]').isDisabled())
    await action('[data-project="37"][data-level="5"]')
    await action('.jj-overlay [data-j=play]')
    assert.deepEqual(await page.evaluate(()=>window.played),['sx23555',5])
    assert.deepEqual(errors,[])
    await page.close()
    console.log(width+' × '+height+' passed')
  }
}finally{await browser.close()}
