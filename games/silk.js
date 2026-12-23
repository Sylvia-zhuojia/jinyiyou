import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import './silk.css'

const tau=Math.PI*2
const palettes=[['胭脂','#c62947'],['丹霞','#ed642d'],['秋香','#f3b341'],['藕荷','#c178a7'],['月白','#f6ece1'],['碧霄','#35a3a4']]
const captions=['外瓣','重瓣','心瓣']
const shapes=['圆瓣','双瓣','尖瓣']
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)

// Model, cutout, fabric sample and the dragged piece use the same silhouette.
function pattern(kind,u,t,len,width,loft,seed=0){
  const a=Math.PI*t
  const sin=Math.max(0,Math.sin(a))
  const radius=kind===2?sin**.93:sin**.48
  const cross=u*radius*(kind===2?.91:.63+.63*t)
  const x=width*cross
  const notch=kind===1?.265*Math.exp(-cross*cross*10):0
  const y=len*t*(1-notch*t*t)
  const folds=.043*Math.cos(17*u+seed+t*1.3)+.026*Math.sin(31*u+seed)
  const z=loft*(radius*(.18+.69*Math.sqrt(Math.max(0,1-u*u))+.13*Math.cos(8*u+t+seed)+folds*t)+.56*t*t)
  return v(x,y,z)
}
function rim({kind,len,width,loft,seed}){
  return Array.from({length:85},(_,i)=>pattern(kind,i<42?-1:1,1-Math.abs(i/42-1),len,width,loft,seed))
}
function sample(kind,len=1.88,width=.78){
  const edge=rim({kind,len,width,loft:0,seed:0})
  const d=edge.map((p,i)=>(i?'L':'M')+(20+38*p.x/len).toFixed(2)+','+(41-38*p.y/len).toFixed(2)).join('')+'Z'
  const tip=kind===1?16:9
  return `<svg aria-hidden="true" width="35" height="40" viewBox="0 0 40 44">
    <path d="${d}" fill="currentColor" stroke="#7c402d" stroke-width="1.35"/>
    <path d="M20 38 Q11 20 19 ${tip} Q17 21 20 38Z" fill="#fffbe6" opacity=".65"/>
    <path d="M20 38 Q26 21 21 ${tip} Q30 21 20 38Z" fill="#763821" opacity=".31"/>
    <path d="M20 37L20 ${tip}" stroke="#ffe8ad" stroke-width=".8"/>
  </svg>`
}
function fabricGeometry(params){
  const [nx,ny]=[54,42]
  const pos=[],uv=[],index=[]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const p=pattern(params.kind,i*2/nx-1,j/ny,params.len,params.width,params.loft,params.seed)
    pos.push(...p);uv.push(i/nx,j/ny)
    if(i<nx&&j<ny){let a=j*(nx+1)+i,b=a+nx+1;index.push(a,a+1,b,b,a+1,b+1)}
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(index);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.computeVertexNormals()
  return geo
}

// The piping follows the curved cloth itself. Joint seams stay attached during placement.
function piping(params,leaf){
  const point=(u,t)=>pattern(params.kind,u,t,params.len,params.width,params.loft,params.seed)
  const strokes=[]
  const add=(path,r,n)=>strokes.push(new T.TubeGeometry(new T.CatmullRomCurve3(path),n,r,5,false))
  for(const sign of [-1,1]){
    add(Array.from({length:31},(_,i)=>point(sign*.997,i/30)),.012,40)
    if(leaf)for(let j=0;j<6;j++){
      const offset=.15+j*.1
      add(Array.from({length:13},(_,i)=>point(sign*i/16,offset+.2*(i/12)**1.45)),.006,15)
    }
  }
  const combined=mergeGeometries(strokes)
  strokes.forEach(s=>s.dispose())
  return combined
}

function satin(base,dir,isLeaf){
  const mat=new T.MeshStandardMaterial({color:base,side:T.DoubleSide,roughness:.55})
  const grain={value:dir}
  mat.userData.grain=grain
  mat.onBeforeCompile=shader=>{
    shader.uniforms.thread=grain
    shader.vertexShader='varying vec2 woven;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n woven=uv;')
    shader.fragmentShader='varying vec2 woven; uniform float thread;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 axis=vec2(cos(thread),sin(thread));
      float weft=dot(woven,axis);
      float fine=sin(weft*470.0)*(1.-smoothstep(0.,1.2,fwidth(weft)*80.));
      float folds=sin(weft*144.0+sin(woven.y*5.));
      float edge=min(woven.x,1.-woven.x);
      float center=abs(woven.x-.5);
      float yarns=sin(weft*105.+.3*sin(woven.y*45.));
      diffuseColor.rgb*=.34+.98*woven.y+.076*folds+.13*fine+.054*yarns;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.47,.115),.64*(1.-smoothstep(0.,.026,edge)));
      ${isLeaf?'diffuseColor.rgb+=vec3(.48,.31,.06)*(1.-smoothstep(0.,.022,center));':''}
    `).replace('#include <opaque_fragment>',`
      vec3 threadAxis=normalize(dFdx(vViewPosition)*axis.x+dFdy(vViewPosition)*axis.y);
      float gleam=pow(abs(dot(normalize(normal+threadAxis*.32),normalize(vec3(.28,.18,1.)))),12.);
      outgoingLight+=gleam*(.27+.14*fine+.042*yarns)*vec3(1.,.76,.57)*(.35+woven.y);
      #include <opaque_fragment>
    `)
  }
  mat.customProgramCacheKey=()=>isLeaf?'silk-leaf':'silk-flower'
  return mat
}

export default function mount(root,api){
  let dispose
  const show=alternate=>{
    dispose?.()
    dispose=workshop(root,api,alternate,()=>show(!alternate))
  }
  show(false)
  return ()=>dispose()
}

function workshop(root,api,alternate,swap){
  const {icon}=api
  const tier=api.level||1
  const expert=tier>=4
  const grainTarget=alternate?[-60,30,-15]:[45,-45,15]
  const recipe=alternate?[[4,3,5],[3,4,2],[5,2,4]]:[[0,4,3],[1,0,4],[2,1,0]]
  const btn=(name,i,label,txt='')=>`<button data-act="${name}" title="${label}" aria-label="${label}">${icon(i,19)}${txt}</button>`
  root.innerHTML=`<div class="jinsilk">
    <header><span>长治 · 上党堆锦</span><h2>${tier===5?'层叠生光':expert?'绸瓣试样':'牡丹开屏'}</h2><div class="jin-count"></div></header>
    <button class="jin-pattern" data-act="pattern" aria-label="切换牡丹小样" title="落瓣之前可以更换小样">${icon('Repeat2',15)}${alternate?'换红牡丹':'换青牡丹'}</button>
    <div class="jin-view"></div>
    <aside>${btn('undo','Undo2','拆下上一瓣')}${btn('side','Eye','看侧面')}${btn('light','Sun','转动灯光')}${btn('split','Layers','逐层看花')}${btn('zoom','ZoomIn','细看丝纹')}</aside>
    <footer><div class="jin-status" role="status"></div><div class="jin-align" hidden><label>转瓣<input aria-label="转瓣" type="range" min="-80" max="80" value="0"><output></output></label>
        <button data-act="put">${icon('Layers',17)}叠放</button></div><div class="jin-shop">
      <div class="jin-cuts">${shapes.map((name,i)=>`<button data-shape="${i}" title="${name}" aria-label="${name}">${sample(i)}<small>${name}</small></button>`).join('')}</div>
      <div class="jin-colors">${palettes.map(([name,color],i)=>`<button data-color="${i}" title="${name}" aria-label="${name}" style="--dye:${color}"></button>`).join('')}</div>
      <label class="jin-grain">丝向<input type="range" min="-90" max="90" value="30"><output>30°</output></label>
      <button class="jin-done" data-act="save" hidden>${icon('Check',19)}完成</button>
    </div></footer>
  </div>`
  const $=q=>root.querySelector(q), $$=q=>[...root.querySelectorAll(q)]
  const view=$('.jin-view'),status=$('.jin-status')
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const canvas=renderer.domElement
  canvas.setAttribute('aria-label','上党堆锦牡丹图')
  view.append(canvas)
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.1,40)
  camera.position.set(0,0,17)
  const panel=new T.Group()
  scene.add(panel)
  const lamp=new T.DirectionalLight(0xffedd4,2.45)
  lamp.castShadow=true
  lamp.shadow.mapSize.set(1024,1024)
  Object.assign(lamp.shadow.camera,{near:.1,far:28,left:-4,right:4,top:4,bottom:-4})
  lamp.shadow.normalBias=.014
  scene.add(lamp,new T.HemisphereLight(0xfff9f0,0xefd8ee,1.68))
  let angle=1.9,tilt=-.10,turn=0,swatch=alternate?5:0,shape=null,yarn=Math.PI/6
  let tuned=false,lit=false,split=false,zoom=false,elevation=0
  const material=(color,metalness=.15)=>new T.MeshStandardMaterial({color,metalness,roughness:.46})
  function mesh(geo,mat,parent=panel){
    const obj=new T.Mesh(geo,mat)
    obj.castShadow=obj.receiveShadow=true
    parent.add(obj)
    return obj
  }
  const gold=material('#dcaa54',.58)
  const frameMat=material('#7d361d',.28)
  const hem=material('#ffa963',.3)
  const leafThread=material('#afb773',.22)
  const spool=mesh(new T.CylinderGeometry(3.56,3.48,.19,144),frameMat)
  spool.rotation.x=Math.PI/2
  spool.position.z=-.12
  const base=mesh(new T.CircleGeometry(3.51,144),satin(alternate?'#35274d':'#305d5b',.35,false))
  base.castShadow=false
  for(const [r,t,m] of [[3.55,.115,frameMat],[3.49,.045,gold],[3.35,.014,gold],[3.63,.03,gold]]){
    mesh(new T.TorusGeometry(r,t,12,140),m).position.z=.035
  }
  const vines=[]
  for(const sign of [-1,1]){
    const curve=Array.from({length:561},(_,i)=>{
      const a=i*tau/560, radius=3.244+sign*.064*Math.sin(a*28)
      return v(radius*Math.sin(a),radius*Math.cos(a),.026+sign*.016*Math.cos(a*28))
    })
    vines.push(new T.TubeGeometry(new T.CatmullRomCurve3(curve),840,.012,6,true))
  }
  mesh(mergeGeometries(vines),gold)
  vines.forEach(m=>m.dispose())
  const beadGeo=new T.SphereGeometry(1,10,8)
  for(let i=0;i<56;i++){
    const a=tau*i/56,b=mesh(beadGeo,gold)
    b.position.set(3.424*Math.sin(a),3.424*Math.cos(a),.045)
    b.scale.set(.026,.026,.022)
  }
  for(let i=0;i<14;i++){
    const a=tau*i/14+.19, r=1.45+.09*Math.sin(i*32)
    const cut={kind:2,len:1.8-r*.08,width:.42+(i%3)*.12,loft:.22,seed:i}
    const leaf=mesh(fabricGeometry(cut),satin(['#499974','#126d60','#72a86d'][i%3],i*.4,true))
    mesh(piping(cut,true),leafThread,leaf)
    leaf.rotation.z=a+.2
    leaf.position.set(-r*Math.sin(a),r*Math.cos(a),.03)
  }
  const pieces=[],stack=[],targets=[]
  function swatchFor(l,kind){
    return tier===3||tier===5?recipe[l][kind]:palettes.findIndex((_,i)=>!stack.some(piece=>piece.l===l&&piece.dye===i))
  }
  const pollen=new T.Group()
  panel.add(pollen)
  const stamens=new T.InstancedMesh(beadGeo,gold,115)
  const dummy=new T.Object3D()
  for(let i=0;i<115;i++){
    const a=i*2.4,r=.038*Math.sqrt(i)
    dummy.position.set(-r*Math.sin(a),r*Math.cos(a),1.11+.062*Math.sin(i))
    dummy.scale.set(.038,.038,.118)
    dummy.rotation.set(-r*Math.cos(a),-r*Math.sin(a),a)
    dummy.updateMatrix()
    stamens.setMatrixAt(i,dummy.matrix)
    stamens.setColorAt(i,new T.Color(['#fff4b2','#ffb028','#ffd253'][i%3]))
  }
  pollen.add(stamens)
  pollen.visible=false
  const die=new T.MeshBasicMaterial({color:'#f2dba1',transparent:true,opacity:.49,side:T.DoubleSide,depthWrite:false})
  const thread=new T.LineDashedMaterial({color:'#fff9c2',dashSize:.074,gapSize:.04})
  const activeDie=new T.MeshBasicMaterial({color:'#ffc43b',transparent:true,opacity:.92,side:T.DoubleSide,depthTest:false})
  const activeThread=new T.LineBasicMaterial({color:'#fffcea',depthTest:false,transparent:true})
  let layer=0,focusKind=null,requested=null
  const sizes=alternate?[12,9,6]:[11,8,5]
  const petals=alternate?['#166f84','#4cbcbc','#f3e5ec']:['#af1438','#ef3c50','#ff9c81']
  for(const [l,n] of sizes.entries()){
    const omitted=(alternate?[[1,5,9],[0,3,6],[1,3,5]]:[[0,3,7],[1,4,6],[0,2,4]])[l]
    for(let i=0;i<n;i++){
      const j=omitted.indexOf(i)
      const a=i*tau/n+(alternate?.26+.23*l:.37*l),r=[.71,.44,.12][l]
      const kind=(j<0?i:j)+l+(alternate?2:0)
      const params={kind:kind%3,len:(alternate?[1.97,1.56,1.05]:[1.88,1.42,1.08])[l],loft:(alternate?.485:.42)-.036*l,width:(alternate?[.69,.61,.44]:[.78,.68,.5])[l],seed:i*3}
      const geometry=fabricGeometry(params)
      const g=new T.Group()
      panel.add(g)
      g.position.set(-Math.sin(a)*r,Math.cos(a)*r,.2+l*.269+.022*(i%2))
      g.rotation.z=a
      const petal=mesh(geometry,satin(petals[l],.7*Math.cos(a),false),g)
      mesh(piping(params,false),hem,petal)
      const slot=mesh(geometry,die,g);slot.castShadow=slot.receiveShadow=false
      const outline=new T.Line(new T.BufferGeometry().setFromPoints(rim(params)),thread)
      outline.computeLineDistances()
      outline.position.z=.019
      g.add(outline)
      const item={l,kind:params.kind,g,slot,petal,outline,z:g.position.z,len:params.len,fixed:j<0,filled:j<0}
      slot.userData.item=petal.userData.item=item
      pieces.push(item)
      if(j>=0){
        const pin=document.createElement('button')
        pin.className='jin-slot'
        pin.textContent=shapes[item.kind]
        pin.dataset.slot=item.kind
        pin.setAttribute('aria-label',shapes[item.kind]+'空位')
        pin.onclick=()=>select(item)
        view.append(pin)
        item.pin=pin
        item.params=params
        item.offset=(j%2?-1:1)*(alternate?-1:1)*(26+((l*3+j)*23)%49)
        targets.push(item)
      }
    }
  }
  let dirty=true,last=null
  function focusPoint(piece){
    const {kind,len,width,loft,seed}=piece.params
    const p=piece.g.localToWorld(pattern(kind,0,kind===1?.45:.56,len,width,loft,seed)).project(camera)
    return {x:(1+p.x)*canvas.clientWidth/2,y:(1-p.y)*canvas.clientHeight/2}
  }
  const draw=()=>{
    lamp.position.set(Math.cos(angle)*6,Math.sin(angle)*6,6)
    for(const piece of pieces)piece.g.position.z=piece.z+elevation*(piece.l-.6)
    pollen.position.z=elevation*1.4
    camera.zoom=zoom?1.75:1
    camera.updateProjectionMatrix()
    panel.rotation.set(tilt,turn,0)
    renderer.render(scene,camera);dirty=false
    for(const item of targets)if(!item.pin.hidden)positionPin(item)
  }
  function positionPin(item){
    const {x,y}=focusPoint(item)
    item.pin.style.left=x+'px'
    item.pin.style.top=y+'px'
  }
  const dial=$('.jin-align input')
  const turnBy=item=>Number(dial.value)+item.offset
  const aligned=item=>Math.abs(turnBy(item))<=(tier===4?7:4)
  const threadOK=item=>tier!==5||Math.abs(yarn*180/Math.PI-grainTarget[item.l])<=5
  function sync(){
    const pending=targets.filter(o=>!o.filled)
    layer=pending[0]?.l??3
    for(const item of pieces){
      const active=item.l===layer&&!item.filled
      item.g.visible=item.l<=layer
      const matched=active&&item.kind===shape
      const testing=expert&&matched
      if(expert&&!item.filled){
        item.petal.position.z=testing?.16:0
        item.petal.rotation.z=testing?-turnBy(item)*Math.PI/180:0
        item.petal.material.color.set(palettes[swatch][1])
        item.petal.material.userData.grain.value=yarn
        const pin=item.pin
        pin.textContent=testing?'试叠':shapes[item.kind]
        pin.style.opacity=testing?0:1
        pin.style.pointerEvents=testing?'none':''
        pin.tabIndex=testing?-1:0
      }
      item.slot.visible=item.outline.visible=active
      item.slot.material=matched&&!expert?activeDie:die
      item.outline.material=matched?activeThread:thread
      item.slot.renderOrder=matched?2:1
      item.outline.renderOrder=matched?3:1
      if(item.pin){
        if(active&&item.pin.hidden)positionPin(item)
        item.pin.hidden=!active
        item.pin.classList.toggle('match',matched)
        item.pin.classList.toggle('asked',active&&item.kind===focusKind)
      }
      item.petal.visible=item.filled||testing
    }
    pollen.visible=layer===3
    $('.jin-count').textContent=layer===3?'三层成花':captions[layer]+' · '+stack.length+' / 9'
    const trial=expert&&pending.find(o=>o.l===layer&&o.kind===shape)
    $('.jin-align').hidden=!trial
    $('.jin-grain').hidden=expert?!(trial&&tier===5):layer!==3
    $('.jin-colors').hidden=expert?layer===3||tier===4:layer===3&&tier>1&&!last?.fixed
    $('.jin-done').hidden=layer!==3
    $('.jin-done').disabled=!lit||!tuned
    $('.jin-cuts').hidden=layer===3
    $('[data-act=undo]').disabled=!stack.length
    $('.jin-pattern').hidden=!!stack.length||shape!==null
    $$('.jin-cuts button').forEach((b,i)=>{
      const piece=pending.find(o=>o.l===layer&&o.kind===i)
      b.classList.toggle('selected',shape===i)
      b.classList.toggle('asked',focusKind===i&&shape!==i)
      b.setAttribute('aria-pressed',String(shape===i))
      b.style.color=palettes[swatch][1]
      b.disabled=!piece
      if(b.dataset.layer!==String(layer)){
        b.dataset.layer=layer
        if(piece)b.innerHTML=sample(i,piece.len,piece.params.width)+'<small>'+shapes[i]+'</small>'
      }
    })
    $$('.jin-colors button').forEach((b,i)=>{
      b.classList.toggle('selected',i===swatch)
      b.classList.toggle('asked',layer<3&&(tier===3||tier===5)&&i!==swatch&&i===swatchFor(layer,shape??focusKind??pending[0].kind))
      b.setAttribute('aria-pressed',String(i===swatch))
    })
    if(layer<3){
      const ask=focusKind??pending[0].kind
      const cue=shape??ask
      const tip=['顶端圆润','顶端有凹口','顶端收尖'][cue]
      status.textContent=shape===null?tip+'的'+shapes[cue]+'在哪里？':palettes[swatch][0]+' · '+shapes[shape]+' → 金色空位'
      const needed=swatchFor(layer,cue)
      const wrong=tier===2?stack.some(p=>p.l===layer&&p.dye===swatch):tier===3&&swatch!==needed
      if(tier===3)status.textContent=wrong?shapes[cue]+'要用'+palettes[needed][0]+' · 选虚线圈中的颜色':
        palettes[needed][0]+'配'+shapes[cue]+' · '+(shape===null?'选同形绸瓣':'放进金色空位')
      if(tier===2&&shape===null)status.textContent='每层三色不重复 · 先选一片'+shapes[cue]
      if(tier===2&&wrong)status.textContent=palettes[swatch][0]+'已用过 · 这一层还缺新色'
      if(expert){
        status.textContent='选一片绸瓣，转到白色底稿线上'
        if(trial){
          const offset=turnBy(trial),fit=aligned(trial)
          $('.jin-align output').textContent=fit?'对齐':(offset>0?'向左 ':'向右 ')+Math.abs(offset)+'°'
          const color=tier===5&&swatch!==needed
          status.textContent=!fit?'滑动转瓣，让两边裁线贴合':color?'依样配色 · '+shapes[cue]+'选'+palettes[needed][0]:!threadOK(trial)?captions[layer]+'丝向 · '+grainTarget[layer]+'°（±5°）':'裁边吻合 · 叠放到花面'
          $('[data-act=put]').disabled=!fit||color||!threadOK(trial)
        }
      }
      const fresh=tier===2?palettes.findIndex((_,i)=>!stack.some(p=>p.l===layer&&p.dye===i)):needed
      if(wrong)api.guide?.(layer*2,'[data-color="'+fresh+'"]')
      else if(shape===null)api.guide?.(layer*2,'[data-shape="'+ask+'"]')
      else api.guide?.(layer*2+1,()=>{
        const item=targets.find(o=>o.l===layer&&!o.filled&&o.kind===shape)
        if(!item)return
        const b=item.pin.getBoundingClientRect()
        return {x:b.left+b.width/2,y:b.top+b.height/2}
      })
    }else{
      status.textContent=!tuned?(tier===3?'丝向对样 · −30°（±5°）':'三层叠齐 · 调丝向'):!lit?'丝向已定 · 转灯赏锦':'三层牡丹 · 待赏鉴'
      if(expert)status.textContent=!tuned?'逐层看花，检查绸面起伏':!lit?'转动灯光，看看层间投影':'收拢绸瓣 · 完成作品'
      if(!tuned)api.guide?.(6,()=>{
        const b=$('.jin-grain input').getBoundingClientRect()
        const point=t=>b.x+8+(b.width-16)*t
        return {x:point(yarn/Math.PI+.5),y:b.y+b.height/2,toX:point(tier===3?1/3:.22),toY:b.y+b.height/2}
      })
      else if(!lit)api.guide?.(7,'[data-act="light"]')
      else api.guide?.(8,'.jin-done')
    }
    dirty=true
  }
  const picker=new T.Raycaster()
  function pick(x,y){
    const r=canvas.getBoundingClientRect()
    picker.setFromCamera(new T.Vector2(2*(x-r.left)/r.width-1,1-2*(y-r.top)/r.height),camera)
    return picker.intersectObjects(layer===3?pieces.map(i=>i.petal):targets.filter(i=>i.l===layer&&!i.filled).map(i=>i.slot),false)[0]?.object.userData.item
  }
  function select(item,confirm=false){
    if(!item){
      if(layer<3)status.textContent=shape===null?'还没选瓣 · 圆瓣、双瓣或尖瓣':'待放入金色空位 · '+shapes[shape]
      return
    }
    if(item.l!==layer&&layer!==3)return
    if(item.filled){
      if(layer!==3)return
      if(expert){sync();return}
      if(tier>1&&!item.fixed){status.textContent='配色已定 · 调整丝向或转灯';return}
      last=item
      swatch=palettes.findIndex(([,c])=>new T.Color(c).equals(item.petal.material.color))
      if(swatch<0)swatch=0
      yarn=item.petal.material.userData.grain.value
      $('.jin-grain input').value=Math.round(yarn*180/Math.PI)
      $('.jin-grain output').textContent=$('.jin-grain input').value+'°'
      sync()
      status.textContent='已选'+shapes[item.kind]+' · 可换色调丝向'
      api.tone(660,.2)
      return
    }
    if(expert&&!confirm){
      shape=item.kind;focusKind=null;requested=null
      dial.value='0'
      resetView();sync()
      return
    }
    if(expert&&(!aligned(item)||!threadOK(item)||tier===5&&swatch!==recipe[layer][item.kind]))return
    if(shape===null){
      focusKind=item.kind
      requested=item
      sync()
      if(tier===1)status.textContent='这处缺'+shapes[item.kind]+' · 下方同名绸瓣已标出'
      return
    }
    if(item.kind!==shape){
      status.textContent='这里缺'+shapes[item.kind]+'，已选'+shapes[shape]+'对应金色位置'
      api.tone(174,.16)
      return
    }
    if(tier===2&&stack.some(p=>p.l===layer&&p.dye===swatch)||tier===3&&swatch!==recipe[layer][shape]){
      sync();api.tone(174,.12);return
    }
    item.petal.rotation.z=0;dial.value="0"
    item.dye=swatch
    item.petal.material.color.set(palettes[swatch][1])
    item.petal.material.userData.grain.value=yarn
    item.filled=true;last=item;stack.push(item)
    item.born=performance.now()
    api.tone([330,392,494,587,659,784,880,988,1174][stack.length-1],.38)
    const next=targets.find(k=>!k.filled)
    if(next&&next.l!==layer)swatch=(swatch+1)%6
    shape=null;focusKind=null;requested=null
    if(stack.length===1)api.learn?.('cut')
    if(stack.length===3)api.learn?.('layers')
    if(stack.length===6)api.learn?.('relief')
    if(stack.length===9)api.learn?.('light')
    sync()
  }
  $('.jin-pattern').onclick=swap
  dial.oninput=sync
  $('[data-act=put]').onclick=()=>select(targets.find(o=>o.l===layer&&!o.filled&&o.kind===shape),true)
  let drag=null
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,angle,turn}
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    const dx=(e.clientX-drag.x)/view.clientWidth
    angle=drag.angle+dx*tau
    turn=T.MathUtils.clamp(drag.turn+dx*1.7,-.85,.85)
    dirty=true
  }
  canvas.onpointerup=e=>{
    if(drag&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<10)select(pick(e.clientX,e.clientY))
    drag=null
  }
  canvas.onpointercancel=()=>drag=null
  $$('.jin-cuts button').forEach((b,i)=>{
    const choose=()=>{
      if(b.disabled)return
      if(zoom||split||tilt<-.5||Math.abs(turn)>.3)resetView()
      if(expert&&shape!==i)dial.value='0'
      shape=i;focusKind=null;sync()
    }
    const finishTap=()=>{
      if(requested){
        if(requested.kind!==shape){
          const wrong=shape
          shape=null;focusKind=requested.kind;sync()
          status.textContent='这里缺'+shapes[focusKind]+'，刚才选的是'+shapes[wrong]
          api.tone(174,.16)
        }else select(requested)
      }
    }
    // Pointer gestures complete on release. A click generated by that release
    // can arrive after the next layer has already enabled the same button.
    b.onclick=e=>{
      if((expert||e.detail===0)&&!b.disabled){choose();finishTap()}
    }
    b.onpointerdown=e=>{
      if(expert)return
      if(b.disabled||!e.isPrimary||e.button!==0)return
      b.setPointerCapture(e.pointerId)
      choose()
      const ghost=b.querySelector('svg').cloneNode(true)
      ghost.classList.add('jin-ghost');ghost.style.color=palettes[swatch][1];root.append(ghost)
      const release=()=>{
        ghost.remove()
        b.onpointermove=b.onpointerup=b.onlostpointercapture=b.onpointercancel=null
      }
      const moved=ev=>Math.hypot(e.clientX-ev.clientX,e.clientY-ev.clientY)>10
      b.onpointermove=ev=>{
        if(e.pointerId!==ev.pointerId||!moved(ev))return
        ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';ghost.style.display='block'
      }
      b.onpointerup=ev=>{
        if(e.pointerId!==ev.pointerId)return
        release()
        if(moved(ev)){
          requested=null
          const pin=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.jin-slot')
          select(pin?targets.find(p=>p.pin===pin):pick(ev.clientX,ev.clientY))
        }else finishTap()
      }
      b.onlostpointercapture=b.onpointercancel=()=>{
        release()
        shape=null;focusKind=requested?.kind??null;sync()
      }
    }
  })
  $$('.jin-colors button').forEach((b,i)=>b.onclick=()=>{
    swatch=i
    if(last&&layer===3&&(tier===1||last.fixed))last.petal.material.color.set(palettes[i][1])
    sync()
  })
  $('.jin-grain input').oninput=e=>{
    yarn=Number(e.target.value)*Math.PI/180
    $('.jin-grain output').textContent=e.target.value+'°'
    if(last&&(!expert||layer===3))last.petal.material.userData.grain.value=yarn
    if(expert)sync()
    if(layer===3&&!expert){
      tuned=tier!==3||Math.abs(Number(e.target.value)+30)<=5
      if(!tuned)lit=false
      sync()
    }
    dirty=true
  }
  $('[data-act=undo]').onclick=()=>{
    const item=stack.pop()
    if(!item)return
    item.filled=false;item.born=0;dial.value='0';shape=null;focusKind=item.kind;requested=null;last=stack.at(-1)
    swatch=Math.max(0,palettes.findIndex(([,c])=>new T.Color(c).equals(item.petal.material.color)))
    yarn=item.petal.material.userData.grain.value
    $('.jin-grain input').value=Math.round(yarn*180/Math.PI)
    $('.jin-grain output').textContent=$('.jin-grain input').value+'°'
    resetView()
    lit=tuned=false
    sync()
  }
  function resetView(){
    zoom=split=false;tilt=-.10;turn=elevation=0
    const btn=$('[data-act=zoom]')
    btn.innerHTML=icon('ZoomIn',19);btn.title='细看丝纹'
    btn.setAttribute('aria-label',btn.title)
    $('[data-act=split]').setAttribute('aria-pressed','false')
    draw()
  }
  $('[data-act=side]').onclick=()=>{
    split=false;tilt=tilt<-.5?-.10:-.94;turn=0;dirty=true
    $('[data-act=split]').setAttribute('aria-pressed','false')
    api.learn?.('relief')
  }
  $('[data-act=light]').onclick=()=>{angle+=Math.PI*.4;if(tuned)lit=true;sync();api.learn?.('shine')}
  $('[data-act=split]').onclick=e=>{
    split=!split;turn=0;tilt=split?-.97:-.10
    if(expert&&layer===3&&split){tuned=true;sync()}
    api.learn?.('layers')
    e.currentTarget.setAttribute('aria-pressed',split)
    dirty=true
  }
  $('[data-act=zoom]').onclick=e=>{
    zoom=!zoom
    e.currentTarget.innerHTML=icon(zoom?'ZoomOut':'ZoomIn',19)
    e.currentTarget.title=zoom?'恢复全景':'细看丝纹'
    e.currentTarget.setAttribute('aria-label',e.currentTarget.title)
    dirty=true
  }
  $('[data-act=save]').onclick=()=>{
    if(layer<3||!lit||!tuned)return
    if(zoom||split)resetView()
    for(const item of stack){
      item.petal.position.z=0
      item.petal.scale.setScalar(1)
      item.born=0
    }
    draw()
    const artwork=document.createElement('canvas')
    const n=Math.min(canvas.width,canvas.height)
    artwork.width=artwork.height=n
    const ctx=artwork.getContext('2d')
    ctx.fillStyle='#f2e5c8'
    ctx.fillRect(0,0,n,n)
    ctx.drawImage(canvas,(canvas.width-n)/2,(canvas.height-n)/2,n,n,0,0,n,n)
    api.win('九片绸瓣，三层起伏。你在长治完成了一幅牡丹堆锦。',artwork)
  }
  const ro=new ResizeObserver(()=>{
    const w=view.clientWidth,h=view.clientHeight
    if(!w||!h)return
    const s=7.85/Math.min(w,h)
    renderer.setSize(w,h)
    Object.assign(camera,{left:-w*s/2,right:w*s/2,top:h*s/2,bottom:-h*s/2})
    camera.updateProjectionMatrix()
    draw()
  })
  ro.observe(view)
  sync()
  let frame
  function animate(ms){
    frame=requestAnimationFrame(animate)
    const goal=split ? .95 : 0
    if(Math.abs(goal-elevation)>.001){elevation+=(goal-elevation)*.145;dirty=true}
    for(const i of stack){
      if(!i.born)continue
      const t=T.MathUtils.clamp((ms-i.born)/420,0,1)
      i.petal.position.z=(1-t)**3*.7
      i.petal.scale.setScalar(.9+.1*t)
      if(t>=1)i.born=0
      dirty=true
    }
    if(dirty)draw()
  }
  frame=requestAnimationFrame(animate)
  return ()=>{
    cancelAnimationFrame(frame);ro.disconnect()
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
    stamens.dispose()
    lamp.shadow.dispose()
    renderer.dispose()
  }
}
