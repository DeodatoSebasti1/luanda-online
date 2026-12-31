// Hasta dónde llega cada cosa que cuesta dibujar, en un solo sitio. Todos leen R en vivo.
// Son los valores que se escogieron jugando (M1 Max, 23-dic-2026). ?sliders=1 abre el panel de prueba.
import {mobile as movil} from './telefono.js'
const q=new URLSearchParams(globalThis.location?.search)
export const conSliders=q.has('sliders')
// Android flojo: las tarjetas que se quedan sin gráficos o casi nunca logran entrar (partidas de dic-2026): Adreno 610 y sus hermanas
// menores, PowerVR Rogue y SGX, las demás PowerVR con 4 GB, y las Mali-T y la G31. Llevan menos de todo lo que ocupa memoria de GPU.
export const flojo=(tarjeta,memoria=8)=>/Adreno\D*(?:[34]\d\d|5[01]\d|61[0-2])\b|PowerVR (?:Rogue|SGX)|Mali-(?:T\d|G31\b)/i.test(tarjeta)||/PowerVR/i.test(tarjeta)&&memoria<=4
// index.html ya abrió los gráficos del lienzo: aquí sólo se lee el nombre de la tarjeta.
function tarjeta(){
 try{
  const gl=globalThis.document?.querySelector('#game')?.getContext('webgl2'),d=gl?.getExtension('WEBGL_debug_renderer_info')
  return gl?String(gl.getParameter(d?d.UNMASKED_RENDERER_WEBGL:gl.RENDERER)):''
 }catch{return ''}
}
// ?ligero=1 lo prueba en cualquier equipo y ?ligero=0 lo quita.
export const ligero=q.has('ligero')?q.get('ligero')!=='0':/Android/.test(globalThis.navigator?.userAgent||'')&&flojo(tarjeta(),globalThis.navigator?.deviceMemory)
// ?dpr=1|1.25|1.5|2 permite fijar el tope de DPR para pruebas controladas.
const dprParam=Number(q.get('dpr'))
export const dprForzado=Number.isFinite(dprParam)&&dprParam>=.5&&dprParam<=3?dprParam:null
// Cuatro perfiles gráficos diferenciados para Luanda Online (resolución, sombras, reflejos, rayos y distancias).
export const PERFILES={
 economico:{dpr:1,vista:.85,espejos:0,espejoMax:128,espejoHDR:0,exacto:0,tamano:200,nitidez:50,hasta:0,cuboMs:1000,cuboDist:6,cuboTam:96,rayos:0,sombras:1,sombraSol:1024,sombraAutos:16,sombrasLejanas:0,cargar:420,medio:220,fino:105,autos:36,autosVidrio:0,parqueados:85,copas:170,menudo:120,suelo:340,cacheCeldas:18,cerros:0,ciudad:0,puentes:0,semaforos:0,arboles:0,bruma:1,turnos:1,dinamica:true},
 equilibrado:{dpr:1.25,vista:.92,espejos:2,espejoMax:256,espejoHDR:0,exacto:110,tamano:80,nitidez:60,hasta:120,cuboMs:350,cuboDist:3,cuboTam:128,rayos:0,sombras:1,sombraSol:2048,sombraAutos:26,sombrasLejanas:1,cargar:600,medio:360,fino:150,autos:54,autosVidrio:26,parqueados:115,copas:260,menudo:180,suelo:450,cacheCeldas:28,cerros:1,ciudad:1,puentes:1,semaforos:0,arboles:0,bruma:1,turnos:1,dinamica:true},
 alto:{dpr:1.5,vista:1,espejos:6,espejoMax:512,espejoHDR:1,exacto:200,tamano:50,nitidez:85,hasta:240,cuboMs:80,cuboDist:1.5,cuboTam:160,rayos:1,sombras:2,sombraSol:2560,sombraAutos:52,sombrasLejanas:1,cargar:900,medio:600,fino:240,autos:84,autosVidrio:38,parqueados:145,copas:380,menudo:280,suelo:525,cacheCeldas:40,cerros:1,ciudad:1,puentes:1,semaforos:1,arboles:1,bruma:1,turnos:1,dinamica:false},
 ultra:{dpr:2,vista:1,espejos:26,espejoMax:848,espejoHDR:1,exacto:350,tamano:37,nitidez:100,hasta:350,cuboMs:25,cuboDist:.64,cuboTam:192,rayos:2,sombras:2,sombraSol:3584,sombraAutos:119,sombrasLejanas:1,cargar:1500,medio:1500,fino:400,autos:120,autosVidrio:44,parqueados:164,copas:476,menudo:450,suelo:525,cacheCeldas:55,cerros:1,ciudad:1,puentes:1,semaforos:1,arboles:1,bruma:1,turnos:1,dinamica:false}
}
// Detección de capacidad basada en GPU WebGL, núcleos de CPU, memoria y formato del dispositivo (no sólo RAM).
export function detectarPerfil({gpu=tarjeta(),memoria=globalThis.navigator?.deviceMemory??8,nucleos=globalThis.navigator?.hardwareConcurrency??8,esMovil=movil,esLigero=ligero}={}){
 const sw=/swiftshader|llvmpipe|software/i.test(gpu)
 if(sw||esLigero||flojo(gpu,memoria))return 'economico'
 if(esMovil)return memoria<=4||nucleos<=4?'economico':'equilibrado'
 if(/RTX\s*[345]\d{3}|RX\s*[6789]\d{3}|Radeon Pro W|Apple M\d+\s*(Max|Ultra)/i.test(gpu))return 'ultra'
 if(/GeForce|RTX|GTX|Radeon RX|Apple M\d+\s*Pro/i.test(gpu)||nucleos>=10&&memoria>=16)return 'alto'
 if(memoria<=4&&nucleos<=4)return 'economico'
 return 'equilibrado'
}
const CLAVE_PERFIL='luanda.perfil'
export const navegadorReal=typeof globalThis.document?.querySelector==='function'
// El celular y los equipos con poca memoria conservan las distancias de antes: cada cuadra completa ocupa unos 15 MB.
// Fuera del navegador (las pruebas) no hay pantalla que lucir: también las de antes.
const corto=movil||!globalThis.document||(globalThis.navigator?.deviceMemory??8)<8
// Lo único que la regla de abajo mueve: cuántos espejos, hasta dónde son exactos, el vidrio más chico que
// recibe uno (px de una pantalla de 1080) y qué parte de la resolución se dibuja.
const PASOS=movil?[{espejos:ligero?1:3,exacto:250,tamano:43,vista:1}]:[
 ...corto?[]:[{espejos:26,exacto:350,tamano:37,vista:1}],
 {espejos:16,exacto:250,tamano:43,vista:1},
 {espejos:16,exacto:250,tamano:43,vista:.86},
 {espejos:10,exacto:160,tamano:60,vista:.86},
 {espejos:6,exacto:110,tamano:80,vista:.75}]
// El paso en que se queda cada calidad del menú. Automática no está: la mueve la regla. El celular tiene un solo paso.
export const FIJAS=movil?{}:{fluida:PASOS.length-1,equilibrada:PASOS.findIndex(p=>p.vista<1),alta:0}
// Lo que muestra el menú: lo elegido o, para quien venía del botón de resolución, lo que más se le parece.
export const calidadGuardada=(elegida,resolucion)=>elegida==='alta'||elegida in FIJAS?elegida:resolucion==='maxima'?'alta':'auto'
export const R={...PASOS[0],
 // Cuánto alcanza a verse en un espejo a pie y volando (0: lo que pida cada fachada).
 // turnos: los espejos que no están al lado se repintan cada 2 a 4 cuadros (reflejos.js).
 hasta:350,vuelo:1000,nitidez:100,turnos:1,marcar:0,
 // Lo que entra al reflejo sin copiarse (gemelas.js) y la bruma de lo lejano.
 cerros:1,ciudad:1,puentes:1,semaforos:1,arboles:1,bruma:1,
 // Cuadras a pie y en carro: cargadas, con los edificios de verdad y con todo el detalle.
 // El Android flojo arma el detalle fino sólo a 25 m. Sin él desaparecían las escaleras y el pasto; con él siguen siendo unos 290 MB
 // de GPU y no 620, medido simulando un Adreno 610 frente al Andino.
 cargar:movil?406:corto?530:1500,medio:corto?214:1500,fino:ligero?25:movil?88:corto?120:400,armado:1,
 // Carros: modelo completo (42: la regla de siempre) y presencia en los vidrios. Sombra de sol de carros, buses y gente.
 autos:corto?42:120,autosVidrio:corto?42:44,sombraAutos:corto?23:119,
 // Parqueados en la calle, y árboles con volumen antes de pasar a lámina.
 parqueados:164,copas:movil?366:476}
export const radioCopas={value:R.copas}
// Con el almacenamiento bloqueado, sólo nombrarlo ya es un error.
const almacen=()=>{try{return globalThis.localStorage}catch{}}
let perfilElegido='auto',perfilResuelto='ultra'
export function perfilInicial(guardar=almacen()){
 const param=q.get('perfil')
 if(param&&param in PERFILES)return param
 if(param==='auto')return 'auto'
 const g=guardar?.getItem?.(CLAVE_PERFIL)
 return g&&g in PERFILES?g:'auto'
}
export function aplicarPerfil(nombre,guardar=almacen()){
 const elegido=nombre in PERFILES?nombre:'auto'
 perfilElegido=elegido
 const efectivo=elegido==='auto'?detectarPerfil():elegido
 perfilResuelto=efectivo
 Object.assign(R,PERFILES[efectivo])
 if(dprForzado!==null)R.dpr=dprForzado
 radioCopas.value=R.copas
 if(guardar&&!q.has('perfil'))try{
  if(elegido==='auto')guardar.removeItem(CLAVE_PERFIL)
  else guardar.setItem(CLAVE_PERFIL,elegido)
 }catch{}
 return efectivo
}
export const perfilActivo=()=>({elegido:perfilElegido,efectivo:perfilResuelto})
if(navegadorReal&&!conSliders){
 const p=perfilInicial()
 aplicarPerfil(p,null)
}
// ?alcances=cargar:800,fino:200 prueba otros valores sin panel (source/medir_tirones.mjs --consulta).
for(const par of (q.get('alcances')||'').split(',')){const [k,v]=par.split(':');if(k in R&&Number.isFinite(+v))R[k]=+v}
radioCopas.value=R.copas
// Dónde empieza y termina de apagarse la sombra de los móviles, al cuadrado: lo leen los sombreadores.
export const alcanceSombra={value:[361,529]}
// Los espejos se compilan y reservan al cargar.
export const topeEspejos=conSliders?48:Math.max(6,PASOS[0].espejos)
// Por debajo de 25 cuadros por segundo sostenidos se baja un paso; por encima de 45 un buen rato, se vuelve a subir.
export const LENTO=40,HOLGADO=22
const VENTANA=3000,CLAVE='bogota.paso'
export function ritmo(aplicar,guardar=almacen()){
 let paso=0,libre=0,fijo=false,bajadas=0,cuadros=0,tiempo=0,malas=0,buenas=0,pedir=5,subio=false
 const limpiar=()=>{cuadros=tiempo=0}
 function poner(n){
  paso=n;malas=buenas=0;limpiar()
  Object.assign(R,PASOS[n]);aplicar?.(PASOS[n])
  if(fijo)return
  libre=n
  try{guardar?.setItem(CLAVE,n)}catch{}
 }
 let previo=0;try{previo=Math.min(PASOS.length-1,Math.max(0,Number(guardar?.getItem(CLAVE))|0))}catch{}
 if(previo&&!conSliders)poner(previo)
 return {get paso(){return paso},get bajadas(){return bajadas},
  // Calidad escogida en el menú: el paso no se mueve. Sin número vuelve a mandar la regla, desde donde iba.
  fijar(n){
   if(conSliders||n==null&&!fijo)return
   fijo=n!=null;poner(fijo?n:libre)
  },
  // ms entre dos cuadros de juego; 0 o una pausa larga (carga, viaje, pestaña oculta) descarta la ventana.
  cuadro(ms){
   if(conSliders||fijo||PASOS.length<2)return
   if(!(ms>0&&ms<400)){limpiar();malas=0;return}
   cuadros++;tiempo+=ms
   if(tiempo<VENTANA)return
   const media=tiempo/cuadros;limpiar()
   malas=media>LENTO?malas+1:0;buenas=media<HOLGADO?buenas+1:0
   if(malas>=2&&paso<PASOS.length-1){
    // Si lo que subió no aguantó, esperar el doble antes de volver a intentarlo.
    if(subio)pedir=Math.min(40,pedir*2)
    subio=false;bajadas++;poner(paso+1)
   }else if(buenas>=pedir&&paso){subio=true;poner(paso-1)}
  }}
}
