// Cenário experimental opt-in de carga (?carga=v10|v25|v50|p10|p25|p50|mix).
// Nunca é carregado na execução normal do jogo; simula apenas objectos locais (não representa multiplayer real).
const MODELOS_AUTOS=['picanto3','prado150','hilux8','duster1','tucson','corollacross','logan2','sprinter']
const CORES=[0x287694,0xd4d8dc,0x222830,0x8c2323,0x344a5e,0xc8a44d,0x2f5a46,0x585c62]
const PERSONAS=['hombre20','mujer07','oficina06','mujer05','obrero01','hombre12','mujer14','oficinaf04']

const ESCENARIOS={
 v10:{vehiculos:10,personajes:0},
 v25:{vehiculos:25,personajes:0},
 v50:{vehiculos:50,personajes:0},
 p10:{vehiculos:0,personajes:10},
 p25:{vehiculos:0,personajes:25},
 p50:{vehiculos:0,personajes:50},
 mix:{vehiculos:20,personajes:20}
}

export async function crearCarga(modo,{T,scene,altura,cars,createCars,ubicarAuto,protagonista}){
 const cfg=ESCENARIOS[modo]
 if(!cfg)return null
 const flota=[],moviles=[],actores=[]
 const baseVehiculos=cars.length
 const estaticosN=Math.floor(cfg.vehiculos/2),movilesN=cfg.vehiculos-estaticosN

 // Veículos adicionais ao longo de corredores terrestres da Marginal (metade estacionados, metade em movimento).
 for(let i=0;i<cfg.vehiculos;i++){
  const movil=i>=estaticosN
  const faixa=i%3
  const x=-1830+(i*11.5)%360
  const z=1118+faixa*10+(movil?3:0)
  const a=faixa%2===0?Math.PI/2:-Math.PI/2
  flota.push({
   modelo:MODELOS_AUTOS[i%MODELOS_AUTOS.length],
   x,z,a,color:CORES[i%CORES.length],
   placa:'LD '+String(100+i)
  })
 }
 if(flota.length){
  createCars(flota)
  for(let i=estaticosN;i<flota.length;i++){
   const q=cars[baseVehiculos+i]
   if(!q)continue
   const dir=i%2===0?1:-1
   moviles.push({q,x0:q.x,z:q.z,dir,vel:6+(i%5)*1.8,minX:-1880,maxX:-1440})
  }
 }

 // Personagens Rocketbox animadas nos passeios da Marginal.
 const promessas=[]
 for(let i=0;i<cfg.personajes;i++){
  const fila=i%4
  const x=-1740+(i*7.5)%220
  const z=1134+fila*14
  const dir=i%2===0?1:-1
  const fig=protagonista(T,scene,{persona:PERSONAS[i%PERSONAS.length],sinEquipo:true})
  promessas.push(fig.listo)
  actores.push({fig,x,z,dir,vel:1.35+(i%4)*.25,minX:-1760,maxX:-1500})
 }
 if(promessas.length)await Promise.all(promessas)

 return {
  actualizar(dt){
   for(const m of moviles){
    let nx=m.q.x+m.dir*m.vel*dt
    if(nx>m.maxX){nx=m.maxX;m.dir=-1}
    else if(nx<m.minX){nx=m.minX;m.dir=1}
    ubicarAuto(m.q,nx,m.z,m.dir>0?Math.PI/2:-Math.PI/2)
   }
   for(const a of actores){
    a.x+=a.dir*a.vel*dt
    if(a.x>a.maxX){a.x=a.maxX;a.dir=-1}
    else if(a.x<a.minX){a.x=a.minX;a.dir=1}
    const y=altura(a.x,a.z)+.285
    a.fig.actualizar(dt,{x:a.x,y,z:a.z,a:a.dir>0?Math.PI/2:-Math.PI/2,velocidad:a.vel,visible:true})
   }
  },
  resumen:()=>({
   modo,simuladoLocal:true,
   vehiculosEstaticos:estaticosN,
   vehiculosMoviles:moviles.length,
   personajesAnimados:actores.length
  })
 }
}
