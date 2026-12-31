import {ciudad,crearRegion} from './region.js'
import {T,scene,camera,renderer,mats,setup,texturasListas,iniciarReflejos,draw,lighting,adjust,resize,suavizado} from '/render.js'
import {R,perfilActivo,ritmo} from '/nivelGrafico.js'
import {sectores} from '/ciudad.js'
import {usarTerreno,altura} from '/relieve.js'
import {prepararAutos} from '/autosReales.js'
import {createCars,mostrarAutos,cars} from '/cars.js'
import {actor as p,step,enter,closest,blocked} from '/control.js'
import {calleCercana} from '/espacio.js'
import {protagonista} from '/protagonista.js'

const el=id=>document.getElementById(id)
const json=async nombre=>(await fetch('/luanda/'+nombre+'.json')).json()
const region=crearRegion(...await Promise.all(['cotas','costa','puntos'].map(json)))
usarTerreno(region.altura)
const perdidas={total:0}
el('game').addEventListener('webglcontextlost',e=>{
 e.preventDefault();perdidas.total++;el('track').hidden=false
 el('status').textContent='Gráficos interrompidos. A aguardar a recuperação do navegador…'
})
el('game').addEventListener('webglcontextrestored',()=>location.reload())
el('perfil').value=perfilActivo().elegido
el('perfil').onchange=e=>{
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
const plan=ritmo(paso=>suavizado.parte(paso.vista))
resize()
addEventListener('resize',resize)
const teclas=new Set()
let aerea=false,hora=16,anterior=0,cuadros=0,ultimo=0
function vista(){
 aerea=!aerea
 el('vista').textContent=aerea?'Voltar à rua':'Vista aérea'
 suavizado.invalidar()
}
el('vista').onclick=vista
el('hora').onclick=()=>{
 hora=(hora+4)%24
 lighting(hora);el('hora').textContent=hora+'h'
}
addEventListener('keydown',e=>{
 if(e.target.tagName==='SELECT')return
 if(e.code==='Space')e.preventDefault()
 teclas.add(e.code)
 if(e.repeat)return
 if(e.code==='KeyV')vista()
 if(e.code==='KeyE')enter()
})
addEventListener('keyup',e=>teclas.delete(e.code))
addEventListener('blur',()=>teclas.clear())
el('game').onpointermove=e=>{if(e.buttons&&!p.seat)p.a+=e.movementX*.005}
for(const control of document.querySelectorAll('button'))control.addEventListener('click',()=>control.blur())
const tecla=k=>Number(teclas.has(k))
const diagnostico=()=>({x:p.x,z:p.z,y:altura(p.x,p.z),auto:!!p.seat,modelo:cars[0]?.real,
 celdas:[...mapa.activos.keys()],perfil:perfilActivo(),cuadros,perdidas:perdidas.total,
 triangulos:renderer.info.render.triangles,dpr:renderer.getPixelRatio(),
 bna:blocked(-1721.52,1221.2,.3,null,false),mar:blocked(-1650,1000,.3,null,false),
 paseo:blocked(-1650,1136,.3,null,false)})
renderer.info.autoReset=false
let visible=false
function cuadro(now){
 const ms=anterior?now-anterior:16,dt=Math.min(.09,ms/1000)
 anterior=now
 const f=tecla('KeyW')-tecla('KeyS'),s=tecla('KeyD')-tecla('KeyA')
 if(!p.seat)p.a+=s*dt*1.95
 const pasos=Math.ceil(dt/.016)
 for(let i=0;i<pasos;i++)step(dt/pasos,f,p.seat?s:0,tecla('Space'),tecla('ShiftLeft'))
 const y=altura(p.x,p.z),u=Math.sin(p.a),v=-Math.cos(p.a)
 mapa.actualizar(p.x,p.z,false,p.seat?4.8:3.5,p,undefined,dt)
 figura.actualizar(dt,{x:p.x,y:y+(calleCercana(p.x,p.z)[0]<0?.16:.285),z:p.z,a:p.a,velocidad:p.velocidad,visible:!p.seat})
 const r=p.seat?7:4
 if(aerea){
  camera.position.set(ciudad.x,208,1228)
  camera.lookAt(ciudad.x,0,1140)
 }else{
  camera.position.set(p.x-u*r,y+(p.seat?3.7:2.7),p.z-v*r)
  camera.lookAt(p.x+u*5,y+1.25,p.z+v*5)
 }
 mostrarAutos(p,dt)
 if(now-ultimo>120){
  el('via').textContent=aerea?'Baía de Luanda':calleCercana(p.x,p.z)[1]||'Marginal'
  el('estado').textContent=p.seat?Math.round(Math.abs(p.v)*3.6)+' km/h · E Sair':closest()?'E · Entrar no carro':'A pé'
  ultimo=now
 }
 if(visible){adjust(ms);plan.cuadro(ms)}
 renderer.info.reset()
 draw()
 cuadros++
 if(!visible){el('track').hidden=true;window.ensayo=diagnostico;visible=true}
 requestAnimationFrame(cuadro)
}
requestAnimationFrame(cuadro)
