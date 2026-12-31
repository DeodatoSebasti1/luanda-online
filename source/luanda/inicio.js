import {ciudad,crearRegion} from './region.js'
import {T,scene,camera,renderer,mats,setup,texturasListas,iniciarReflejos,draw,lighting,adjust,resize,fijarResolucion,suavizado} from '/render.js'
import {R,PERFILES,perfilActivo,dprForzado,ritmo} from '/nivelGrafico.js'
import {sectores} from '/ciudad.js'
import {usarTerreno,altura} from '/relieve.js'
import {prepararAutos} from '/autosReales.js'
import {createCars,mostrarAutos,ubicarAuto,cars} from '/cars.js'
import {actor as p,step,enter,closest,blocked} from '/control.js'
import {calleCercana} from '/espacio.js'
import {protagonista} from '/protagonista.js'

const el=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
if(params.get('tactil')==='1'||matchMedia?.('(pointer:coarse)').matches)document.body.classList.add('tactil')
const json=async nombre=>(await fetch('/luanda/'+nombre+'.json')).json()
const region=crearRegion(...await Promise.all(['cotas','costa','puntos'].map(json)))
usarTerreno(region.altura)

const perdidas={total:0,recuperaciones:0}
let perdido=false
el('game').addEventListener('webglcontextlost',e=>{
 e.preventDefault()
 perdido=true
 perdidas.total++
 try{sessionStorage.setItem('luanda.webglSeguro','1')}catch{}
 el('track').hidden=false
 el('status').textContent='Gráficos interrompidos. A aguardar a recuperação do navegador…'
})
el('game').addEventListener('webglcontextrestored',()=>{
 perdido=false
 perdidas.recuperaciones++
 renderer.shadowMap.needsUpdate=true
 suavizado.invalidar()
 resize()
 el('track').hidden=true
})
addEventListener('pagehide',()=>{try{renderer.dispose()}catch{}})

el('perfil').value=perfilActivo().elegido
el('perfil').onchange=e=>{
 try{renderer.dispose()}catch{}
 const url=new URL(location.href)
 url.searchParams.set('perfil',e.target.value)
 location.assign(url)
}

await Promise.all([setup(),prepararAutos()])
await texturasListas
Object.assign(p,ciudad.inicio)
mats.camara=camera;mats.renderizador=renderer
iniciarReflejos()
createCars(ciudad.flota.filter(q=>ciudad.catalogo.includes(q.modelo)))
const figura=protagonista(T,scene,{sinEquipo:true})
const mapa=sectores(null,null,null,null,region)
await Promise.all([mapa.centrar(p.x,p.z),figura.listo])

// Aplicar efectivamente la resolución y vista del perfil activo (corrige Alto 1.5x / Ultra 2x).
const efectivo=PERFILES[perfilActivo().efectivo]
if(efectivo){
 suavizado.parte(efectivo.vista)
 fijarResolucion(!efectivo.dinamica||dprForzado!==null)
}
const plan=ritmo(paso=>suavizado.parte(paso.vista))
resize()
addEventListener('resize',resize)

// Cenário experimental de carga (opt-in apenas via ?carga=v10|v25|v50|p10|p25|p50|mix; inactivo no jogo normal).
let carga=null
const modoCarga=params.get('carga')
if(modoCarga){
 const mod=await import('./carga.js')
 carga=await mod.crearCarga(modoCarga,{T,scene,altura,cars,createCars,ubicarAuto,protagonista,ciudad})
}

const teclas=new Set()
const tactil={f:0,s:0,acelerar:0,travar:0,correr:0}
let aerea=false,camaraModo=0,hora=16,anterior=0,cuadros=0,ultimo=0
function vista(){
 aerea=!aerea
 el('vista').textContent=aerea?'Voltar à rua':'Vista aérea'
 suavizado.invalidar()
}
function alternarCamara(){
 if(aerea){vista();return}
 camaraModo=(camaraModo+1)%2
 el('camara').textContent=camaraModo?'3.ª pessoa':'1.ª pessoa'
 suavizado.invalidar()
}
el('vista').onclick=vista
el('camara').onclick=alternarCamara
el('hora').onclick=()=>{
 hora=(hora+4)%24
 lighting(hora);el('hora').textContent=hora+'h'
}

// Controlos táteis (smartphones / ?tactil=1)
const pad=el('pad'),pomo=el('pomo')
let dedoPad=null
function moverPad(e){
 const rect=pad.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2,rad=rect.width/2-14
 const dx=e.clientX-cx,dy=e.clientY-cy,dist=Math.hypot(dx,dy),lim=Math.min(dist,rad),ang=Math.atan2(dy,dx)
 const nx=dist>4?(Math.cos(ang)*lim)/rad:0,ny=dist>4?(Math.sin(ang)*lim)/rad:0
 pomo.style.transform=`translate(${nx*rad}px,${ny*rad}px)`
 tactil.s=Math.abs(nx)>.12?nx:0
 tactil.f=Math.abs(ny)>.12?-ny:0
}
pad?.addEventListener('pointerdown',e=>{e.preventDefault();dedoPad=e.pointerId;pad.setPointerCapture(e.pointerId);moverPad(e)})
pad?.addEventListener('pointermove',e=>{if(e.pointerId===dedoPad)moverPad(e)})
const soltarPad=e=>{if(e.pointerId!==dedoPad)return;dedoPad=null;tactil.f=tactil.s=0;pomo.style.transform=''}
pad?.addEventListener('pointerup',soltarPad)
pad?.addEventListener('pointercancel',soltarPad)
function ligarBotao(id,campo){
 const b=el(id)
 const por=(v,e)=>{e?.preventDefault();tactil[campo]=v;b.classList.toggle('ativo',!!v)}
 b?.addEventListener('pointerdown',e=>por(1,e))
 b?.addEventListener('pointerup',e=>por(0,e))
 b?.addEventListener('pointercancel',e=>por(0,e))
 b?.addEventListener('pointerleave',e=>por(0,e))
}
ligarBotao('btnAcelerar','acelerar')
ligarBotao('btnTravar','travar')
ligarBotao('btnCorrer','correr')
el('btnEntrar')?.addEventListener('click',()=>enter())
el('btnCam')?.addEventListener('click',alternarCamara)

addEventListener('keydown',e=>{
 if(e.target.tagName==='SELECT')return
 if(e.code==='Space')e.preventDefault()
 teclas.add(e.code)
 if(e.repeat)return
 if(e.code==='KeyV')vista()
 if(e.code==='KeyC')alternarCamara()
 if(e.code==='KeyE')enter()
})
addEventListener('keyup',e=>teclas.delete(e.code))
addEventListener('blur',()=>{teclas.clear();tactil.f=tactil.s=tactil.acelerar=tactil.travar=tactil.correr=0})
el('game').onpointermove=e=>{if(e.buttons&&!p.seat)p.a+=e.movementX*.005}
for(const control of document.querySelectorAll('button'))control.addEventListener('click',()=>control.blur())
const tecla=k=>Number(teclas.has(k))
const diagnostico=()=>({x:p.x,z:p.z,y:altura(p.x,p.z),auto:!!p.seat,modelo:cars[0]?.real,
 celdas:[...mapa.activos.keys()],perfil:perfilActivo(),cuadros,perdidas:perdidas.total,
 recuperaciones:perdidas.recuperaciones,perdido,
 triangulos:renderer.info.render.triangles,drawCalls:renderer.info.render.calls,
 geometrias:renderer.info.memory.geometries,texturas:renderer.info.memory.textures,
 programas:renderer.info.programs?.length??0,dpr:renderer.getPixelRatio(),
 hora,camara:aerea?'aerea':camaraModo?'primeira':'terceira',carga:carga?.resumen()??null,
 bna:blocked(-1721.52,1221.2,.3,null,false),mar:blocked(-1650,1000,.3,null,false),
 paseo:blocked(-1650,1136,.3,null,false)})
renderer.info.autoReset=false
let visible=false
function cuadro(now){
 requestAnimationFrame(cuadro)
 if(perdido)return
 const ms=anterior?now-anterior:16,dt=Math.min(.09,ms/1000)
 anterior=now
 const fRaw=(tecla('KeyW')-tecla('KeyS'))+(tactil.acelerar?1:tactil.f)-(p.seat&&tactil.travar&&Math.abs(p.v)<1?.6:0)
 const f=Math.max(-1,Math.min(1,fRaw))
 const s=Math.max(-1,Math.min(1,(tecla('KeyD')-tecla('KeyA'))+tactil.s))
 const travar=tecla('Space')||(p.seat?tactil.travar:0)
 const correr=tecla('ShiftLeft')||tecla('ShiftRight')||tactil.correr
 if(!p.seat)p.a+=s*dt*1.95
 const pasos=Math.ceil(dt/.016)
 for(let i=0;i<pasos;i++)step(dt/pasos,f,p.seat?s:0,travar,correr)
 const y=altura(p.x,p.z),u=Math.sin(p.a),v=-Math.cos(p.a)
 mapa.actualizar(p.x,p.z,false,p.seat?4.8:3.5,p,undefined,dt)
 carga?.actualizar(dt)
 figura.actualizar(dt,{x:p.x,y:y+(calleCercana(p.x,p.z)[0]<0?.16:.285),z:p.z,a:p.a,velocidad:p.velocidad,visible:!p.seat&&!camaraModo})
 const r=p.seat?7:4
 if(aerea){
  camera.position.set(ciudad.x,208,1228)
  camera.lookAt(ciudad.x,0,1140)
 }else if(camaraModo){
  camera.position.set(p.x+u*(p.seat?.45:.15),y+(p.seat?1.35:1.68),p.z+v*(p.seat?.45:.15))
  camera.lookAt(p.x+u*18,y+(p.seat?1.2:1.55),p.z+v*18)
 }else{
  camera.position.set(p.x-u*r,y+(p.seat?3.7:2.7),p.z-v*r)
  camera.lookAt(p.x+u*5,y+1.25,p.z+v*5)
 }
 mostrarAutos(p,dt)
 if(now-ultimo>120){
  const via=calleCercana(p.x,p.z)[1]||'Marginal'
  el('via').textContent=aerea?'Baía de Luanda':via
  const perto=!!closest()
  el('estado').textContent=p.seat?Math.round(Math.abs(p.v)*3.6)+' km/h · E Sair':perto?'E · Entrar no carro':'A pé'
  const btnE=el('btnEntrar')
  if(btnE){btnE.hidden=!(p.seat||perto);btnE.textContent=p.seat?'Sair':'Entrar'}
  ultimo=now
 }
 if(visible){adjust(ms);plan.cuadro(ms)}
 renderer.info.reset()
 draw()
 cuadros++
 if(!visible){el('track').hidden=true;window.ensayo=diagnostico;visible=true}
}
requestAnimationFrame(cuadro)
