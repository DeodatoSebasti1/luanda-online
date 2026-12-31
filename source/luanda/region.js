// Proyección local en metros, +X este, −Z norte. Índices OSM separados del catastro.
export const ciudad={
 nombre:'Luanda',lon:13.2345,lat:-8.8115,x:-1664,z:1293,ancho:1024,
 limites:[-8,-5,4,7],inicio:{x:-1650,z:1136,a:1.27},
 lugares:{37013316:'Banco Nacional de Angola'},
 catalogo:['picanto3','prado150','hilux8'],
 flota:[{modelo:'picanto3',x:-1652,z:1131.8,a:1.278,color:0x287694,placa:'LU 001'}]
}
// El proveedor puede añadir geometría al Batch y conserva el contorno físico.
export const modelos=new Map(),adaptaciones=new Map()
export function crearRegion(cotas,costa,puntos){
 const [a,b,c,d]=ciudad.limites
 const limitar=v=>Math.min(35.99999,Math.max(0,v))
 function orilla(x){
  let i=1
  while(i<costa.length-1&&costa[i][0]<x)i++
  const [u,v]=costa[i-1],[s,t]=costa[i]
  return v+(t-v)*(x-u)/(s-u)
 }
 function altura(x,z){
  const tierra=z-orilla(x)
  if(tierra<=.15)return 0
  const u=limitar((ciudad.lon+(x-ciudad.x)/110015-13)*3600-826)
  const v=limitar((-8-ciudad.lat+(z-ciudad.z)/110600)*3600-2903)
  const i=u|0,j=v|0,f=u-i,g=v-j
  const h=(cotas[j][i]*(1-f)+cotas[j][i+1]*f)*(1-g)+(cotas[j+1][i]*(1-f)+cotas[j+1][i+1]*f)*g
  return Math.min(tierra*.047,Math.max(Math.min(1.4,tierra*.04),h))
 }
 return {
  altura,orilla,colorMar:0x167b95,contiene:(i,j)=>i>=a&&i<=b&&j>=c&&j<=d,
  async leer(id,signal){
   const r=await fetch('/luanda/celdas/'+id+'.bin',{signal})
   if(!r.ok)throw Error('Celda '+id+' '+r.status)
   return r.arrayBuffer()
  },
  abrir(datos,id){
   const [vias,lotes,zonas,arboles,bordes,senales]=datos
   const metros=p=>{p[0]/=10;p[1]/=10}
   for(const v of vias)v[3].forEach(metros)
   for(const v of lotes)v[3].forEach(metros)
   for(const v of zonas)v[1].forEach(metros)
   for(const v of bordes)v.forEach(metros)
   arboles.forEach(metros)
   for(const v of senales){v[1]/=10;v[2]/=10}
   for(const [tipo,x,z] of puntos[id]??[]){
    if(z<=orilla(x)+1)continue
    if(tipo===1)senales.push([1,x,z])
    else arboles.push([x,z,7,3])
   }
   datos.ids=lotes.map(q=>q[0])
   datos.genericos=true
   return datos
  },
  agua:zonas=>zonas.filter(q=>q[0]===3).map(q=>[0,0,q[1]]),
  lotes(batch,datos,nivel){
   const lista=[]
   for(const lote of datos[1]){
    const [id,pisos,perfil,anillo,frentes]=lote
    if(modelos.get(id)?.(batch,lote,nivel))continue
    const ajuste=adaptaciones.get(id)
    lista.push([id,ajuste?.pisos??pisos,ajuste?.perfil??perfil,anillo,frentes])
   }
   return lista
  }
 }
}
