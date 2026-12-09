{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const MC=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const TIP={ingreso:'Ingreso',gasto:'Gasto',inversion:'Inversión',retiro:'Retiro'};
const HINT={ingreso:'Dinero que entra: ventas, cupos vendidos, cobros de pedidos.',gasto:'Lo que cuesta operar: insumos, cuentas madre, planilla, alquiler, publicidad, impuestos.',inversion:'Capital que pones para arrancar o crecer: máquinas, desarrollo, inventario inicial.',retiro:'Lo que sacas del negocio para ti. No es gasto del negocio.'};
const CATS={ingreso:['Textiles','EPP','Merchandising','Cupos de cuentas','Suscripciones','Implementaciones','Ventas','Otros ingresos'],gasto:['Insumos y telas','Costo directo','Cuentas madre','Planilla','Alquiler','Software y servidores','Publicidad','Transporte','Impuestos','Comisiones','Otros gastos'],inversion:['Equipos','Desarrollo','Inventario','Capital inicial'],retiro:['Retiro del dueño','Dividendos']};
const PCATS={cobrar:['Textiles','EPP','Merchandising','Ventas','Implementaciones'],pagar:['Insumos y telas','Costo directo','Alquiler','Planilla','Proveedores','Impuestos']};
const now=new Date();const pad=n=>String(n).padStart(2,'0');
const dstr=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=dstr(now);
const addDays=n=>{const d=new Date(now);d.setDate(d.getDate()+n);return dstr(d)};
const daysTo=f=>{const [y,m,d]=f.split('-').map(Number);return Math.round((new Date(y,m-1,d)-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/864e5)};
const money=(n,dec)=>{const v=Math.abs(n);const s='S/\u00a0'+v.toLocaleString('es-PE',{minimumFractionDigits:dec?2:0,maximumFractionDigits:dec?2:0});return n<-0.004?'−'+s:s};
const short=n=>{const a=Math.abs(n);const s=a>=1000?(a/1000).toFixed(a>=10000?0:1)+'k':String(Math.round(a));return(n<0?'−':'')+s};
const pct=n=>Number.isFinite(n)?Math.round(n*100)+'%':'—';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const mkey=(y,m)=>{const d=new Date(y,m,1);return`${d.getFullYear()}-${pad(d.getMonth()+1)}`};
const num=v=>{const n=Number(v);return Number.isFinite(n)?n:0};
const pl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;

/* ---------- datos de ejemplo (en memoria; nunca se guardan) ---------- */
const DEMO_EMP=[{id:'neura',nombre:'NEURA PERÚ',tipo:'cuentas',rubro:'Cuentas compartidas'},{id:'todo',nombre:'TODO CORPORATIVO',tipo:'general',rubro:'Textil y EPP'},{id:'auto',nombre:'NEXO AUTOMATIC',tipo:'general',rubro:'Software'},{id:'tiendas',nombre:'NEXO TIENDAS',tipo:'general',rubro:'Software'},{id:'alva',nombre:'ALVA AI',tipo:'general',rubro:'Software'}];
const RUBROS=['Cuentas compartidas','Textil y EPP','Merchandising','Software','Servicios','Comercio','Asesoría','Restaurante','Construcción','Otro'];
const tipoDe=r=>/cuentas?\s*compartid|cupos|streaming/i.test(r||'')?'cuentas':'general';
const rubroDe=e=>String(e.rubro||(e.tipo==='cuentas'?'Cuentas compartidas':''));
document.head.insertAdjacentHTML('beforeend','<style>@media(max-width:760px){.el>div input[data-tp]{grid-column:1/-1;grid-row:2}}</style>');
document.body.insertAdjacentHTML('beforeend',`<datalist id="rubros">${RUBROS.map(r=>`<option value="${r}">`).join('')}</datalist>`);
function demoMovs(){
 let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;const out=[];
 const add=(k,e,t,c,m,d,mon)=>{if(k===0)d=Math.min(d,now.getDate());const dt=new Date(now.getFullYear(),now.getMonth()-k,Math.min(d,28));out.push({id:'d'+out.length,empresa:e,tipo:t,categoria:c,monto:Math.round(m*100)/100,moneda:mon||'PEN',fecha:dstr(dt),nota:''})};
 add(6,'todo','inversion','Equipos',18000,4);add(5,'auto','inversion','Desarrollo',12000,8);add(4,'tiendas','inversion','Desarrollo',6000,10);add(3,'alva','inversion','Desarrollo',2000,12,'USD');add(6,'neura','inversion','Capital inicial',3000,2);
 for(let k=6;k>=0;k--){const g=(6-k)/6;
  add(k,'neura','ingreso','Cupos de cuentas',1900+g*1000+r()*150,5);add(k,'neura','gasto','Cuentas madre',1700+g*500,3);add(k,'neura','gasto','Publicidad',250,9);add(k,'neura','retiro','Retiro del dueño',400,28);
  const tx=4200+r()*4800,ep=1400+r()*1600,me=700+r()*1300;
  add(k,'todo','ingreso','Textiles',tx,12);add(k,'todo','ingreso','EPP',ep,18);add(k,'todo','ingreso','Merchandising',me,22);
  add(k,'todo','gasto','Insumos y telas',(tx+ep+me)*(.50+r()*.08+(k<2?.07:0)),8);add(k,'todo','gasto','Planilla',2400,28);add(k,'todo','gasto','Alquiler',1500,1);add(k,'todo','gasto','Transporte',180+r()*120,20);add(k,'todo','retiro','Retiro del dueño',2000,30);
  if(k<=5){add(k,'auto','ingreso','Suscripciones',900+g*3200+r()*300,6);add(k,'auto','gasto','Software y servidores',190,25,'USD');add(k,'auto','gasto','Planilla',1100,28)}
  if(k<=4){add(k,'tiendas','ingreso','Implementaciones',500+g*1900+r()*300,15);add(k,'tiendas','gasto','Software y servidores',150,10);add(k,'tiendas','gasto','Publicidad',420,4)}
  if(k<=3){add(k,'alva','ingreso','Suscripciones',g*700,14);add(k,'alva','gasto','Software y servidores',160,4,'USD');add(k,'alva','gasto','Publicidad',300,3)}
 }
 return out.filter(m=>m.fecha<=today);
}
const DEMO_PEND=()=>[
 {id:'p1',lado:'cobrar',empresa:'todo',concepto:'300 polos piqué bordados',contra:'Constructora Andina',total:9600,moneda:'PEN',vence:addDays(5),categoria:'Textiles',pagos:[{f:addDays(-12),m:4800}]},
 {id:'p2',lado:'cobrar',empresa:'todo',concepto:'80 chalecos EPP con reflectivo',contra:'Minera Sur',total:5200,moneda:'PEN',vence:addDays(-3),categoria:'EPP',pagos:[{f:addDays(-20),m:2600}]},
 {id:'p3',lado:'cobrar',empresa:'auto',concepto:'Implementación de WhatsApp',contra:'Clínica Santa Rosa',total:1800,moneda:'PEN',vence:addDays(9),categoria:'Implementaciones',pagos:[]},
 {id:'p4',lado:'pagar',empresa:'todo',concepto:'400 m de tela piqué',contra:'Textiles Gamarra',total:3800,moneda:'PEN',vence:addDays(3),categoria:'Insumos y telas',pagos:[{f:addDays(-6),m:1000}]},
 {id:'p5',lado:'pagar',empresa:'todo',concepto:'Alquiler del taller',contra:'Arrendador',total:1500,moneda:'PEN',vence:addDays(12),categoria:'Alquiler',pagos:[]}];
const DEMO_PLATS=()=>[
 {id:'c1',empresa:'neura',nombre:'Netflix',cuentas:20,cupos:5,costo:44.9,moneda:'PEN',precio:15,vendidos:88,renueva:8},
 {id:'c2',empresa:'neura',nombre:'Spotify Familiar',cuentas:10,cupos:6,costo:31.9,moneda:'PEN',precio:9,vendidos:52,renueva:15},
 {id:'c3',empresa:'neura',nombre:'Disney+',cuentas:8,cupos:4,costo:37.9,moneda:'PEN',precio:12,vendidos:22,renueva:((now.getDate()+1)%28)+1},
 {id:'c4',empresa:'neura',nombre:'Max',cuentas:6,cupos:5,costo:39.9,moneda:'PEN',precio:10,vendidos:27,renueva:20},
 {id:'c5',empresa:'neura',nombre:'Prime Video',cuentas:5,cupos:4,costo:30,moneda:'PEN',precio:8,vendidos:18,renueva:25},
 {id:'c6',empresa:'neura',nombre:'ChatGPT Plus',cuentas:4,cupos:3,costo:20,moneda:'USD',precio:35,vendidos:11,renueva:11}];
const demo=()=>({empresas:DEMO_EMP,tc:3.75,reserva:10,meta:25,fondo:1,caja:15000,movs:demoMovs(),pend:DEMO_PEND(),plats:DEMO_PLATS(),imp:{}});
let AM=[],AP=[];
function derive(){const m=[],p=[];for(const [k,d] of Object.entries(S.imp||{})){const it=Array.isArray(d?.items)?d.items:[];if(k.startsWith('na-mov-'))for(const x of it)m.push({...clean.movs(x),auto:true});if(k==='na-pend')for(const x of it)p.push({...clean.pend(x),lado:'cobrar',pagos:[],auto:true})}AM=S.movs.concat(m);AP=S.pend.concat(p)}

/* ---------- estado ---------- */
let S=demo();
let mode='demo',saveTo=null;
let per={y:now.getFullYear(),m:now.getMonth()};
let sel='',tipo='ingreso',lado='cobrar',editing=null,cediting=null,lastDel=null,pendingFiles=[],formAdj=[];
const LS='nexo-finance-v2';

const tc=()=>S.tc||3.75;
const pen=(monto,mon)=>mon==='USD'?monto*tc():monto;
const mpen=m=>pen(m.monto,m.moneda);
const inPer=f=>per.m===null?f.startsWith(per.y+'-'):f.startsWith(mkey(per.y,per.m));
const perEnd=()=>per.m===null?`${per.y}-12-31`:`${mkey(per.y,per.m)}-31`;
const perLabel=()=>per.m===null?String(per.y):`${MES[per.m]} ${per.y}`;
const prevPer=()=>per.m===null?{y:per.y-1,m:null}:{y:per.m?per.y:per.y-1,m:per.m?per.m-1:11};
const ref=()=>per.m!==null?[per.y,per.m]:[per.y,per.y===now.getFullYear()?now.getMonth():11];
const ename=id=>(S.empresas.find(e=>e.id===id)||{nombre:'(empresa quitada)'}).nombre;
function sums(test){const o={ingreso:0,gasto:0,inversion:0,retiro:0};for(const m of AM)if(test(m))o[m.tipo]+=mpen(m);o.ut=o.ingreso-o.gasto;return o}
const sumMonth=(e,key)=>sums(m=>(!e||m.empresa===e)&&m.fecha.startsWith(key));
function avgMonths(e,n,off){const [y,mo]=ref();const o={ingreso:0,gasto:0,ut:0};for(let k=off;k<off+n;k++){const s=sumMonth(e,mkey(y,mo-k));o.ingreso+=s.ingreso/n;o.gasto+=s.gasto/n;o.ut+=s.ut/n}return o}
const saldo=p=>Math.round((p.total-(p.pagos||[]).reduce((a,x)=>a+x.m,0))*100)/100;
const platM=p=>{const cap=p.cuentas*p.cupos;const ing=p.vendidos*p.precio;const cost=p.cuentas*pen(p.costo,p.moneda);return{cap,ing,cost,ut:ing-cost,ocu:cap?p.vendidos/cap:0,libres:Math.max(0,cap-p.vendidos),eq:p.precio>0?Math.ceil(cost/p.precio):Infinity,cxc:p.cupos?pen(p.costo,p.moneda)/p.cupos:0}};

/* ---------- caja y retiro ---------- */
function cash(){
 const all=sums(m=>m.fecha<=today);const caja=(S.caja||0)+all.inversion+all.ingreso-all.gasto-all.retiro;
 const imp=sumMonth('',today.slice(0,7)).ingreso*(S.reserva||0)/100;
 let g3=0;for(let k=1;k<=3;k++)g3+=sumMonth('',mkey(now.getFullYear(),now.getMonth()-k)).gasto/3;
 const fondo=g3*(S.fondo??1);
 const pag=AP.filter(p=>p.lado==='pagar'&&saldo(p)>0&&daysTo(p.vence)<=30).reduce((a,p)=>a+pen(saldo(p),p.moneda),0);
 return{caja,imp,fondo,pag,ret:Math.max(0,caja-imp-fondo-pag)};
}

/* ---------- motor de alertas y mejoras ---------- */
function alerts(){
 let target='#movimientos';const A=[];const add=(lv,e,t,d,ac)=>A.push({lv,e,t,d,ac,target});
 const [y,mo]=ref();const key=mkey(y,mo),prev=mkey(y,mo-1);const mlab=MES[((mo%12)+12)%12];
 const isCur=key===today.slice(0,7);
 const meta=(S.meta||25)/100;const cons=sumMonth('',key);const pos=[];
 for(const e of S.empresas){
  if(!AM.some(m=>m.empresa===e.id))continue;
  const c=sumMonth(e.id,key),p=sumMonth(e.id,prev),a3=avgMonths(e.id,3,1);
  const gastos={};for(const m of AM)if(m.empresa===e.id&&m.tipo==='gasto'&&m.fecha.startsWith(key))gastos[m.categoria]=(gastos[m.categoria]||0)+mpen(m);
  const top=Object.entries(gastos).sort((a,b)=>b[1]-a[1])[0];
  if(c.ut<0)add('alta',e.id,`${e.nombre} perdió ${money(-c.ut)} en ${mlab}`,p.ut<0?'Es el segundo mes seguido en pérdida.':'El mes anterior sí tuvo utilidad.',top?`Revisa "${top[0]}", su gasto más grande (${money(top[1])}). Le faltan ${money(-c.ut)} para no perder: recorta ese gasto o sube precios.`:'Revisa si faltan ingresos por registrar.');
  else if(c.ingreso>0&&c.ut/c.ingreso<meta)add('media',e.id,`${e.nombre}: margen de ${pct(c.ut/c.ingreso)}, bajo tu meta de ${pct(meta)}`,top?`Su gasto más grande es "${top[0]}": ${money(top[1])}, el ${pct(top[1]/c.ingreso)} de lo que vende.`:'',`Para llegar a la meta debería ganar ${money(c.ingreso*meta-c.ut)} más en el mes: sube precios o baja "${top?top[0]:'costos'}".`);
  if(c.ut>0)pos.push({e,ut:c.ut,mg:c.ingreso?c.ut/c.ingreso:0});
  if(a3.ingreso>0&&a3.gasto>0&&(!isCur||now.getDate()>=20)){const gi=c.ingreso/a3.ingreso-1,gg=c.gasto/a3.gasto-1;
   if(gg-gi>.15&&gg>.1)add('media',e.id,`${e.nombre}: los gastos suben más rápido que las ventas`,`Gastos ${gg>=0?'+':''}${pct(gg)} y ventas ${gi>=0?'+':''}${pct(gi)} frente al promedio de los 3 meses anteriores.`,'Revisa compras y precios de proveedores antes de que se coman el margen.');
   else if(gi<-.2)add('media',e.id,`${e.nombre}: las ventas cayeron ${pct(-gi)}`,`Vendió ${money(c.ingreso)} contra un promedio de ${money(a3.ingreso)}.`,'Activa seguimiento a clientes inactivos o una campaña desde NEXO AUTOMATIC.')}
  const acc=sums(m=>m.empresa===e.id&&m.fecha<=today);
  if(acc.inversion>0){const a3u=avgMonths(e.id,3,0).ut;
   if(acc.ut>=acc.inversion)add('oport',e.id,`${e.nombre} ya recuperó su inversión`,`Lleva ${money(acc.ut)} ganados sobre ${money(acc.inversion)} invertidos.`,'Desde aquí todo lo que deja es retorno: buen candidato para reinvertir.');
   else if(a3u<=0)add('alta',e.id,`${e.nombre} no está recuperando lo invertido`,`Invertiste ${money(acc.inversion)} y en los últimos 3 meses no deja utilidad.`,'Ponle un plazo y una meta mínima de ventas; si no se cumple, no inviertas más ahí.')}
  const last=AM.filter(m=>m.empresa===e.id).reduce((a,m)=>m.fecha>a?m.fecha:a,'');
  if(last&&daysTo(last)<-15)add('info',e.id,`${e.nombre} no tiene movimientos hace ${pl(-daysTo(last),'día')}`,'Las alertas solo son tan buenas como los datos registrados.','Registra sus ventas y gastos recientes.');
 }
 target='#pendientes';
 for(const p of AP){const s=saldo(p);if(s<=0)continue;const dt=daysTo(p.vence);const v=money(pen(s,p.moneda));const who=p.contra||p.concepto;
  if(p.lado==='cobrar'){if(dt<0)add('alta',p.empresa,`Cobro vencido: ${who}`,`${p.concepto}. Saldo ${v}, venció hace ${pl(-dt,'día')}.`,'Escríbele hoy y no entregues sin el saldo.');else if(dt<=7)add('media',p.empresa,`Por cobrar en ${pl(dt,'día')}: ${who}`,`${p.concepto}. Saldo ${v}.`,'Envía el recordatorio de pago antes de la entrega.')}
  else{if(dt<0)add('alta',p.empresa,`Pago vencido: ${who}`,`${p.concepto}. Debes ${v} desde hace ${pl(-dt,'día')}.`,'Págalo o acuerda una nueva fecha para no perder crédito.');else if(dt<=7)add('media',p.empresa,`Pagar en ${pl(dt,'día')}: ${who}`,`${p.concepto}. Saldo ${v}.`,'Separa ese dinero desde ya.')}}
 target='#cuentas';
 for(const p of S.plats){const k=platM(p);
  if(!(p.costo>0)){add('media',p.empresa,`${p.nombre}: falta el costo de la cuenta madre`,`Tienes ${pl(p.vendidos,'cupo')} vendidos, pero sin el costo no se sabe si gana o pierde.`,'Edítala en Cuentas compartidas: pon cuántas cuentas madre tienes y cuánto pagas por cada una.');continue}
  if(k.ut<0)add('alta',p.empresa,`${p.nombre} pierde ${money(-k.ut)} al mes`,`Vendes ${p.vendidos} de ${k.cap} cupos; necesitas ${k.eq} para cubrir las cuentas madre.`,k.eq<=k.cap?`Vende ${pl(k.eq-p.vendidos,'cupo')} más${Math.floor(k.libres/p.cupos)>=1?`, cierra ${pl(Math.floor(k.libres/p.cupos),'cuenta')} sin usar`:''} o sube el precio a ${money(Math.ceil(k.cost/Math.max(1,p.vendidos)*1.2),true)} por cupo.`:'Sube el precio por cupo: ni llenando todas las cuentas cubres el costo.');
  else if(k.ocu<.8&&k.libres>0)add('oport',p.empresa,`${p.nombre}: ${pl(k.libres,'cupo')} libres`,`Ocupación ${pct(k.ocu)}. Vendidos, te dejarían ${money(k.libres*p.precio)} más al mes.`,'Ofrece esos cupos primero a clientes que ya te compran otra plataforma.');
  if(p.precio>0&&p.precio<k.cxc*1.3)add('media',p.empresa,`${p.nombre}: precio muy cerca del costo`,`Cada cupo te cuesta ${money(k.cxc,true)} y lo vendes a ${money(p.precio,true)}.`,`Con ${money(Math.ceil(k.cxc*1.5),true)} por cupo ganarías un tercio de cada venta.`);
  if(p.renueva){let d=p.renueva-now.getDate();if(d<0)d+=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();if(d<=5)add('media',p.empresa,`${p.nombre}: renuevas ${pl(p.cuentas,'cuenta')} madre en ${pl(d,'día')}`,`Costo aproximado ${money(k.cost)}.`,'Confirma que los clientes de esas cuentas ya pagaron antes de renovar.')}}
 target='#resumen';
 if(cons.retiro>0&&cons.retiro>cons.ut)add('alta','',`Te pagaste más de lo que ganaste en ${mlab}`,`Retiraste ${money(cons.retiro)} y la utilidad fue ${money(cons.ut)}.`,'Ajusta tus retiros a lo que dice "¿Cuánto puedes retirar hoy?" en Resumen.');
 const tot=pos.reduce((a,x)=>a+x.ut,0);pos.sort((a,b)=>b.ut-a.ut);
 if(pos.length>1&&pos[0].ut/tot>.6)add('info',pos[0].e.id,`Dependes mucho de ${pos[0].e.nombre}`,`Aporta el ${pct(pos[0].ut/tot)} de la utilidad de ${mlab}.`,'Si ese negocio baja, todo baja. Fortalece el segundo mejor antes de abrir uno nuevo.');
 const best=pos.slice().sort((a,b)=>b.mg-a.mg)[0];
 if(best&&best.mg>=meta)add('oport',best.e.id,`${best.e.nombre} es tu negocio más rentable`,`Margen de ${pct(best.mg)} en ${mlab}.`,'Es donde cada sol extra en ventas deja más. Simúlalo en "Proyección de inversión".');
 const imeta=S.imp?.['na-meta'];if(imeta?.at){const d=-daysTo(String(imeta.at).slice(0,10));if(d>=7)add('info','',`Los datos de NEXO AUTOMATIC tienen ${pl(d,'día')}`,'Las ventas y cobros nuevos no se ven hasta que vuelvas a importar.','En Ajustes, descarga el archivo otra vez y súbelo.')}
 const cs=cash();if(cs.imp>0)add('info','',`Separa ${money(cs.imp)} para impuestos`,`Es el ${S.reserva}% de los ingresos de este mes, según tu regla en Ajustes.`,'Muévelo a una cuenta aparte para no gastarlo.');
 const order={alta:0,media:1,oport:2,info:3};return A.sort((a,b)=>order[a.lv]-order[b.lv]);
}
const LVL={alta:'Urgente',media:'Atención',oport:'Oportunidad',info:'Dato'};
const alHtml=a=>`<div class="al"><span class="lv ${a.lv}">${LVL[a.lv]}</span><b>${esc(a.t)}</b><p>${esc(a.d)}</p>${a.ac?`<p class="ac">${esc(a.ac)}</p>`:'<p></p>'}</div>`;

/* ---------- render ---------- */
function render(){
 derive();
 $('plab').textContent=per.m===null?`Año ${per.y}`:`${MES[per.m][0].toUpperCase()+MES[per.m].slice(1)} ${per.y}`;
 $('pmode').textContent=per.m===null?'Ver mes':'Ver año';
 $('demo').hidden=mode!=='demo';
 $('state').textContent=mode==='demo'?'Datos de ejemplo':saveTo==='sb'?'Guardado en tu cuenta':'Guardado solo en este navegador';
 const cur=sums(m=>inPer(m.fecha));const pp=prevPer();const pv=sums(m=>pp.m===null?m.fecha.startsWith(pp.y+'-'):m.fecha.startsWith(mkey(pp.y,pp.m)));
 const byE=S.empresas.map(e=>({e,s:sums(m=>m.empresa===e.id&&inPer(m.fecha))}));
 if(!AM.some(m=>inPer(m.fecha))){$('find').textContent=`Aún no hay movimientos en ${perLabel()}`;$('fsub').textContent='Registra tus ingresos y gastos en Movimientos y aquí verás cuánto deja cada negocio.'}
 else{$('find').textContent=cur.ut>=0?`En ${perLabel()} tus empresas dejaron ${money(cur.ut)} de utilidad`:`En ${perLabel()} tus empresas perdieron ${money(-cur.ut)}`;
  const pos=byE.filter(x=>x.s.ut>0).sort((a,b)=>b.s.ut-a.s.ut),posT=pos.reduce((a,x)=>a+x.s.ut,0),neg=byE.filter(x=>x.s.ut<0);let t='';
  if(pos.length)t+=`${pos[0].e.nombre} es la que más aporta (${Math.round(pos[0].s.ut/posT*100)}% de lo ganado). `;
  t+=neg.length?neg.map(x=>`${x.e.nombre} cerró en pérdida: ${money(x.s.ut)}.`).join(' '):'Ninguna empresa cerró en pérdida.';$('fsub').textContent=t}
 const ch=(a,b)=>b>0?`${a>=b?'+':'−'}${Math.abs(Math.round((a-b)/b*100))}% vs ${pp.m===null?pp.y:MC[pp.m]}`:'';
 const cs=cash();
 const K=[['Ingresos',money(cur.ingreso),ch(cur.ingreso,pv.ingreso),0],['Gastos',money(cur.gasto),ch(cur.gasto,pv.gasto),0],['Utilidad',money(cur.ut),cur.ingreso>0?`margen ${pct(cur.ut/cur.ingreso)}`:'',cur.ut<0],['Caja estimada hoy',money(cs.caja),'todas las empresas',cs.caja<0],['Puedes retirar',money(cs.ret),'sin arriesgar la operación',0]];
 $('kpis').innerHTML=K.map(k=>`<div class="kpi"><span>${k[0]}</span><b class="${k[3]?'n':''}">${esc(k[1])}</b><small>${esc(k[2])}</small></div>`).join('');
 const mx=Math.max(1,...byE.map(x=>Math.abs(x.s.ut)));
 $('erows').innerHTML=byE.slice().sort((a,b)=>b.s.ut-a.s.ut).map(x=>{const n=x.s.ut<0;return`<div class="er"><span>${esc(x.e.nombre)}</span><div class="tr"><div class="${n?'n':''}" style="width:${Math.abs(x.s.ut)/mx*100}%"></div></div><span class="num ${n?'n':''}">${esc(money(x.s.ut))}</span></div>`}).join('')||'<p class="note">Agrega tus empresas en Ajustes.</p>';
 const A=alerts();const urg=A.filter(a=>a.lv==='alta').length;$('abd').hidden=!urg;$('abd').textContent=urg;
 $('topal').innerHTML=A.slice(0,3).map(alHtml).join('')||'<p class="empty">Todo en orden por ahora.</p>';
 $('retv').textContent=money(cs.ret);
 const f=S.fondo??1;
 $('retd').innerHTML=[['Caja estimada',cs.caja],['Reserva de impuestos del mes',-cs.imp],[`Fondo operativo (${f} ${f===1?'mes':'meses'} de gastos)`,-cs.fondo],['Pagos de los próximos 30 días',-cs.pag]].map(r=>`<dt>${esc(r[0])}</dt><dd class="num">${esc(money(r[1]))}</dd>`).join('')+`<dt class="tot">Disponible para retirar</dt><dd class="num tot">${esc(money(cs.ret))}</dd>`;
 const af=$('alf').value;$('alf').innerHTML='<option value="">Todas las empresas</option>'+S.empresas.map(e=>`<option value="${esc(e.id)}">${esc(e.nombre)}</option>`).join('');$('alf').value=S.empresas.some(e=>e.id===af)?af:'';
 const AF=A.filter(a=>!$('alf').value||a.e===$('alf').value);
 const [,rm]=ref();$('altit').textContent=`Alertas y mejoras de ${MES[rm]}`;
 $('allist').innerHTML=AF.map(alHtml).join('')||'<p class="empty">Sin alertas para esta empresa.</p>';
 renderTable();renderList();renderPend();renderPlats();renderAdj();renderConn();renderProj();renderAdmin();draw();
}

function renderTable(){
 const end=perEnd();
 const rows=S.empresas.map(e=>{const c=sums(m=>m.empresa===e.id&&inPer(m.fecha)),a=sums(m=>m.empresa===e.id&&m.fecha<=end),avg=avgMonths(e.id,3,0).ut;
  let rec='<small>Sin inversión</small>';
  if(a.inversion>0){const p=Math.max(0,a.ut)/a.inversion*100;const msg=p>=100?'Inversión recuperada':avg>0?`Faltan ~${pl(Math.ceil((a.inversion-a.ut)/avg),'mes').replace('mess','meses')} a este ritmo`:'Aún no recupera: pierde dinero';
   rec=`<div class="tr"><div style="width:${Math.min(100,p)}%"></div></div><small><b class="num">${Math.round(p)}%</b> de ${esc(money(a.inversion))}</small><small>${esc(msg)}</small>`}
  return{e,c,a,rec}});
 const T=sums(m=>inPer(m.fecha)),TA=sums(m=>m.fecha<=end);const n=v=>`<span class="${v<0?'neg':''}">${esc(money(v))}</span>`;
 $('t2').textContent=`Tus empresas en ${perLabel()}`;
 $('etab').innerHTML=`<thead><tr><th>Empresa</th><th>Ingresos</th><th>Gastos</th><th>Utilidad</th><th>Margen</th><th>Ganado desde el inicio</th><th>Recuperado</th></tr></thead><tbody>`+
 rows.map(r=>`<tr class="ck" data-e="${esc(r.e.id)}"><td data-l="">${esc(r.e.nombre)}</td><td class="num" data-l="Ingresos">${esc(money(r.c.ingreso))}</td><td class="num" data-l="Gastos">${esc(money(r.c.gasto))}</td><td class="num" data-l="Utilidad">${n(r.c.ut)}</td><td class="num" data-l="Margen">${r.c.ingreso>0?pct(r.c.ut/r.c.ingreso):'—'}</td><td class="num" data-l="Ganado desde el inicio">${n(r.a.ut)}</td><td class="rec" data-l="Recuperado">${r.rec}</td></tr>`).join('')+
 `</tbody><tfoot><tr><td data-l="">Total</td><td class="num" data-l="Ingresos">${esc(money(T.ingreso))}</td><td class="num" data-l="Gastos">${esc(money(T.gasto))}</td><td class="num" data-l="Utilidad">${n(T.ut)}</td><td class="num" data-l="Margen">${T.ingreso>0?pct(T.ut/T.ingreso):'—'}</td><td class="num" data-l="Ganado desde el inicio">${n(TA.ut)}</td><td class="num" data-l="Invertido">${esc(money(TA.inversion))} invertido</td></tr></tfoot>`;
}

function filtered(){const qe=$('qe').value,qt=$('qt').value,qs=$('qs').value.trim().toLowerCase();
 return AM.filter(m=>inPer(m.fecha)&&(!qe||m.empresa===qe)&&(!qt||m.tipo===qt)&&(!qs||(m.categoria+' '+m.nota).toLowerCase().includes(qs))).sort((a,b)=>b.fecha.localeCompare(a.fecha)||String(b.id).localeCompare(String(a.id)))}
function renderList(){
 const L=filtered();const t={ingreso:0,gasto:0,inversion:0,retiro:0};for(const m of L)t[m.tipo]+=mpen(m);
 $('cnt').textContent=L.length?`${pl(L.length,'movimiento')} en ${perLabel()}: ingresos ${money(t.ingreso)}, gastos ${money(t.gasto)}, inversiones ${money(t.inversion)}, retiros ${money(t.retiro)}.`:'';
 if(!L.length){$('mtab').innerHTML=`<tbody><tr><td class="empty">No hay movimientos con estos filtros en ${esc(perLabel())}.</td></tr></tbody>`;return}
 $('mtab').innerHTML=`<thead><tr><th>Fecha</th><th>Empresa</th><th style="text-align:left">Tipo y categoría</th><th>Monto</th><th></th></tr></thead><tbody>`+L.slice(0,200).map(m=>{const [,mo,d]=m.fecha.split('-');const sign=m.tipo==='gasto'?'−':'';
  return`<tr><td data-l="Fecha" class="num" style="text-align:left">${+d} ${MC[+mo-1]}</td><td data-l="Empresa">${esc(ename(m.empresa))}</td><td data-l="Tipo" style="text-align:left"><span class="tag">${TIP[m.tipo]}</span> ${esc(m.categoria)}${m.nota?`<div class="d">${esc(m.nota)}</div>`:''}</td><td class="num ${m.tipo==='gasto'?'neg':''}" data-l="Monto">${sign}${m.moneda==='USD'?'US$ '+esc(m.monto.toLocaleString('es-PE',{minimumFractionDigits:2})):esc(money(m.monto,true))}</td><td class="acts" data-l="">${(m.adj||[]).map((a,i)=>`<button data-att="${esc(m.id)}" data-i="${i}" title="${esc(a.name)}">${m.adj.length>1?'Archivo '+(i+1):'Comprobante'}</button> `).join('')}${m.auto?'<span class="tag">NEXO AUTOMATIC</span>':`<button data-ed="${esc(m.id)}">Editar</button> <button data-del="${esc(m.id)}">Borrar</button>`}</td></tr>`}).join('')+'</tbody>'+(L.length>200?'<tfoot><tr><td colspan="5" class="d">Se muestran los 200 más recientes. Usa los filtros para ver el resto.</td></tr></tfoot>':'');
}

function renderPend(){
 for(const [ld,tid,cid] of [['cobrar','ptc','pcc'],['pagar','ptp','ppc']]){
  const L=AP.filter(p=>p.lado===ld&&saldo(p)>0).sort((a,b)=>a.vence.localeCompare(b.vence));
  const tot=L.reduce((a,p)=>a+pen(saldo(p),p.moneda),0);const venc=L.filter(p=>daysTo(p.vence)<0).reduce((a,p)=>a+pen(saldo(p),p.moneda),0);
  $(cid).textContent=L.length?`${pl(L.length,'pendiente')} por ${money(tot)}${venc?`; vencido: ${money(venc)}`:''}.`:'';
  $(tid).innerHTML=L.length?`<thead><tr><th>${ld==='cobrar'?'Cliente':'Proveedor'} y concepto</th><th>Empresa</th><th>Total</th><th>Saldo</th><th>Vence</th><th>Registrar abono</th></tr></thead><tbody>`+L.map(p=>{const dt=daysTo(p.vence);const st=dt<0?`<span class="tag bad">Vencido hace ${-dt} d</span>`:dt<=7?`<span class="tag wr">En ${dt} d</span>`:`<span class="tag">${+p.vence.slice(8)} ${MC[+p.vence.slice(5,7)-1]}</span>`;const cur=p.moneda==='USD'?'US$ ':'S/ ';
   return`<tr><td data-l="">${esc(p.contra||'—')}<div class="d">${esc(p.concepto)}</div></td><td data-l="Empresa">${esc(ename(p.empresa))}</td><td class="num" data-l="Total">${cur}${esc(p.total.toLocaleString('es-PE'))}</td><td class="num" data-l="Saldo"><b>${cur}${esc(saldo(p).toLocaleString('es-PE'))}</b></td><td data-l="Vence">${st}</td><td class="acts" data-l="">${p.auto?'<span class="tag">Se cobra en NEXO AUTOMATIC</span>':`<div style="display:flex;gap:6px;justify-content:flex-end"><input type="number" min="0.01" step="0.01" value="${saldo(p)}" style="width:7em;min-height:36px" aria-label="Monto del abono" data-ab="${esc(p.id)}"><button data-pay="${esc(p.id)}">${ld==='cobrar'?'Cobré':'Pagué'}</button><button data-pdel="${esc(p.id)}" aria-label="Borrar pendiente">×</button></div>`}</td></tr>`}).join('')+'</tbody>':`<tbody><tr><td class="empty">Nada ${ld==='cobrar'?'por cobrar':'por pagar'}.</td></tr></tbody>`;
 }
}

function renderPlats(){
 const L=S.plats;let ing=0,cost=0,cap=0,ven=0;for(const p of L){const k=platM(p);ing+=k.ing;cost+=k.cost;cap+=k.cap;ven+=p.vendidos}
 $('ckpi').innerHTML=[['Ingreso al mes',money(ing),''],['Costo de cuentas madre',money(cost),''],['Te deja al mes',money(ing-cost),ing?`margen ${pct((ing-cost)/ing)}`:''],['Ocupación',cap?pct(ven/cap):'—',`${ven} de ${cap} cupos`],['Cupos libres',String(Math.max(0,cap-ven)),'listos para vender']].map(k=>`<div class="kpi"><span style="color:var(--mut)">${k[0]}</span><b>${esc(k[1])}</b><small style="color:var(--mut)">${esc(k[2])}</small></div>`).join('');
 $('ctab').innerHTML=L.length?`<thead><tr><th>Plataforma</th><th>Ocupación</th><th>Costo por cupo</th><th>Precio</th><th>Ingreso</th><th>Costo</th><th>Te deja</th><th>Equilibrio</th><th></th></tr></thead><tbody>`+L.slice().sort((a,b)=>platM(b).ut-platM(a).ut).map(p=>{const k=platM(p);
  return`<tr><td data-l="">${esc(p.nombre)}<div class="d">${esc(p.cuentas)} cuentas × ${esc(p.cupos)} cupos${p.renueva?`, renueva el ${esc(p.renueva)}`:''}</div></td><td class="rec" data-l="Ocupación"><div class="tr"><div style="width:${Math.min(100,k.ocu*100)}%"></div></div><small>${p.vendidos} de ${k.cap} (${pct(k.ocu)})</small></td><td class="num" data-l="Costo por cupo">${esc(money(k.cxc,true))}</td><td class="num" data-l="Precio">${esc(money(p.precio,true))}</td><td class="num" data-l="Ingreso">${esc(money(k.ing))}</td><td class="num" data-l="Costo">${esc(money(k.cost))}</td><td class="num ${k.ut<0?'neg':''}" data-l="Te deja"><b>${esc(money(k.ut))}</b></td><td class="num" data-l="Equilibrio">${Number.isFinite(k.eq)&&p.costo>0?k.eq+' cupos':'—'}</td><td class="acts" data-l=""><button data-ced="${esc(p.id)}" style="min-height:36px;padding:0 10px;font-weight:500">Editar</button> <button data-cdel="${esc(p.id)}" style="min-height:36px;padding:0 10px" aria-label="Borrar plataforma">×</button></td></tr>`}).join('')+'</tbody>':'<tbody><tr><td class="empty">Agrega tu primera plataforma abajo.</td></tr></tbody>';
 const ce=$('ce').value;const ops=S.empresas.filter(e=>e.tipo==='cuentas');$('ce').innerHTML=(ops.length?ops:S.empresas).map(e=>`<option value="${esc(e.id)}">${esc(e.nombre)}</option>`).join('');if([...$('ce').options].some(o=>o.value===ce))$('ce').value=ce;
}

function renderAdj(){
 const opts=S.empresas.map(e=>`<option value="${esc(e.id)}">${esc(e.nombre)}</option>`).join('');
 for(const id of ['fe','pe','je']){const v=$(id).value;$(id).innerHTML=(id==='je'?'<option value="">Todas las empresas</option>':'')+opts;if([...$(id).options].some(o=>o.value===v))$(id).value=v}
 const qe=$('qe').value;$('qe').innerHTML='<option value="">Todas las empresas</option>'+opts;$('qe').value=S.empresas.some(e=>e.id===(sel||qe))?(sel||qe):'';
 if(!$('elist').contains(document.activeElement))$('elist').innerHTML=S.empresas.map(e=>`<div><input value="${esc(e.nombre)}" data-rn="${esc(e.id)}" maxlength="40" aria-label="Nombre de ${esc(e.nombre)}"><input data-tp="${esc(e.id)}" list="rubros" maxlength="40" value="${esc(rubroDe(e))}" placeholder="Rubro: escribe o elige" aria-label="Rubro de ${esc(e.nombre)}"><button data-rm="${esc(e.id)}">Quitar</button></div>`).join('')||'<p class="hint">Aún no tienes empresas.</p>';
 if(!$('elist').contains(document.activeElement)&&(S.ignorar||[]).length)$('elist').insertAdjacentHTML('beforeend',`<p class="hint">No se importan de NEXO AUTOMATIC: ${(S.ignorar||[]).map(x=>`${esc(x.nombre||'empresa')} <button type="button" data-inc="${esc(x.id)}" style="min-height:32px;padding:0 10px;font-size:13px;font-weight:500">Volver a incluir</button>`).join(' ')}</p>`);
 if(!$('af').contains(document.activeElement)){$('atc').value=S.tc;$('ares').value=S.reserva;$('amet').value=S.meta;$('afon').value=S.fondo??1;$('acaj').value=S.caja||0}
}

/* ---------- proyección ---------- */
let jtouched=false,projData=null;
function renderProj(){
 const e=$('je').value;const a3=avgMonths(e,3,0);const mg=a3.ingreso>0?Math.max(5,Math.round(a3.ut/a3.ingreso*100)):25;
 if(!jtouched){$('jg').value=mg;$('jx').value=Math.max(100,Math.round(a3.ingreso*.2/50)*50)}
 $('jctx').textContent=a3.ingreso>0?`${e?ename(e):'Todas tus empresas'} venden en promedio ${money(a3.ingreso)} al mes con margen de ${pct(a3.ut/a3.ingreso)}. La venta extra es lo que esperas que la inversión agregue.`:'Sin historial: usa tus propios supuestos.';
 const M=num($('jm').value),X=num($('jx').value),G=num($('jg').value)/100,R=Math.max(1,num($('jr').value)||1),H=+$('jh').value;
 const run=f=>{let acc=0;const pts=[0];let pay=null;for(let i=1;i<=H;i++){acc+=X*f*G*Math.min(1,i/R);pts.push(acc);if(pay===null&&acc>=M)pay=i}return{pts,pay,acc}};
 const sc=[run(.7),run(1),run(1.3)];projData={sc,M,H};const b=sc[1];
 const extra=a3.ingreso>0?` (${pct(X/a3.ingreso)} más de lo que vende hoy)`:'';
 $('jres').textContent=M<=0||X<=0||G<=0?'Ingresa el monto, la venta extra esperada y el margen.':b.pay?`Con ${money(M)}${e?' en '+ename(e):''} y ${money(X)} más de ventas al mes${extra}, recuperas la inversión en el mes ${b.pay}.`:`Con esos supuestos no recuperas ${money(M)} en ${H} meses: necesitarías unos ${money(Math.ceil(M/((H-(R-1)/2)*G)/50)*50)} de venta extra al mes.`;
 $('jsc').innerHTML=sc.map((s,i)=>`<div><span>${['Conservador','Base','Optimista'][i]}</span><b class="${s.acc-M<0?'neg':''}">${esc(money(s.acc-M))}</b><span>${s.pay?`recupera en el mes ${s.pay}`:'no recupera en el plazo'}; retorno ${M>0?pct((s.acc-M)/M):'—'}</span></div>`).join('');
 drawProj();
 const rk=S.empresas.map(x=>{const c=avgMonths(x.id,3,0),p=avgMonths(x.id,3,3);const inv=sums(m=>m.empresa===x.id&&m.fecha<=today).inversion;const mgn=c.ingreso>0?c.ut/c.ingreso:null;const gr=p.ingreso>0?c.ingreso/p.ingreso-1:null;
  const v=c.ut<=0?'Corregir primero':mgn>=(S.meta||25)/100&&(gr??0)>0?'Reinvertir':'Mantener';return{x,c,mgn,gr,inv,roi:inv>0?c.ut*12/inv:null,v}}).filter(r=>r.c.ingreso||r.c.gasto);
 const ord={'Reinvertir':0,'Mantener':1,'Corregir primero':2};rk.sort((a,b)=>ord[a.v]-ord[b.v]||(b.mgn??-9)-(a.mgn??-9));
 $('rtab').innerHTML=rk.length?`<thead><tr><th>Empresa</th><th>Utilidad al mes</th><th>Margen</th><th>Crecimiento de ventas</th><th>Retorno anual sobre lo invertido</th><th>Recomendación</th></tr></thead><tbody>`+rk.map(r=>`<tr><td data-l="">${esc(r.x.nombre)}</td><td class="num ${r.c.ut<0?'neg':''}" data-l="Utilidad al mes">${esc(money(r.c.ut))}</td><td class="num" data-l="Margen">${r.mgn===null?'—':pct(r.mgn)}</td><td class="num" data-l="Crecimiento">${r.gr===null?'nueva':(r.gr>=0?'+':'')+pct(r.gr)}</td><td class="num" data-l="Retorno anual">${r.roi===null?'sin inversión':pct(r.roi)}</td><td data-l="Recomendación" style="text-align:right"><span class="tag ${r.v==='Reinvertir'?'ok':r.v==='Corregir primero'?'bad':''}">${r.v}</span></td></tr>`).join('')+'</tbody>':'<tbody><tr><td class="empty">Sin datos todavía.</td></tr></tbody>';
}
const jsvg=$('jchart');
function drawProj(){
 const W=jsvg.clientWidth,H=jsvg.clientHeight;if(!W||!H||!projData)return;const {sc,M,H:n}=projData;
 const mx=Math.max(M*1.15,...sc[2].pts,1);const L=W<520?40:54,B=28,T=14,R=10;const x=i=>L+(W-L-R)*i/n,y=v=>T+(H-T-B)*(1-v/mx);
 const st=10**Math.floor(Math.log10(mx));const step=[1,2,2.5,5,10].map(s=>s*st).find(s=>mx/s<=4);
 let o='';for(let v=0;v<=mx;v+=step)o+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" font-size="12" fill="var(--mut)">${short(v)}</text>`;
 const tk=W<520?(n>12?6:4):(n>12?3:2);for(let i=0;i<=n;i+=tk)o+=`<text x="${x(i)}" y="${H-8}" text-anchor="${i===0?'start':i+tk>n?'end':'middle'}" font-size="12" fill="var(--mut)">${i===0?'hoy':'mes '+i}</text>`;
 const line=(pts,c,w,da)=>`<polyline fill="none" stroke="${c}" stroke-width="${w}" ${da?'stroke-dasharray="5 5"':''} points="${pts.map((v,i)=>`${x(i)},${y(v)}`).join(' ')}"/>`;
 o+=`<path d="M${sc[2].pts.map((v,i)=>`${x(i)},${y(v)}`).join(' L')} L${sc[0].pts.map((v,i)=>[i,v]).reverse().map(([i,v])=>`${x(i)},${y(v)}`).join(' L')}Z" fill="var(--cel)" opacity=".14"/>`;
 o+=line(sc[0].pts,'var(--mut)',1.5,1)+line(sc[2].pts,'var(--mut)',1.5,1)+`<line x1="${L}" x2="${W-R}" y1="${y(M)}" y2="${y(M)}" stroke="var(--coral)" stroke-width="2"/><text x="${L+6}" y="${y(M)-7}" font-size="13" fill="var(--coral)">Invertido ${esc(money(M))}</text>`+line(sc[1].pts,'var(--cel)',3);
 if(sc[1].pay)o+=`<circle cx="${x(sc[1].pay)}" cy="${y(sc[1].pts[sc[1].pay])}" r="6" fill="var(--cel)" stroke="var(--bg)" stroke-width="2"/>`;
 jsvg.innerHTML=o;
}
const jro=new ResizeObserver(drawProj);jro.observe(jsvg);
['jm','jx','jg','jr'].forEach(id=>$(id).addEventListener('input',()=>{if(id!=='jm')jtouched=true;renderProj()}));
$('jh').addEventListener('change',renderProj);$('je').addEventListener('change',()=>{jtouched=false;renderProj()});

/* ---------- gráfico resumen ---------- */
const svg=$('chart');
function draw(){
 const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return;const n=per.m===null?12:6;const keys=[];
 for(let i=n-1;i>=0;i--){const d=per.m===null?new Date(per.y,11-i,1):new Date(per.y,per.m-i,1);keys.push([d.getFullYear(),d.getMonth()])}
 const D=keys.map(([yy,mo])=>({mo,...sumMonth('',mkey(yy,mo)),on:per.m===null||(yy===per.y&&mo===per.m)}));
 let mx=Math.max(1,...D.map(d=>Math.max(d.ingreso,d.gasto)));const st=10**Math.floor(Math.log10(mx));const step=[1,2,2.5,5,10].map(x=>x*st).find(x=>mx/x<=4);mx=Math.ceil(mx/step)*step;
 const L=W<520?34:46,B=30,T=28,R=6;const gw=(W-L-R)/n;const bw=Math.max(5,Math.min(26,gw*.3));const y=v=>T+(H-T-B)*(1-v/mx);
 let o='';for(let v=0;v<=mx;v+=step)o+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(255,255,255,${v?.1:.4})"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" font-size="12" fill="#a1a1aa">${short(v)}</text>`;
 D.forEach((d,i)=>{const cx=L+gw*i+gw/2;o+=`<g opacity="${d.on?1:.45}"><rect x="${cx-bw-1.5}" y="${y(d.ingreso)}" width="${bw}" height="${y(0)-y(d.ingreso)}" rx="2" fill="#38bdf8"/><rect x="${cx+1.5}" y="${y(d.gasto)}" width="${bw}" height="${y(0)-y(d.gasto)}" rx="2" fill="#facc15"/>`;
  if((d.ingreso||d.gasto)&&(W>=520||d.on||n<=6))o+=`<text x="${cx}" y="${y(Math.max(d.ingreso,d.gasto))-7}" text-anchor="middle" font-size="13" font-weight="700" fill="${d.ut<0?'#f87171':'#86efac'}">${d.ut>=0?'+':''}${short(d.ut)}</text>`;
  o+=`<text x="${cx}" y="${H-9}" text-anchor="middle" font-size="13" fill="#d4d4d8">${W<520&&n>6&&i%2?'':MC[d.mo]}</text></g>`});
 svg.innerHTML=o;
}
const ro=new ResizeObserver(draw);ro.observe(svg);

/* ---------- guardar ---------- */
function toast(msg,undo){$('tmsg').textContent=msg;$('tbtn').hidden=!undo;$('toast').hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>{$('toast').hidden=true},undo?7000:4500)}
function saveLocal(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
async function put(col,o){if(saveTo==='sb'){await sbPut(col,o.id,o);S[col]=S[col].filter(x=>x.id!==o.id).concat(JSON.parse(JSON.stringify(o)));render()}else{S[col]=S[col].filter(x=>x.id!==o.id).concat(o);saveLocal();render()}}
async function drop(col,id){if(saveTo==='sb'){await sbDel(col,id);S[col]=S[col].filter(x=>x.id!==id);render()}else{S[col]=S[col].filter(x=>x.id!==id);saveLocal();render()}}
async function putImp(id,o){if(saveTo==='sb'){await sbPut('imp',id,o);S.imp={...S.imp,[id]:o};render()}else{S.imp={...S.imp,[id]:o};saveLocal();render()}}
async function dropImp(id){if(saveTo==='sb'){await sbDel('imp',id);const c={...S.imp};delete c[id];S.imp=c;render()}else{const c={...S.imp};delete c[id];S.imp=c;saveLocal();render()}}
const adjDoc=()=>({empresas:S.empresas,tc:S.tc,reserva:S.reserva,meta:S.meta,fondo:S.fondo,caja:S.caja,ignorar:S.ignorar||[],admin:S.admin||{}});
async function putAdj(){if(saveTo==='sb'){await sbPut('ajustes','main',adjDoc());render()}else{saveLocal();render()}}
const fail=e=>toast(e?.message==='sin cuenta'?'Para guardar archivos inicia sesión en tu cuenta.':e&&/exceeded|too large|payload/i.test(e?.message||'')?'El archivo es demasiado grande.':e&&e.code==='quota_exceeded'?'Se llenó el espacio de datos. Borra registros antiguos.':'No se pudo guardar. Revisa tu conexión e intenta otra vez.');
async function start(){
 if(mode!=='demo')return;
 mode='real';S={empresas:DEMO_EMP.map(e=>({...e})),tc:S.tc,reserva:10,meta:25,fondo:1,caja:0,movs:[],pend:[],plats:[],imp:{}};
 if(!saveTo)saveTo='local';try{await putAdj()}catch(e){fail(e)}
 sel='';render();toast('Listo. Revisa tus empresas y reglas en Ajustes y registra tu primer movimiento.');
}
const needReal=()=>{if(mode==='demo'){toast('Son datos de ejemplo. Pulsa "Empezar con mis datos" para usar los tuyos.');return false}return true};

/* ---------- movimientos ---------- */
function setTipo(t){tipo=t;for(const b of $('seg').children)b.setAttribute('aria-pressed',String(b.dataset.t===t));$('thint').textContent=HINT[t];$('cats').innerHTML=CATS[t].map(c=>`<option value="${c}">`).join('')}
function resetForm(){editing=null;pendingFiles=[];formAdj=[];renderChips();$('f').reset();$('fd').value=today;$('ftit').textContent='Nuevo movimiento';$('fcancel').hidden=true;if(sel)$('fe').value=sel}
$('seg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setTipo(b.dataset.t)});
$('f').addEventListener('submit',async e=>{e.preventDefault();const monto=parseFloat($('fm').value);if(!(monto>0)){$('fm').focus();return}
 const emp=$('fe').value;if(mode==='demo'){await start();$('fe').value=S.empresas.some(x=>x.id===emp)?emp:(S.empresas[0]?.id||'')}if(!S.empresas.length){toast('Primero agrega una empresa en Ajustes.');return}
 const old=editing?S.movs.find(x=>x.id===editing):null;
 const m={...(old||{}),id:editing||uid(),empresa:$('fe').value,tipo,monto:Math.round(monto*100)/100,moneda:$('fc').value,fecha:$('fd').value||today,categoria:$('fk').value.trim()||CATS[tipo][0],nota:$('fn').value.trim(),creado:old?.creado||Date.now()};
 const btn=$('f').querySelector('.go');btn.disabled=true;btn.textContent=pendingFiles.length?'Subiendo archivos…':'Guardando…';
 try{const up=await uploadFiles(m.id,pendingFiles);const removed=(old?.adj||[]).filter(a=>!formAdj.some(b=>b.path===a.path));m.adj=formAdj.concat(up);
  await put('movs',m);if(removed.length&&sb)sb.storage.from('nf-files').remove(removed.map(a=>a.path)).catch(()=>{});toast(editing?'Cambios guardados.':`${TIP[tipo]} de ${m.moneda==='USD'?'US$ '+m.monto:money(m.monto,true)} guardado en ${ename(m.empresa)}.`);
  if(!inPer(m.fecha)){per={y:+m.fecha.slice(0,4),m:per.m===null?null:+m.fecha.slice(5,7)-1};render()}const ke=m.empresa,kt=tipo;resetForm();$('fe').value=ke;setTipo(kt)}catch(err){fail(err)}finally{btn.disabled=false;btn.textContent='Guardar movimiento'}});
$('fcancel').addEventListener('click',resetForm);
$('mtab').addEventListener('click',async e=>{const at=e.target.closest('[data-att]');if(at){openAtt(at.dataset.att,+at.dataset.i);return}const ed=e.target.closest('[data-ed]'),dl=e.target.closest('[data-del]');if(!ed&&!dl)return;if(!needReal())return;
 if(ed){const m=S.movs.find(x=>x.id===ed.dataset.ed);if(!m)return;editing=m.id;setTipo(m.tipo);$('fe').value=m.empresa;$('fm').value=m.monto;$('fc').value=m.moneda;$('fd').value=m.fecha;$('fk').value=m.categoria;$('fn').value=m.nota||'';pendingFiles=[];formAdj=(m.adj||[]).slice();renderChips();$('ftit').textContent='Editar movimiento';$('fcancel').hidden=false;$('f').scrollIntoView({behavior:'smooth',block:'center'})}
 if(dl){const m=S.movs.find(x=>x.id===dl.dataset.del);if(!m)return;lastDel={col:'movs',o:m};try{await drop('movs',m.id);toast('Movimiento borrado.',true)}catch(err){fail(err)}}});
$('tbtn').addEventListener('click',async()=>{if(!lastDel)return;const {col,o}=lastDel;lastDel=null;$('toast').hidden=true;try{await put(col,o);toast('Restaurado.')}catch(err){fail(err)}});
['qe','qt'].forEach(id=>$(id).addEventListener('change',()=>{if(id==='qe')sel=$('qe').value;render()}));
$('qs').addEventListener('input',renderList);
$('etab').addEventListener('click',e=>{const tr=e.target.closest('tr[data-e]');if(!tr)return;sel=tr.dataset.e;$('qe').value=sel;$('fe').value=sel;location.hash='movimientos';render()});
$('alf').addEventListener('change',render);

/* ---------- por cobrar y pagar ---------- */
function setLado(l){lado=l;for(const b of $('pseg').children)b.setAttribute('aria-pressed',String(b.dataset.l===l));$('pql').textContent=l==='cobrar'?'Cliente':'Proveedor';$('pal').textContent=l==='cobrar'?'Adelanto recibido':'Ya pagado';$('pcats').innerHTML=PCATS[l].map(c=>`<option value="${c}">`).join('')}
$('pseg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setLado(b.dataset.l)});
$('pf').addEventListener('submit',async e=>{e.preventDefault();const total=parseFloat($('pt').value);if(!(total>0))return;const emp=$('pe').value;if(mode==='demo'){await start();$('pe').value=S.empresas.some(x=>x.id===emp)?emp:(S.empresas[0]?.id||'')}
 const ad=Math.min(total,parseFloat($('pa').value)||0);const p={id:uid(),lado,empresa:$('pe').value,concepto:$('pc').value.trim(),contra:$('pq').value.trim(),total:Math.round(total*100)/100,moneda:$('pm').value,vence:$('pv').value||addDays(7),categoria:$('pk').value.trim()||PCATS[lado][0],pagos:ad>0?[{f:today,m:Math.round(ad*100)/100}]:[],creado:Date.now()};
 try{await put('pend',p);if(ad>0)await put('movs',{id:uid(),empresa:p.empresa,tipo:lado==='cobrar'?'ingreso':'gasto',monto:Math.round(ad*100)/100,moneda:p.moneda,fecha:today,categoria:p.categoria,nota:`${lado==='cobrar'?'Adelanto':'Pago'}: ${p.concepto}${p.contra?', '+p.contra:''}`,ref:p.id,creado:Date.now()});
  toast(ad>0?`Pendiente guardado; el ${lado==='cobrar'?'adelanto quedó como ingreso':'pago quedó como gasto'}.`:'Pendiente guardado.');$('pf').reset();$('pv').value=addDays(7);setLado(lado)}catch(err){fail(err)}});
async function payPend(id){if(!needReal())return;const p=S.pend.find(x=>x.id===id);if(!p)return;const inp=[...document.querySelectorAll('[data-ab]')].find(i=>i.dataset.ab===id);const m=Math.min(saldo(p),parseFloat(inp?.value)||0);if(!(m>0)){inp?.focus();return}
 const np={...p,pagos:(p.pagos||[]).concat({f:today,m:Math.round(m*100)/100})};
 try{await put('pend',np);await put('movs',{id:uid(),empresa:p.empresa,tipo:p.lado==='cobrar'?'ingreso':'gasto',monto:Math.round(m*100)/100,moneda:p.moneda,fecha:today,categoria:p.categoria,nota:`${saldo(np)>0?'Abono':'Saldo final'}: ${p.concepto}${p.contra?', '+p.contra:''}`,ref:p.id,creado:Date.now()});
  toast(`${p.lado==='cobrar'?'Cobro':'Pago'} de ${money(pen(m,p.moneda),true)} registrado${saldo(np)>0?`; queda ${money(pen(saldo(np),p.moneda),true)}`:'. Pendiente cerrado'}.`)}catch(err){fail(err)}}
for(const t of ['ptc','ptp'])$(t).addEventListener('click',async e=>{const pb=e.target.closest('[data-pay]'),pd=e.target.closest('[data-pdel]');if(pb)payPend(pb.dataset.pay);if(pd){if(!needReal())return;const p=S.pend.find(x=>x.id===pd.dataset.pdel);if(!p)return;lastDel={col:'pend',o:p};try{await drop('pend',p.id);toast('Pendiente borrado. Sus abonos siguen en Movimientos.',true)}catch(err){fail(err)}}});

/* ---------- cuentas compartidas ---------- */
function resetPlat(){cediting=null;$('cf').reset();$('cftit').textContent='Agregar plataforma';$('ccancel').hidden=true}
$('cf').addEventListener('submit',async e=>{e.preventDefault();const emp=$('ce').value;if(mode==='demo'){await start();renderPlats();if([...$('ce').options].some(o=>o.value===emp))$('ce').value=emp}
 const p={id:cediting||uid(),empresa:$('ce').value,nombre:$('cn').value.trim(),cuentas:Math.max(1,parseInt($('cc').value)||1),cupos:Math.max(1,parseInt($('cu').value)||1),costo:num($('ck').value),moneda:$('cm').value,precio:num($('cp').value),vendidos:Math.max(0,parseInt($('cv').value)||0),renueva:Math.min(31,Math.max(0,parseInt($('cr').value)||0))||null};
 if(p.vendidos>p.cuentas*p.cupos){toast(`Vendidos no puede pasar de ${p.cuentas*p.cupos} cupos.`);$('cv').focus();return}
 try{await put('plats',p);toast(cediting?'Plataforma actualizada.':`${p.nombre} agregada.`);resetPlat()}catch(err){fail(err)}});
$('ccancel').addEventListener('click',resetPlat);
$('ctab').addEventListener('click',async e=>{const ed=e.target.closest('[data-ced]'),dl=e.target.closest('[data-cdel]');if(!ed&&!dl)return;if(!needReal())return;
 if(ed){const p=S.plats.find(x=>x.id===ed.dataset.ced);if(!p)return;cediting=p.id;$('cn').value=p.nombre;$('ce').value=p.empresa;$('cc').value=p.cuentas;$('cu').value=p.cupos;$('ck').value=p.costo;$('cm').value=p.moneda;$('cp').value=p.precio;$('cv').value=p.vendidos;$('cr').value=p.renueva||'';$('cftit').textContent=`Editar ${p.nombre}`;$('ccancel').hidden=false;$('cf').scrollIntoView({behavior:'smooth',block:'center'})}
 if(dl){const p=S.plats.find(x=>x.id===dl.dataset.cdel);if(!p)return;lastDel={col:'plats',o:p};try{await drop('plats',p.id);toast(`${p.nombre} borrada.`,true)}catch(err){fail(err)}}});
$('creg').addEventListener('click',async()=>{if(!needReal())return;if(!S.plats.length){toast('Primero agrega tus plataformas.');return}
 const [y,mo]=ref();const key=mkey(y,mo);const by={};for(const p of S.plats){const k=platM(p);by[p.empresa]=by[p.empresa]||{ing:0,cost:0};by[p.empresa].ing+=k.ing;by[p.empresa].cost+=k.cost}
 const fecha=key===today.slice(0,7)?today:`${key}-28`;
 try{for(const [emp,v] of Object.entries(by)){for(const [t,cat,val] of [['ingreso','Cupos de cuentas',v.ing],['gasto','Cuentas madre',v.cost]]){const id=`plat-${key}-${emp}-${t}`.replace(/[^A-Za-z0-9_\-.~:@+]/g,'');const ex=S.movs.find(m=>m.id===id);
  await put('movs',{id,empresa:emp,tipo:t,monto:Math.round(val*100)/100,moneda:'PEN',fecha:ex?.fecha||fecha,categoria:cat,nota:'Calculado desde Cuentas compartidas',creado:ex?.creado||Date.now()})}}
  toast(`Ingresos y costos de cuentas de ${MES[mo]} registrados en Movimientos.`)}catch(err){fail(err)}});

/* ---------- ajustes ---------- */
$('nadd').addEventListener('click',async()=>{const v=$('ne').value.trim();if(!v){$('ne').focus();return}if(!needReal())return;S.empresas=S.empresas.concat({id:uid(),nombre:v,tipo:'general',rubro:''});$('ne').value='';try{await putAdj();toast(`${v} agregada.`)}catch(e){fail(e)}});
$('ne').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('nadd').click()}});
$('elist').addEventListener('change',async e=>{const i=e.target.closest('[data-rn]'),t=e.target.closest('[data-tp]');if(!i&&!t)return;if(!needReal()){document.activeElement.blur();render();return}
 if(i){const v=i.value.trim();if(!v)return;S.empresas=S.empresas.map(x=>x.id===i.dataset.rn?{...x,nombre:v}:x)}
 if(t){const r=t.value.trim().slice(0,40);S.empresas=S.empresas.map(x=>x.id===t.dataset.tp?{...x,rubro:r,tipo:tipoDe(r)}:x)}
 try{document.activeElement.blur();await putAdj();render();toast('Empresa actualizada.')}catch(err){fail(err)}});
$('elist').addEventListener('click',async e=>{const inc=e.target.closest('[data-inc]');if(inc){S.ignorar=(S.ignorar||[]).filter(x=>x.id!==inc.dataset.inc);try{await putAdj();toast('Listo: volverá a entrar en la próxima importación.')}catch(err){fail(err)}return}const b=e.target.closest('[data-rm]');if(!b||!needReal())return;const id=b.dataset.rm;const n=S.movs.filter(m=>m.empresa===id).length+S.pend.filter(p=>p.empresa===id).length+S.plats.filter(p=>p.empresa===id&&!p.src).length;
 $('edlg').innerHTML=n?`<div class="dlg">${esc(ename(id))} tiene ${pl(n,'registro')}. Bórralos primero o renómbrala.</div>`:`<div class="dlg">¿Quitar ${esc(ename(id))}?${S.empresas.find(x=>x.id===id)?.src?' No volverá a entrar cuando importes desde NEXO AUTOMATIC.':''}<div class="ex"><button id="rmy" data-id="${esc(id)}">Sí, quitar</button><button id="rmn">No</button></div></div>`});
$('edlg').addEventListener('click',async e=>{if(e.target.id==='rmn')$('edlg').innerHTML='';if(e.target.id==='rmy'){const id=e.target.dataset.id;const e0=S.empresas.find(x=>x.id===id);if(e0?.src&&!(S.ignorar||[]).some(x=>x.id===e0.src))S.ignorar=(S.ignorar||[]).concat({id:e0.src,nombre:e0.nombre});S.empresas=S.empresas.filter(x=>x.id!==id);$('edlg').innerHTML='';if(sel===id)sel='';
 try{await putAdj();for(const [k,d] of Object.entries(S.imp||{})){if(!(k.startsWith('na-mov-')||k==='na-pend')||!Array.isArray(d?.items))continue;const it=d.items.filter(x=>x.empresa!==id);if(it.length!==d.items.length)await putImp(k,{...d,items:it})}for(const p of S.plats.filter(p=>p.empresa===id&&p.src))await drop('plats',p.id);toast(`${e0?.nombre||'Empresa'} quitada${e0?.src?' y excluida de las importaciones':''}.`)}catch(err){fail(err)}}});
$('af').addEventListener('submit',async e=>{e.preventDefault();if(!needReal())return;const v=parseFloat($('atc').value);
 S.tc=v>0?Math.round(v*10000)/10000:S.tc;S.reserva=Math.min(50,Math.max(0,num($('ares').value)));S.meta=Math.min(90,Math.max(1,num($('amet').value)||25));S.fondo=Math.min(12,Math.max(0,num($('afon').value)));S.caja=Math.max(0,num($('acaj').value));
 try{document.activeElement.blur();await putAdj();toast('Reglas guardadas. Las alertas ya usan los nuevos valores.')}catch(err){fail(err)}});
$('csv').addEventListener('click',async()=>{const c=v=>{const t=String(v);return/[";\n]/.test(t)?`"${t.replace(/"/g,'""')}"`:t};
 const rows=[['Fecha','Empresa','Tipo','Categoría','Detalle','Moneda','Monto','Monto en S/']].concat(filtered().slice().reverse().map(m=>[m.fecha,ename(m.empresa),TIP[m.tipo],m.categoria,m.nota||'',m.moneda,m.monto.toFixed(2),mpen(m).toFixed(2)]));
 const txt=rows.map(r=>r.map(c).join(';')).join('\n');const box=$('csvbox');box.value=txt;
 try{await navigator.clipboard.writeText(txt);box.hidden=true;toast(`${pl(rows.length-1,'movimiento')} copiados. Pégalos en Excel.`)}catch(e){box.hidden=false;box.select();toast('Selecciona el texto de abajo y cópialo.')}});
$('start').addEventListener('click',start);

/* ---------- conexión NEXO AUTOMATIC ---------- */
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
let feed=null;
function validFeed(f){return f&&f.version===1&&f.source==='nexo-automatic'&&Array.isArray(f.empresas)&&Array.isArray(f.movimientos)&&Array.isArray(f.pendientes)&&Array.isArray(f.plataformas)&&/^\d{4}-\d\d-\d\d$/.test(String(f.desde))}
function renderConn(){
 const m=S.imp?.['na-meta'];
 $('cstat').textContent=m?.at?`Última importación: ${new Date(m.at).toLocaleString('es-PE',{dateStyle:'medium',timeStyle:'short'})}, con ${pl(num(m.n?.movs),'movimiento')}, ${pl(num(m.n?.pend),'pendiente')} y ${pl(num(m.n?.plats),'plataforma')} desde el ${String(m.desde||'')}.`:'Aún no has importado datos.';
}
async function previewFeedFile(f){
 feed=null;$('cprev').innerHTML='';if(!f)return;
 if(f.size>8e6){$('cprev').innerHTML='<p class="neg">El archivo es demasiado grande para ser una exportación de NEXO AUTOMATIC.</p>';return}
 let txt='',j=null;try{txt=await f.text();j=JSON.parse(txt)}catch(e){}
 if(!validFeed(j)){const why=/administras/i.test(txt)?'NEXO AUTOMATIC respondió que tu usuario no es propietario ni administrador de ninguna empresa. Entra con la cuenta dueña de Neura y Todo Corporativo y descarga otra vez.':j&&j.error?'NEXO AUTOMATIC respondió: '+String(j.error).slice(0,160):'Este archivo no es la exportación de NEXO AUTOMATIC. Descárgalo otra vez desde el enlace "descargar mis datos".';$('cprev').innerHTML=`<p class="neg">${esc(why)}</p>`;return}
 feed=j;let tot=0;for(const m of j.movimientos)tot+=pen(num(m.monto),m.moneda);
 $('cprev').innerHTML=`<div class="prev"><b>Listo para importar</b><dl><dt>Empresas</dt><dd>${esc(j.empresas.map(e=>e.nombre).join(', '))}</dd><dt>Ingresos desde el ${esc(j.desde)}</dt><dd>${pl(j.movimientos.length,'movimiento')}, ${esc(money(tot))}</dd><dt>Por cobrar</dt><dd>${j.pendientes.length}</dd><dt>Plataformas</dt><dd>${j.plataformas.length}</dd></dl><button class="go" id="cimp" style="margin-top:6px">Importar a NEXO Finance</button></div>`;
}
$('cprev').addEventListener('click',async e=>{if(e.target.id!=='cimp'||!feed)return;e.target.disabled=true;e.target.textContent='Importando…';try{await importFeed(feed);feed=null;$('cprev').innerHTML=''}catch(err){fail(err);e.target.disabled=false;e.target.textContent='Importar a NEXO Finance'}});
async function importFeed(f){
 if(mode==='demo')await start();
 const map={};const emps=S.empresas.map(e=>({...e}));
 for(const o of f.empresas){const oid=String(o.id);if((S.ignorar||[]).some(x=>x.id===oid))continue;const nom=String(o.nombre||'Empresa').slice(0,40);
  let e=emps.find(x=>x.src===oid)||emps.find(x=>!x.src&&norm(x.nombre)===norm(nom));
  if(!e){e={id:'na'+oid.replace(/[^A-Za-z0-9]/g,'').slice(0,16),nombre:nom,tipo:'general'};emps.push(e)}
  e.src=oid;if(f.plataformas.some(p=>String(p.empresa)===oid))e.tipo='cuentas';map[oid]=e.id}
 S.empresas=emps;await putAdj();
 const months={};for(const m of f.movimientos){const emp=map[String(m.empresa)];if(!emp)continue;const c=clean.movs({...m,empresa:emp});c.tipo='ingreso';(months[c.fecha.slice(0,7)]||=[]).push(c)}
 const dm=f.desde.slice(0,7);const old=Object.keys(S.imp||{}).filter(k=>k.startsWith('na-mov-'));
 const keep=old.filter(k=>k.startsWith('na-mov-'+dm+'-')).flatMap(k=>(S.imp[k].items||[]).filter(x=>String(x.fecha)<f.desde));
 if(keep.length)(months[dm]||=[]).unshift(...keep);
 const written=new Set();
 for(const [ym,items] of Object.entries(months).sort()){for(let i=0;i*1000<items.length;i++){const id=`na-mov-${ym}-${i}`;await putImp(id,{items:items.slice(i*1000,(i+1)*1000)});written.add(id)}}
 for(const k of old)if(!written.has(k)&&k.slice(7,14)>=dm)await dropImp(k);
 const pend=f.pendientes.map(p=>({...p,empresa:map[String(p.empresa)]})).filter(p=>p.empresa).map(p=>{const c=clean.pend(p);delete c.pagos;return c});
 await putImp('na-pend',{items:pend});
 let np=0;
 for(const p of f.plataformas){const emp=map[String(p.empresa)];if(!emp)continue;const src=String(p.id);const vend=Math.max(0,Math.round(num(p.vendidos)));const precio=Math.round(pen(num(p.precio),p.moneda)*100)/100;
  const ex=S.plats.find(x=>x.src===src)||S.plats.find(x=>!x.src&&x.empresa===emp&&norm(x.nombre)===norm(p.nombre));
  const cupos=num(p.cupos)>0?Math.round(num(p.cupos)):(ex?.cupos||1);
  const base=ex?{...ex}:{id:src.replace(/[^A-Za-z0-9_\-.~:@+]/g,'').slice(0,60)||uid(),empresa:emp,nombre:String(p.nombre||'Plataforma').slice(0,40),cuentas:1,costo:0,moneda:'PEN',renueva:null};
  const o={...base,src,cupos,vendidos:vend,precio:precio||base.precio||0};o.cuentas=Math.max(o.cuentas||1,Math.ceil(vend/cupos)||1);
  await put('plats',o);np++}
 await putImp('na-meta',{at:new Date().toISOString(),desde:f.desde,generado:String(f.generated_at||''),n:{movs:f.movimientos.length,pend:pend.length,plats:np}});
 toast(`Importado: ${pl(f.movimientos.length,'ingreso')}, ${pl(pend.length,'cobro')} por cobrar y ${pl(np,'plataforma')}.`);
}

/* ---------- archivos: arrastrar y soltar en cualquier parte ---------- */
const MAXF=15*1024*1024;
const isFeed=f=>/\.json$/i.test(f.name)||/json/i.test(f.type);
const kb=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
function renderChips(){$('fchips').innerHTML=formAdj.map((a,i)=>`<span class="chip"><span title="${esc(a.name)}">${esc(a.name)}</span><button type="button" data-ka="${i}" aria-label="Quitar ${esc(a.name)}">×</button></span>`).join('')+pendingFiles.map((f,i)=>`<span class="chip"><span title="${esc(f.name)}">${esc(f.name)} (${kb(f.size)})</span><button type="button" data-kp="${i}" aria-label="Quitar ${esc(f.name)}">×</button></span>`).join('')}
$('fchips').addEventListener('click',e=>{const a=e.target.closest('[data-ka]'),p=e.target.closest('[data-kp]');if(a){formAdj.splice(+a.dataset.ka,1);renderChips()}if(p){pendingFiles.splice(+p.dataset.kp,1);renderChips()}});
function addPending(list){const big=list.filter(f=>f.size>MAXF);const ok=list.filter(f=>f.size<=MAXF&&f.size>0);pendingFiles=pendingFiles.concat(ok).slice(0,10);renderChips();
 if(big.length)toast(`${big.map(f=>f.name).join(', ')} pesa más de 15 MB y no se puede subir.`);return ok.length}
function handleFiles(fileList,where){const list=[...(fileList||[])];if(!list.length)return;
 const feeds=list.filter(isFeed),rest=list.filter(f=>!isFeed(f));
 if(feeds.length){location.hash='ajustes';previewFeedFile(feeds[0]);if(!rest.length)return}
 if(rest.length){const n=addPending(rest);if(n){if(where!=='form'){location.hash='movimientos';setTimeout(()=>$('fm').focus(),50)}toast(`${pl(n,'archivo')} listo${n>1?'s':''}. Completa el monto y pulsa "Guardar movimiento".`)}}}
async function uploadFiles(movId,files){if(!files.length)return[];
 if(saveTo!=='sb'||!sb||!uidv)throw new Error('sin cuenta');
 const out=[];for(const f of files){const safe=f.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9._-]+/g,'-').slice(-80)||'archivo';
  const path=`${uidv}/movs/${movId}/${Date.now()}-${safe}`;const {error}=await sb.storage.from('nf-files').upload(path,f,{contentType:f.type||'application/octet-stream',upsert:false});if(error)throw error;
  out.push({path,name:f.name.slice(0,120),type:f.type||'',size:f.size})}return out}
async function openAtt(id,i){const m=S.movs.find(x=>x.id===id);const a=m?.adj?.[i];if(!a||!sb)return;const w=window.open('','_blank');
 const {data,error}=await sb.storage.from('nf-files').createSignedUrl(a.path,300);if(error||!data?.signedUrl){if(w)w.close();toast('No se pudo abrir el archivo.');return}
 if(w){w.opener=null;w.location.href=data.signedUrl}else location.href=data.signedUrl}
for(const [zone,input,where] of [['fdrop','ffile','form'],['cdrop','cfile','conn']]){
 $(zone).addEventListener('click',()=>$(input).click());
 $(zone).addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$(input).click()}});
 $(input).addEventListener('change',()=>{handleFiles($(input).files,where);$(input).value=''})}
let dragDepth=0;
const hasFiles=e=>[...(e.dataTransfer?.types||[])].includes('Files');
document.addEventListener('dragenter',e=>{if(!hasFiles(e))return;e.preventDefault();dragDepth++;document.body.classList.add('dragging')});
document.addEventListener('dragover',e=>{if(!hasFiles(e))return;e.preventDefault();e.dataTransfer.dropEffect='copy'});
document.addEventListener('dragleave',e=>{if(!hasFiles(e))return;dragDepth=Math.max(0,dragDepth-1);if(!dragDepth)document.body.classList.remove('dragging')});
document.addEventListener('drop',e=>{if(!hasFiles(e))return;e.preventDefault();dragDepth=0;document.body.classList.remove('dragging');handleFiles(e.dataTransfer.files,e.target.closest?.('#fdrop')||$('v-movimientos').hidden===false?'form':'page')});

/* ---------- periodo y pestañas ---------- */
$('prev').addEventListener('click',()=>{per=prevPer();render()});
$('next').addEventListener('click',()=>{per=per.m===null?{y:per.y+1,m:null}:{y:per.m===11?per.y+1:per.y,m:(per.m+1)%12};render()});
$('pmode').addEventListener('click',()=>{per=per.m===null?{y:per.y,m:per.y===now.getFullYear()?now.getMonth():11}:{y:per.y,m:null};render()});
var panelUser=null;
const VIEWS=['resumen','administracion','alertas','movimientos','pendientes','cuentas','proyeccion','mis-empresas','ajustes'];
function route(){const h=location.hash.slice(1);const admin=!h||h==='inicio/alertas'||h==='inicio'||h==='administracion'||h.startsWith('empresa/');const v=admin?'administracion':VIEWS.includes(h)?h:'resumen';document.body.classList.toggle('nf-active',admin);if(admin&&per.m===null){per.m=ref()[1];render()}if(G_INIT){resetPanel();if(admin)renderAdmin();window.scrollTo(0,0)}for(const x of VIEWS)$('v-'+x).hidden=x!==v;for(const a of $('tabs').children)a.setAttribute('aria-current',a.getAttribute('href')==='#'+v?'page':'false');draw();drawProj()}
window.addEventListener('hashchange',route);

/* ---------- carga ---------- */
function useLocal(){saveTo='local';let d=null;try{d=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){}if(d&&Array.isArray(d.empresas)){S={...demo(),...d,movs:d.movs||[],pend:d.pend||[],plats:d.plats||[],imp:d.imp||{}};mode='real'}render()}
const okDate=v=>/^\d{4}-\d\d-\d\d$/.test(v);
const clean={
 movs:v=>({id:String(v.id),empresa:String(v.empresa||''),tipo:TIP[v.tipo]?v.tipo:'gasto',monto:num(v.monto),moneda:v.moneda==='USD'?'USD':'PEN',fecha:okDate(v.fecha)?v.fecha:today,categoria:String(v.categoria||''),nota:String(v.nota||''),ref:v.ref?String(v.ref):null,creado:num(v.creado),adj:Array.isArray(v.adj)?v.adj.slice(0,10).map(a=>({path:String(a?.path||''),name:String(a?.name||'archivo').slice(0,120),type:String(a?.type||''),size:num(a?.size)})).filter(a=>a.path):[]}),
 pend:v=>({id:String(v.id),lado:v.lado==='pagar'?'pagar':'cobrar',empresa:String(v.empresa||''),concepto:String(v.concepto||''),contra:String(v.contra||''),total:num(v.total),moneda:v.moneda==='USD'?'USD':'PEN',vence:okDate(v.vence)?v.vence:today,categoria:String(v.categoria||''),pagos:Array.isArray(v.pagos)?v.pagos.map(p=>({f:String(p?.f||today),m:num(p?.m)})):[],creado:num(v.creado)}),
 plats:v=>({id:String(v.id),empresa:String(v.empresa||''),nombre:String(v.nombre||''),cuentas:Math.max(1,num(v.cuentas)),cupos:Math.max(1,num(v.cupos)),costo:num(v.costo),moneda:v.moneda==='USD'?'USD':'PEN',precio:num(v.precio),vendidos:num(v.vendidos),renueva:num(v.renueva)||null,src:v.src?String(v.src):null})};
setTipo('ingreso');setLado('cobrar');resetForm();$('pv').value=addDays(7);render();route();
/* ---------- cuenta y base de datos (Supabase) ---------- */
const SB_URL='https://veqssqifamifwlouvnwi.supabase.co',SB_KEY='sb_publishable_g_UKmEHUatEJalGq5MJWdQ_Hd2tl4jW';
let sb=null,uidv=null,loadedAt=0,loading=false;
async function sbPut(col,id,data){const {error}=await sb.from('nf_docs').upsert({user_id:uidv,col,id:String(id),data:JSON.parse(JSON.stringify(data))});if(error)throw error}
async function sbDel(col,id){const {error}=await sb.from('nf_docs').delete().eq('col',col).eq('id',String(id));if(error)throw error}
function showLogin(rec){$('login').hidden=false;$('logout').hidden=true;$('lnormal').hidden=!!rec;$('lrec').hidden=!rec;$('lforgot').hidden=!!rec;
 $('ltit').textContent=rec?'Crea tu nueva contraseña':'Entra a tu administrador';$('lsub').textContent=rec?'Escribe una contraseña nueva para tu cuenta.':'Usa el mismo correo y contraseña de siempre.';$('lgo').textContent=rec?'Guardar contraseña':'Entrar';$('lgo').disabled=false;
 $('lem').required=!rec;$('lpw').required=!rec;$('lnp').required=!!rec;(rec?$('lnp'):$('lem')).focus()}
let recovering=false;
async function loadAll(quiet){
 if(loading)return;loading=true;if(!quiet)$('state').textContent='Cargando tus datos…';
 try{const rows=[];for(let a=0;a<50000;a+=1000){const {data,error}=await sb.from('nf_docs').select('col,id,data').order('col').order('id').range(a,a+999);if(error)throw error;rows.push(...data);if(data.length<1000)break}
  const adj=rows.find(r=>r.col==='ajustes'&&r.id==='main')?.data||null;const by=c=>rows.filter(r=>r.col===c).map(r=>clean[c]({...(r.data||{}),id:r.id}));
  const imp={};for(const r of rows)if(r.col==='imp')imp[r.id]=r.data||{};
  const movs=by('movs'),pend=by('pend'),plats=by('plats');saveTo='sb';loadedAt=Date.now();
  if(!adj&&!movs.length&&!pend.length&&!plats.length&&!Object.keys(imp).length){if(mode!=='demo'){S={...S,movs:[],pend:[],plats:[],imp:{}}}render();return}
  mode='real';S={empresas:Array.isArray(adj?.empresas)?adj.empresas.map(e=>({id:String(e.id),nombre:String(e.nombre),rubro:rubroDe(e).slice(0,40),tipo:e.rubro!=null?tipoDe(e.rubro):(e.tipo==='cuentas'?'cuentas':'general'),...(e.src?{src:String(e.src)}:{})})):[],tc:num(adj?.tc)||3.75,reserva:num(adj?.reserva??10),meta:num(adj?.meta??25)||25,fondo:num(adj?.fondo??1),caja:num(adj?.caja),ignorar:Array.isArray(adj?.ignorar)?adj.ignorar.filter(x=>x&&x.id).map(x=>({id:String(x.id),nombre:String(x.nombre||'')})):[],admin:adj?.admin&&typeof adj.admin==='object'&&!Array.isArray(adj.admin)?adj.admin:{},movs,pend,plats,imp};render()}
 catch(e){$('state').textContent='No se pudieron cargar tus datos';toast('No se pudieron cargar tus datos. Revisa tu conexión y recarga la página.')}
 finally{loading=false}
}
async function onSession(session){
 panelUser=session?.user||null;
 if(recovering)return;
 if(!session){uidv=null;saveTo=null;mode='demo';S=demo();G=null;gConn=null;render();showLogin(false);return}
 const first=uidv!==session.user.id;uidv=session.user.id;$('login').hidden=true;$('logout').hidden=false;if(first)loadAll().then(()=>loadGestion());
}
$('lf').addEventListener('submit',async e=>{e.preventDefault();$('lmsg').textContent='';$('lmsg').className='lmsg';$('lgo').disabled=true;
 try{if(recovering){const pw=$('lnp').value;if(pw.length<8){$('lmsg').textContent='Usa al menos 8 caracteres.';return}const {error}=await sb.auth.updateUser({password:pw});if(error)throw error;recovering=false;toast('Contraseña actualizada.');const {data}=await sb.auth.getSession();onSession(data.session)}
  else{const {data,error}=await sb.auth.signInWithPassword({email:$('lem').value.trim(),password:$('lpw').value});if(error)throw error;$('lpw').value='';onSession(data.session)}}
 catch(err){$('lmsg').className='lmsg neg';$('lmsg').textContent=/invalid login/i.test(err?.message||'')?'Correo o contraseña incorrectos.':'No se pudo continuar. Intenta otra vez.'}
 finally{$('lgo').disabled=false}});
$('lforgot').addEventListener('click',async()=>{const em=$('lem').value.trim();$('lmsg').className='lmsg';if(!em){$('lmsg').textContent='Escribe tu correo arriba y vuelve a pulsar aquí.';$('lem').focus();return}
 const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});$('lmsg').textContent=error?'No se pudo enviar el correo. Intenta en unos minutos.':'Te enviamos un correo con un enlace para crear una nueva contraseña.'});
$('logout').addEventListener('click',async()=>{await sb.auth.signOut();location.hash='';onSession(null)});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&uidv&&Date.now()-loadedAt>60000)loadAll(true).then(()=>loadGestion(true))});
if(window.supabase?.createClient){
 sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 sb.auth.onAuthStateChange((ev,session)=>{if(ev==='PASSWORD_RECOVERY'){recovering=true;$('login').hidden=false;showLogin(true);return}setTimeout(()=>onSession(session),0)});
}else{useLocal();toast('No se pudo cargar la conexión con tu cuenta; por ahora se guarda solo en este navegador.')}
/* ---------- administración: gestión real de NEXO AUTOMATIC por empresa ---------- */
// Lee la gestión (clientes, cobros, avisos, cuentas madre, números) por la función nexo-automatic de Supabase, que guarda el
// enlace firmado del usuario y nunca lo devuelve al navegador. Desde aquí se recuerda el cobro, se saca de Cobros a quien no
// paga y se marca el acceso cerrado; NEXO AUTOMATIC vuelve a comprobar el rol en cada acción.
var G_INIT=false,G=null,gConn=null,gErr='',gAt=0,gLoading=false,gSel='',gOpen={},gChk=new Set(),gAsk=null,gKey={},gEdit=null,gBusy=false,gLink=null;
var NA_CONNECT='https://app.nexosistem.shop/api/integrations/nexo-finance/conectar';
if(/^#nexo-automatic=nfl1\./.test(location.hash)){gLink=decodeURIComponent(location.hash.slice('#nexo-automatic='.length));history.replaceState(null,'',location.pathname+location.search+'#administracion');route()}
async function bridge(body){
 if(!sb)throw new Error('sin cuenta');const {data}=await sb.auth.getSession();const t=data?.session?.access_token;if(!t)throw new Error('sin cuenta');
 const r=await fetch(SB_URL+'/functions/v1/nexo-automatic',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t,apikey:SB_KEY},body:JSON.stringify(body)});
 let j=null;try{j=await r.json()}catch(e){}
 if(!r.ok){const e=new Error(j?.error||'No se pudo conectar con NEXO AUTOMATIC. Intenta de nuevo.');e.status=r.status;e.body=j;throw e}
 return j||{};
}
function validG(g){return g&&g.source==='nexo-automatic'&&Array.isArray(g.empresas)}
async function loadGestion(quiet){
 if(gLoading||saveTo!=='sb')return;gLoading=true;if(!quiet){gErr='';renderAdmin()}
 try{
  if(gLink){const tok=gLink;gLink=null;const j=await bridge({op:'conectar',token:tok});G=validG(j.gestion)?j.gestion:null;gConn=true;gAt=Date.now();toast('NEXO AUTOMATIC conectado. Ya ves la gestión de tus empresas.')}
  else{const j=await bridge({op:'gestion'});gConn=!!j.conectado;G=gConn&&validG(j.gestion)?j.gestion:(gConn?G:null);gErr=j.error||'';if(G)gAt=Date.now()}
 }catch(e){gErr=e.message||'No se pudo leer NEXO AUTOMATIC.';if(e.status===401&&!G)gConn=false}
 finally{gLoading=false;render()}
}
var gIgn=()=>new Set((S.ignorar||[]).map(x=>x.id));
function gPairs(){
 if(!G)return[];const ign=gIgn();
 return G.empresas.filter(o=>!ign.has(o.id)).map(o=>({o,e:S.empresas.find(x=>x.src===o.id)||S.empresas.find(x=>norm(x.nombre)===norm(o.nombre))||null}));
}
var gOrgOf=eid=>gPairs().find(p=>p.e&&p.e.id===eid)?.o||null;
var fmtD=f=>{if(!f)return'';const d=String(f).slice(0,10).split('-');return d.length===3?`${+d[2]} ${MC[+d[1]-1]}`:''};
var ago=ms=>{const m=Math.round((Date.now()-ms)/6e4);return m<1?'hace un momento':m<60?`hace ${m} min`:`hace ${Math.round(m/60)} h`};
var AVISO={leido:['Leído','ok'],entregado:['Entregado','wr'],enviado:['Enviado','wr'],en_cola:['En cola',''],fallo:['No salió','bad'],registrado:['Registrado','']};
function avisoTxt(a,n){if(!a)return'<span class="tag">Sin aviso este ciclo</span>';const [t,c]=AVISO[a.estado]||['—',''];return`<span class="tag ${c}">${t}${a.sin_saldo?' · YCloud sin saldo':''}</span> <span class="d">${n>1?pl(n,'aviso')+', ':''}${fmtD(a.fecha)}</span>`}

/* cálculo de una empresa de NEXO AUTOMATIC */
function gCalc(o){
 const A=S.admin||{},cost=A.costos||{},prec=A.precios||{};const tcv=tc();const p2=(v,m)=>m==='USD'?v*tcv:v;
 const cli=o.clientes.map(c=>{const p=prec[c.id]!=null&&prec[c.id]!==''?num(prec[c.id]):num(c.precio);const vencido=c.estado==='activa'&&c.dias!=null&&c.dias<0;
  return{...c,correo:String(c.correo||'').toLowerCase(),p,mes:p2(p/(c.ciclo_meses||1),c.moneda),vencido,aldia:c.estado==='activa'&&!vencido}});
 const activos=cli.filter(c=>c.estado==='activa');
 const morosos=cli.filter(c=>c.vencido).sort((a,b)=>a.dias-b.dias);
 const porCerrar=cli.filter(c=>c.estado==='por_cerrar');
 const cms=o.cuentas_madre.map(m=>{const k=String(m.correo||'').toLowerCase();const ov=cost[m.id]||{};
  const costo=ov.costo!=null&&ov.costo!==''?num(ov.costo):m.costo;const mon=ov.moneda||m.moneda||'PEN';
  const de=cli.filter(c=>c.correo===k&&(c.estado==='activa'||c.estado==='por_cerrar')&&(!m.plataforma_id||!c.plataforma_id||c.plataforma_id===m.plataforma_id));
  const plat=o.plataformas.find(p=>p.id===m.plataforma_id);const cap=plat?.cupos_por_cuenta||null;const act=de.filter(c=>c.estado==='activa');
  const cobrado=act.filter(c=>c.aldia).reduce((a,c)=>a+c.mes,0),full=act.reduce((a,c)=>a+c.mes,0);const cpen=costo==null?null:p2(costo,mon);
  return{...m,costo,mon,cpen,cap,precioPlan:plat?.precio??null,de,act,cobrado,full,gana:cpen==null?null:cobrado-cpen,ganaFull:cpen==null?null:full-cpen,libres:cap?Math.max(0,cap-act.length):0,deben:act.filter(c=>c.vencido).length}}).sort((a,b)=>String(a.plataforma).localeCompare(String(b.plataforma))||String(a.correo).localeCompare(String(b.correo)));
 const asign=new Set(cms.flatMap(m=>m.de.map(c=>c.id)));const sueltos=activos.filter(c=>!asign.has(c.id));
 const T={costo:cms.reduce((a,m)=>a+(m.cpen||0),0),cobrado:activos.filter(c=>c.aldia).reduce((a,c)=>a+c.mes,0),full:activos.reduce((a,c)=>a+c.mes,0),
  deuda:morosos.reduce((a,c)=>a+p2(c.p,c.moneda),0),libres:cms.reduce((a,m)=>a+m.libres,0),sinCosto:cms.filter(m=>m.cpen==null).length,
  vence7:activos.filter(c=>c.dias!=null&&c.dias>=0&&c.dias<=7).length};
 const avisosFallo=cli.filter(c=>c.ultimo_aviso?.estado==='fallo');
 return{cli,activos,morosos,porCerrar,cms,sueltos,T,avisosFallo,sinSaldo:o.numeros.filter(n=>n.sin_saldo)};
}
function gMejoras(o,c){
 const M=[];const add=(lv,t,d,ac)=>M.push({lv,t,d,ac,org:o.id});const names=l=>l.slice(0,4).map(x=>x.cliente).join(', ')+(l.length>4?` y ${l.length-4} más`:'');
 if(c.sinSaldo.length)add('alta',`${pl(c.sinSaldo.length,'número')} de WhatsApp sin saldo`,`${c.sinSaldo.map(n=>n.numero||n.nombre).join(', ')}: los avisos de cobro y las respuestas del bot no salen. Recarga YCloud.`,{label:'Ver números',go:'gnum'});
 const fs=c.avisosFallo.filter(x=>x.ultimo_aviso.sin_saldo),fo=c.avisosFallo.filter(x=>!x.ultimo_aviso.sin_saldo);
 if(fs.length)add('alta',`${pl(fs.length,'aviso')} de cobro no ${fs.length===1?'salió':'salieron'} por falta de saldo`,`${names(fs)}. Recarga YCloud y reenvíalos.`,{label:`Reenviar a ${fs.length}`,kind:'avisar',ids:fs.map(x=>x.id)});
 if(fo.length)add('alta',`${pl(fo.length,'aviso')} de cobro ${fo.length===1?'falló':'fallaron'}`,`${names(fo)}: ${fo[0].ultimo_aviso.error||'WhatsApp no los entregó'}.`,{label:`Reenviar a ${fo.length}`,kind:'avisar',ids:fo.map(x=>x.id)});
 const sinAviso=c.morosos.filter(x=>!x.avisos);
 if(sinAviso.length)add('alta',`${sinAviso.length===1?'1 cliente vencido no recibió':sinAviso.length+' clientes vencidos no recibieron'} aviso de cobro`,`${names(sinAviso)}.`,{label:`Avisar a ${sinAviso.length}`,kind:'avisar',ids:sinAviso.map(x=>x.id)});
 const cerrar=c.morosos.filter(x=>x.dias<=-5||(x.avisos>=3&&x.dias<=-3));
 if(cerrar.length)add('media',`${cerrar.length===1?'1 cliente lleva días sin pagar y ya fue avisado':cerrar.length+' clientes llevan días sin pagar y ya fueron avisados'}`,`${names(cerrar)}. Sácalos de Cobros para liberar sus cupos; los que pagan siguen igual.`,{label:`Sacar a ${cerrar.length}`,kind:'no_renovara',ids:cerrar.map(x=>x.id)});
 const leyeron=c.morosos.filter(x=>x.ultimo_aviso?.estado==='leido'&&!cerrar.includes(x));
 if(leyeron.length)add('media',`${leyeron.length===1?'1 cliente leyó el cobro y no paga':leyeron.length+' clientes leyeron el cobro y no pagan'}`,`${names(leyeron)}. Llámalos hoy o dales fecha de corte.`,{label:'Ver lista',go:'gmor'});
 if(c.porCerrar.length){const cs=[...new Set(c.porCerrar.map(x=>x.correo).filter(Boolean))];add('media',`${c.porCerrar.length===1?'1 cliente salió':c.porCerrar.length+' clientes salieron'} de Cobros y falta cerrar su acceso`,`Cambia la clave de ${cs.slice(0,3).join(', ')||'sus cuentas'}${cs.length>3?'…':''}, envíala a los que sí pagan y marca «Acceso cerrado».`,{label:'Ver cuáles',go:'gmor'})}
 const pierden=c.cms.filter(m=>m.ganaFull!=null&&m.ganaFull<0);
 if(pierden.length)add('media',`${pierden.length===1?'1 cuenta madre te hace':pierden.length+' cuentas madre te hacen'} perder aunque todos paguen`,`${pierden.slice(0,3).map(m=>`${m.plataforma} ${m.correo}: ${money(m.ganaFull,true)}`).join('; ')}. Sube el precio o llena sus cupos.`,{label:'Ver cuentas',go:'gcm'});
 if(c.T.sinCosto)add('info',`Falta el costo de ${pl(c.T.sinCosto,'cuenta madre')}`,'Sin el costo no se sabe si cada cuenta gana o pierde.',{label:'Poner costos',go:'gcm'});
 const lib=c.cms.filter(m=>m.libres>0);
 if(lib.length){const extra=lib.reduce((a,m)=>a+m.libres*num(m.precioPlan),0);add('oport',`${pl(c.T.libres,'cupo')} libres en ${pl(lib.length,'cuenta')}`,`${lib.slice(0,3).map(m=>`${m.plataforma}: ${m.libres}`).join(', ')}.${extra?` Vendidos al precio de tu plan son ${money(extra)} más al mes.`:''}`,{label:'Ver cuentas',go:'gcm'})}
 if(o.resumen.chats_sin_leer>0)add(o.resumen.chats_sin_leer>5?'media':'info',`${pl(o.resumen.chats_sin_leer,'chat')} sin leer`,'Un cliente sin respuesta es una venta o un cobro que se enfría.',{label:'Abrir NEXO AUTOMATIC',href:o.enlace});
 return M;
}
var LVORD={alta:0,media:1,oport:2,info:3};

/* ---------- pintar ---------- */
// Navigation and display state are transient. Financial documents keep their original schema.
const sections=[
 ['resumen','Resumen','home','Gestión','Indicadores y tareas de la empresa.'],
 ['cobros','Cobros','money','Gestión','Mensualidades por vencer, cobros del día, recordatorios por WhatsApp y clientes que no pagaron.'],
 ['cuentas','Cuentas y ganancia','key','Gestión','Costos, precios y ganancia por cuenta.'],
 ['clientes','Clientes','users','Gestión','Clientes, planes y fechas de vencimiento.'],
 ['dinero','Separar, dejar y gastar','money','Dinero','Distribución del dinero y próximos pagos.'],
 ['calendario','Calendario','cal','Dinero','Cobros y pagos del mes seleccionado.'],
 ['servicios','Números y servicios','phone','Control','Números, correos de registro y pagos a proveedores.'],
 ['historial','Historial','hist','Control','Movimientos y eventos disponibles, del más reciente al más antiguo.'],
 ['mejoras','Mejoras','bulb','Control','Propuestas calculadas con la información disponible.']
];
const sectionFor={gmor:'cobros',gcm:'cuentas',gnum:'servicios',gcal:'calendario',ghis:'historial',gdin:'dinero',gmej:'mejoras'};
const nfIcon=id=>`<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const companyUrl=(id,tab)=>'#empresa/'+encodeURIComponent(id)+'/'+tab;
let panelPath='',panelTab='resumen',billTab='late',tableState={},mobileOpen=false;
// Read-only projection of the shared-accounts board; edits use the org's authenticated Automatic screen.
let directory={platform:null,email:null,search:'',page:0};
const usesPlace=x=>x.estado==='activa'||x.estado==='pausada';
function sharedDirectory(p){
 const {o,c}=p;
 const platforms=new Map(o.plataformas.map(x=>[x.id,{...x,groups:new Map(),count:0}]));
 function group(id,email){
  const key=id||'';
  if(!platforms.has(key))platforms.set(key,{id:key,nombre:key?'Plataforma sin registrar':'Sin plataforma',groups:new Map(),count:0});
  const platform=platforms.get(key),address=(email||'').trim().toLowerCase();
  if(!platform.groups.has(address))platform.groups.set(address,{address,rows:[],used:0,mother:null});
  return platform.groups.get(address);
 }
 for(const m of c.cms)group(m.plataforma_id,m.correo).mother=m;
 for(const x of c.cli){
  const g=group(x.plataforma_id,x.correo);
  g.rows.push(x);
  if(usesPlace(x)){g.used++;platforms.get(x.plataforma_id||'').count++}
 }
 const all=[...platforms.values()];
 const active=platforms.get(directory.platform)||all[0];
 const base=(()=>{try{const u=new URL(o.enlace);if(u.origin==='https://app.nexosistem.shop')return u.origin+u.pathname.replace(/\/$/,'')}catch{}return null})();
 const link=(label,contact)=>base?`<a class="nd-action" target="_blank" rel="noopener" href="${esc(base+(contact?'/contactos/'+encodeURIComponent(contact)+'#cuentas':'/cuentas'))}" title="Abrir en NEXO AUTOMATIC">${esc(label)} <span aria-hidden="true">↗</span></a>`:'';
 const chips=all.map(t=>{
  const excess=t.cupos_por_cuenta?[...t.groups.values()].filter(g=>g.address&&g.used>t.cupos_por_cuenta).length:0;
  return `<button type="button" class="nd-platform" data-nd-platform="${esc(t.id)}" aria-pressed="${t===active}"><span class="nd-icon">${esc(t.nombre.slice(0,2).toUpperCase())}</span><span><b>${esc(t.nombre)}</b><small>${t.count} clientes${excess?` · <strong>${excess} excedidos</strong>`:''}</small></span></button>`;
 }).join('');
 const numbers=(o.numeros||[]).filter(n=>n.numero).map(n=>[n.nombre,n.numero].filter(Boolean).map(esc).join(' · '));
 const header=`<div class="nd-account"><b>${esc(p.name)}</b> ${numbers.join(' / ')} ${link('Abrir panel original')}</div><div class="nd-platforms">${chips}${link('Administrar plataformas')}</div>`;
 if(!active)return '<div class="nd-board">'+header+emptyPanel('Aún no hay plataformas registradas.')+'</div>';
 const limit=active.cupos_por_cuenta,query=norm(directory.search);
 const groups=[...active.groups.values()].sort((a,b)=>Number(!a.address)-Number(!b.address)||b.used-a.used||a.address.localeCompare(b.address)).filter(g=>!query||norm([g.address,...g.rows.map(x=>x.cliente+' '+(x.telefono||''))].join(' ')).includes(query));
 const selected=groups.find(g=>g.address===directory.email)||groups[0];
 const side=`<aside class="nd-rail">${link('+ Agregar correo')}<input type="search" id="nd-search" aria-label="Buscar correo, cliente o teléfono" placeholder="Buscar correo, cliente o teléfono…" value="${esc(directory.search)}">${groups.map(g=>`<button type="button" class="nd-email" data-nd-email="${esc(g.address)}" aria-pressed="${g===selected}"><b>${esc(g.address||'Sin correo asignado')}</b><span>${g.used}${limit&&g.address?'/'+limit:''}</span></button>`).join('')}</aside>`;
 let detail=emptyPanel(query?'Sin resultados.':'Esta plataforma aún no tiene cuentas.');
 if(selected){
  const {address,mother:m,rows,used}=selected,free=limit-used,closed=rows.length-used;
  const occupied=address&&limit?`${used} de ${limit} · ${free<0?Math.abs(free)+' excedidos':'quedan '+free}`:`${used} ocupan lugar`;
  const bar=address&&limit?`<progress max="${Number(limit)}" value="${used}" aria-label="Cupos ocupados"></progress>`:'';
  const panel=(title,actions)=>`<div class="nd-line"><span>${title}</span><div>${actions}</div></div>`;
  const key=m?.tiene_clave&&G?.puede_ver_claves?.includes(o.id)?gKey[m.id]?`<code>${esc(gKey[m.id])}</code> <button data-gkey-hide="${esc(m.id)}">Ocultar</button>`:`<button data-gkey="${esc(m.id)}" data-org="${esc(o.id)}">Ver clave</button>`:'';
  const account=address?`<details><summary>Agregar cliente manualmente</summary>${link('Agregar cliente en NEXO AUTOMATIC')}</details>`:'';
  const settings=m?panel(m.en_pausa?'En espera · sin tokens':'Activo · se envía solo al confirmar pagos',link(m.en_pausa?'Administrar espera':'Sin tokens: poner en espera'))+panel(esc([m.dia_pago?'Se paga el '+m.dia_pago+' de cada mes':'Día de pago sin registrar',m.costo!=null?(m.mon==='USD'?'US$ ':'S/ ')+Number(m.costo).toFixed(2):'Costo sin registrar'].join(' · ')),link('Cambiar'))+panel('Clave · '+(m.tiene_clave?'•••••••• (guardada cifrada)':'Sin registrar'),key+link('Administrar clave')):'';
  const tools=address?`<div class="nd-comms"><small>COMUNICADOS A LOS CLIENTES DE ESTE CORREO</small>${link('Comunicado: no borrar carpetas')}${link('Invitar a la comunidad')}</div><div class="nd-edit">${link('Editar correo')}${link('Eliminar correo')}</div>`:'';
  const sorted=[...rows].sort((a,b)=>Number(usesPlace(b))-Number(usesPlace(a))||(a.vence||'9999').localeCompare(b.vence||'9999')||a.cliente.localeCompare(b.cliente));
  directory.page=Math.max(0,Math.min(directory.page,Math.ceil(rows.length/20)-1));
  const list=sorted.slice(directory.page*20,directory.page*20+20).map(x=>{
   const status={pausada:'Pausada',cancelada:'Cancelada · no ocupa lugar',por_cerrar:'Por cerrar · no ocupa lugar',cerrada:'Acceso cerrado · no ocupa lugar'}[x.estado];
   const price=x.precio!=null||S.admin?.precios?.[x.id]!=null?(x.moneda==='USD'?'US$ ':'S/ ')+x.p.toFixed(2):'—';
   return `<div class="nd-person"><div><b>${esc(x.cliente)}</b> <span>${esc(x.telefono||'')}</span> ${status?`<em>${esc(status)}</em>`:''}<small>${esc([x.servicio,price+(x.ciclo_meses>1?' / '+x.ciclo_meses+' meses':' / mes'),x.vence?'vence '+fmtD(x.vence):''].filter(Boolean).join(' · '))}</small></div><div class="nd-person-actions">${link('Cambiar correo',x.contacto_id)}${link('Mover plataforma',x.contacto_id)}</div></div>`;
  }).join('');
  detail=`<article class="nd-detail"><div class="nd-pad"><header><b>${esc(address||'Sin correo asignado')}</b> ${address?'<button data-nd-copy="'+esc(address)+'">Copiar correo</button>':''}<strong>${esc(occupied)}</strong></header>${closed?`<small>Abajo ves ${rows.length} clientes. ${closed} no ocupan lugar.</small>`:''}${bar}${account}${settings}${tools}</div>${list||emptyPanel('Ningún cliente en este correo todavía.')}${rows.length>20?`<div class="pager">${directory.page*20+1}–${Math.min(rows.length,(directory.page+1)*20)} de ${rows.length}<div><button data-nd-page="-1" aria-label="Página anterior" ${directory.page?'':'disabled'}>‹</button><button data-nd-page="1" aria-label="Página siguiente" ${(directory.page+1)*20>=rows.length?'disabled':''}>›</button></div></div>`:''}</article>`;
 }
 return `<section class="nd-board" aria-label="Cuentas compartidas">${header}<div class="nd-layout">${side}${detail}</div></section>`;
}
$('gview').addEventListener('input',ev=>{
 if(ev.target.id!=='nd-search')return;
 directory.search=ev.target.value;directory.page=0;renderAdmin();$('nd-search')?.focus({preventScroll:true});
});
$('gview').addEventListener('click',async ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if('ndCopy' in b.dataset){try{await navigator.clipboard.writeText(b.dataset.ndCopy);toast('Correo copiado.')}catch{toast('Selecciona el correo y cópialo.')}return}
 if('ndPlatform' in b.dataset)directory={platform:b.dataset.ndPlatform,email:null,search:'',page:0};
 else if('ndEmail' in b.dataset){directory.email=b.dataset.ndEmail;directory.page=0}
 else if('ndPage' in b.dataset)directory.page+=Number(b.dataset.ndPage);
 else return;
 renderAdmin();
});

function resetPanel(){
 if(panelPath===location.hash)return;
 if($('gview').contains(document.activeElement))document.activeElement.blur();
 directory={platform:null,email:null,search:'',page:0};
 const pending=gAsk;
 tableState={};billTab='week';collectionMonth='';collectionDay='';gChk.clear();gEdit=null;gKey={};gOpen={};gAsk=null;mobileOpen=false;
 panelPath=location.hash;
 const [path,query]=panelPath.slice(1).split('?');const parts=path.split('/');
 const filter=new URLSearchParams(query).get('vista');if(['week','late','close','failed'].includes(filter))billTab=filter;
 try{gSel=parts[0]==='empresa'?decodeURIComponent(parts[1]||''):''}catch{gSel=''}
 panelTab=sections.some(x=>x[0]===parts[2])?parts[2]:'resumen';
 if(pending&&panelTab==='cobros'&&gPairs().some(p=>p.o.id===pending.org&&companyKey(p)===gSel))gAsk=pending;
}
const companyKey=p=>p.e?.id||'na:'+p.o.id;
function companies(){
 const pairs=gPairs(),ignored=gIgn();
 const rows=S.empresas.filter(e=>!ignored.has(e.id)&&!ignored.has(e.src)).map(e=>({e,o:pairs.find(p=>p.e?.id===e.id)?.o}));
 return rows.concat(pairs.filter(p=>!p.e)).map(p=>{
  const c=p.o?gCalc(p.o):null;
  return {...p,c,id:companyKey(p),name:p.e?.nombre||p.o.nombre,sector:p.e?rubroDe(p.e):'',shared:p.e?tipoDe(rubroDe(p.e))==='cuentas':!!c?.cms.length};
 });
}
function panelItems(ps){
 const live=ps.flatMap(p=>p.o?gMejoras(p.o,p.c).map(a=>({...a,key:p.id,company:p.name,live:true})):[]);
 const local=alerts().filter(a=>!a.e||ps.some(p=>p.id===a.e)).map(a=>({...a,key:a.e,company:a.e?ename(a.e):'Todas las empresas'}));
 return [...live,...local].sort((a,b)=>LVORD[a.lv]-LVORD[b.lv]);
}
function sectionName(s,p){return s[0]==='cuentas'&&!p.shared?'Ventas y ganancia':s[1]}
function navLink(url,label,icon,count=0,current=false){
 return `<a href="${esc(url)}"${current?' aria-current="page"':''}>${nfIcon(icon)}<span>${esc(label)}</span>${count?`<span class="bd">${count}</span>`:''}</a>`;
}
function renderNavigation(ps,p,items){
 const sectionLink=s=>navLink(companyUrl(p.id,s[0]),sectionName(s,p),s[2],s[0]==='cobros'?p.c?.morosos.length:s[0]==='servicios'?p.c?.sinSaldo.length:0,s[0]===panelTab);
 const heading=t=>`<div class="grp">${esc(t.toUpperCase())}</div>`;
 const general=navLink('#inicio','Inicio','home',0,!p)+navLink('#inicio/alertas','Alertas y mejoras','alert',items.filter(a=>a.lv==='alta').length)+navLink('#proyeccion','Proyección de inversión','chart');
 const oldRoutes=['resumen','movimientos','pendientes','cuentas'].map((id,i)=>navLink('#'+id,['Resumen financiero','Movimientos','Por cobrar y pagar','Cuentas compartidas'][i],'grid')).join('');
 const account=navLink('#ajustes','Ajustes y conexiones','cog');
 const sidebar=p?['Gestión','Dinero','Control'].map(group=>heading(group)+sections.filter(s=>s[3]===group).map(sectionLink).join('')).join(''):
 heading('General')+general+heading('Empresas')+ps.map(x=>navLink(companyUrl(x.id,'resumen'),x.name,'grid',items.filter(a=>a.key===x.id&&a.lv==='alta').length)).join('')+heading('Cuenta')+account+`<details><summary>Más herramientas</summary>${oldRoutes}</details>`;
 $('nf-side').innerHTML=`<div class="logo"><i></i><div>NEXO<small>FINANCE</small></div></div>${p?`<a class="home" href="#inicio">${nfIcon('home')}Todas las empresas</a>`:''}<div class="ebox"><span>${p?'EMPRESA':'VISTA'}</span><b>${esc(p?.name||'Todas las empresas')}</b></div><nav class="nav">${sidebar}</nav><div class="foot">${esc(panelUser?.email||'')}<div>${esc($('state').textContent)}</div>${panelUser?'<button data-old="logout">Salir</button>':''}</div>`;
 $('gsel').innerHTML='<option value="">Todas las empresas</option>'+ps.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');$('gsel').value=p?.id||'';
 $('nf-mobile-menu').innerHTML=general+account+oldRoutes+(panelUser?'<button data-old="logout">Salir</button>':'');$('nf-mobile-menu').hidden=!mobileOpen;
 document.querySelector('[data-panel-menu]').setAttribute('aria-expanded',String(mobileOpen));
 return p?`<nav class="tabsm" aria-label="Secciones de empresa">${sections.map(sectionLink).join('')}</nav>`:'';
}
const emptyPanel=t=>`<p class="empty">${esc(t)}</p>`;
const periodButtons=()=>`<div class="period"><button data-old="prev" aria-label="Mes anterior">‹</button><span>${esc($('plab').textContent)}</span><button data-old="next" aria-label="Mes siguiente">›</button></div>`;
function metric(label,value,note='',tone=''){
 return `<div class="kpi ${tone==='hero'||tone==='bad'?tone:''}"><span>${esc(label)}</span><b class="${tone}">${esc(value)}</b><small>${esc(note)}</small></div>`;
}
function rowsOfItems(items,proposal=false,direct=false){
 if(!items.length)return emptyPanel(proposal?'Sin propuestas pendientes.':'Sin tareas pendientes.');
 return '<div class="card list">'+items.map(a=>{
  const act=a.live?a.ac:null;
  const section=act?.go?sectionFor[act.go]:act?.kind?'cobros':a.lv==='oport'?'mejoras':'historial';
  let url=a.key?companyUrl(a.key,section||'mejoras'):'#alertas',label=act?.go?act.label:'Ver';
  if(act?.href){url=act.href;label=act.label}
  if(!a.live){url=a.target||'#alertas';if(/inversión|invertido|reinvertir|invertir|rentable/i.test(a.t)){url='#proyeccion';label='Ver proyección'}}
  if(a.live&&a.key&&section==='cobros'){
   const filter=act?.kind==='avisar'&&/fall|no sali|no salió/i.test(a.t)?'failed':/cerrar.*acceso/i.test(a.t)?'close':'late';
   url=companyUrl(a.key,'cobros')+'?vista='+filter;
  }
  const button=act?.kind&&direct?`<button class="btn" data-gbulk="${esc(act.kind)}" data-org="${esc(a.org)}" data-ids="${esc(act.ids.join(','))}">${esc(act.label)}</button>`:`<a class="btn" href="${esc(url)}">${esc(label)}</a>`;
  const cat=act?.kind||act?.go==='gmor'||url==='#pendientes'?'Cobros':url==='#proyeccion'?'Inversión':'Ganancia';
  return `<div class="row"><span class="tag ${proposal?'c':a.lv==='alta'?'r':'w'}">${esc(proposal?cat:LVL[a.lv])}</span><div class="t"><b>${esc(a.t)}</b><small>${esc([a.company,a.d,(!a.live&&direct?a.ac:'')].filter(Boolean).join(' · '))}</small></div>${button}</div>`;
 }).join('')+'</div>';
}
function renderTodas(ps,items){
 const current=sums(m=>inPer(m.fecha)),total=sums(m=>m.fecha<=perEnd()),previous=prevPer();
 const before=sums(m=>previous.m===null?m.fecha.startsWith(String(previous.y)+'-'):m.fecha.startsWith(mkey(previous.y,previous.m)));
 const cashNow=cash(),due=AP.filter(p=>p.lado==='cobrar'&&saldo(p)>0).reduce((sum,p)=>sum+pen(saldo(p),p.moneda),0);
 const stats=[metric('Puedes retirar hoy',money(cashNow.ret),'Sin arriesgar la operación','hero'),metric('Ganancia del mes',money(current.ut),[current.ingreso?'Margen '+pct(current.ut/current.ingreso):'',before.ut>0?pct((current.ut-before.ut)/before.ut)+' vs. período anterior':''].filter(Boolean).join(' · '),current.ut<0?'c-n':'c-g'),metric('Ventas del mes',money(current.ingreso),perLabel(),'c-c'),metric('Invertido en total',money(total.inversion),total.inversion?'Recuperado '+pct(Math.max(0,total.ut)/total.inversion)+' · '+money(Math.max(0,total.ut)):''),metric('Caja estimada',money(cashNow.caja),'Por cobrar '+money(due))];
 if(cashNow.pag>0&&cashNow.pag>cashNow.caja)stats.push(metric('Te falta dinero',money(cashNow.pag-cashNow.caja),'Para pagos de los próximos 30 días','bad'));
 const cards=ps.map((p,i)=>{
  const s=p.e?sums(m=>m.empresa===p.id&&inPer(m.fecha)):null,urgent=items.filter(a=>a.lv==='alta'&&a.key===p.id).length;
  const pend=AP.filter(x=>x.empresa===p.id&&x.lado==='cobrar'&&saldo(x)>0);
  const fields=[['Ganancia del mes',s?money(s.ut):'—'],['Ventas',s?money(s.ingreso):'—'],...(p.c?[['Clientes activos',p.c.activos.length],['No pagan',p.c.morosos.length]]:[['Por cobrar',money(pend.reduce((v,x)=>v+pen(saldo(x),x.moneda),0))],['Cobros pendientes',pend.length]])];
  return `<a class="emp ${urgent?'hot':''}" href="${esc(companyUrl(p.id,'resumen'))}"><div class="eh"><span class="av" style="background:${['#38bdf8','#facc15','#86efac','#a78bfa','#f87171'][i%5]}">${esc(p.name.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join(''))}</span><div><b>${esc(p.name)}</b><small>${esc(p.sector||'Sin rubro asignado')}</small></div></div><div class="em">${fields.map(([k,v])=>`<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div><div class="ef"><span class="tag ${urgent?'r':s?.ut<0?'w':'g'}">${urgent?pl(urgent,'urgente'):s?.ut<0?'En pérdida':'Al día'}</span><span class="go">Entrar →</span></div></a>`;
 }).join('');
 const name=panelUser?.user_metadata?.full_name||panelUser?.user_metadata?.name||panelUser?.email?.split('@')[0];
 return `<div class="top"><div><h1>${name?'Hola, '+esc(String(name).split(' ')[0]):'Todas las empresas'}</h1><p class="sub">Resumen de todas tus empresas</p></div>${periodButtons()}</div><div class="kpis">${stats.join('')}</div><h2>Hoy necesitas atender</h2>${rowsOfItems(items.filter(a=>['alta','media'].includes(a.lv)).slice(0,5))}<h2>Tus empresas</h2><div class="emps">${cards||emptyPanel('Agrega tus empresas en Ajustes.')}</div><h2>Mejoras que te propongo</h2>${rowsOfItems(items.filter(a=>a.lv!=='alta').slice(0,3),true)}`;
}
function dataTable(headers,rows,action){
 if(!rows.length)return emptyPanel('Sin registros para esta vista.');
 return `<div class="tw"><table class="gt"><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr>${r.map(v=>`<td>${esc(v??'—')}</td>`).join('')}${action?'<td>'+action(i)+'</td>':''}</tr>`).join('')}</tbody></table></div>`;
}
function clientTable(list){
 return dataTable(['Cliente','Teléfono','Plataforma','Correo','Plan','Precio','Vence','Estado','Último aviso'],list.map(x=>[x.cliente,x.telefono,x.plataforma,x.correo,x.servicio,x.moneda==='USD'?'US$ '+x.p.toFixed(2):money(x.p,true),fmtD(x.vence),x.vencido?'Vencido':x.estado,AVISO[x.ultimo_aviso?.estado]?.[0]]));
}
let collectionMonth='',collectionDay='';
function billing(p){
 const {c,o}=p;
 if(!c)return dataTable(['Cliente','Concepto','Saldo','Vence'],AP.filter(x=>x.empresa===p.id&&x.lado==='cobrar'&&saldo(x)>0).map(x=>[x.contra,x.concepto,money(pen(saldo(x),x.moneda),true),fmtD(x.vence)]));
 const baseDay=G?.hoy||today;
 const month=collectionMonth||baseDay.slice(0,7);
 const [year,monthNumber]=month.split('-').map(Number);
 const monthLabel=MES[monthNumber-1]+' de '+year;
 const active=c.activos.filter(x=>x.vence);
 const removed=c.cli.filter(x=>x.vence&&(x.estado==='por_cerrar'||x.estado==='cerrada'));
 const dueRows=active.filter(x=>x.vence.startsWith(month));
 const recent=active.filter(x=>x.dias!=null&&x.dias>=0&&x.dias<=6);
 const lostOn=date=>removed.filter(x=>x.vence===date);
 const lists={week:recent,late:c.morosos,today:active.filter(x=>x.dias===0),tomorrow:active.filter(x=>x.dias===1),unpaid:[...c.morosos,...c.porCerrar],close:c.porCerrar,failed:c.avisosFallo,month:dueRows,noEmail:active.filter(x=>!x.correo),undated:c.activos.filter(x=>!x.vence),day:[...active.filter(x=>x.vence===collectionDay),...lostOn(collectionDay)]};
 const labels={week:'Próximos 7 días',late:'Vencidos',today:'Vencen hoy',tomorrow:'Vencen mañana',unpaid:'No pagaron',close:'Falta cerrar acceso',failed:'Avisos fallidos',month:'Todo '+MES[monthNumber-1],noEmail:'Sin correo',undated:'Sin fecha',day:fmtD(collectionDay)};
 const hasPrice=x=>x.precio!=null||S.admin?.precios?.[x.id]!=null;
 function total(rows){
  if(rows.some(x=>!hasPrice(x)))return '—';
  const totals=new Map();
  for(const x of rows){const currency=x.moneda||'PEN';totals.set(currency,(totals.get(currency)||0)+x.p)}
  return [...totals].map(([currency,amount])=>currency==='USD'?'US$ '+amount.toFixed(2):money(amount,true)).join(' + ')||money(0,true);
 }
 let original='';
 try{const u=new URL(o.enlace);if(u.origin==='https://app.nexosistem.shop')original=u.origin+u.pathname.replace(/\/$/,'')+'/cobros?mes='+month}catch{}
 const open=(label)=>original?`<a class="cb-link" href="${esc(original)}" target="_blank" rel="noopener">${label} ↗</a>`:'';
 let h='<div class="collections"><div class="cb-stats">'+['late','today','tomorrow','week'].map(key=>`<button data-cb-list="${key}"><small>${labels[key]}</small><b>${lists[key].length}</b><small>${esc(total(lists[key]))}</small></button>`).join('')+'</div>';
 h+=`<section class="cb-panel cb-rem"><div><b>Recordatorios de pago</b><p>Configuración de WhatsApp, horarios y textos de aviso de esta empresa.</p></div>${open('Días y textos en NEXO AUTOMATIC')}</section>`;
 const count=new Date(year,monthNumber,0).getDate(),offset=(new Date(year,monthNumber-1,1).getDay()+6)%7;
 let days='';
 for(let n=1;n<=count;n++){
  const date=month+'-'+pad(n),rows=dueRows.filter(x=>x.vence===date),lost=lostOn(date);
  days+=`<button type="button" class="cb-date" data-cb-day="${date}" aria-label="${n} de ${monthLabel}, ${rows.length} cobros, ${lost.length} no renovaron" aria-pressed="${collectionDay===date}" ${date===baseDay?'aria-current="date"':''} ${n===1?'style="grid-column-start:'+(offset+1)+'"':''}><b>${n}</b>${rows.length?`<strong>${esc(total(rows))}</strong><small>${pl(rows.length,'cliente')}</small>`:''}${lost.length?`<em>${lost.length} no renovaron</em>`:''}</button>`;
 }
 h+=`<section class="cb-panel"><div class="cb-head"><div><h2>${esc(monthLabel)}</h2><p>Por cobrar <b>${esc(total(dueRows))}</b> en ${pl(dueRows.length,'cobro')} · Ganancia y margen: —</p></div><div><button data-cb-month="-1" aria-label="Mes anterior">‹</button> <button data-cb-month="today">Hoy</button> <button data-cb-month="1" aria-label="Mes siguiente">›</button></div></div><div class="cb-grid">${['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(x=>'<span>'+x+'</span>').join('')}${days}</div><p class="cb-note">Elige un día para ver sus clientes. «No renovaron» indica los accesos retirados de Cobros.</p></section>`;
 const tabs=['week','late','unpaid','close','failed','noEmail','month',...(lists.undated.length?['undated']:[]),...(['today','tomorrow','day'].includes(billTab)?[billTab]:[])];
 h+='<div id="cb-results" class="chips">'+tabs.map(key=>`<button class="chip" data-bill="${key}" aria-pressed="${key===billTab}">${esc(labels[key])} · ${lists[key].length}</button>`).join('')+'</div>';
 const late=()=>renderMorosos(o,{...c,porCerrar:[]});
 const closing=()=>{if(!c.porCerrar.length)return emptyPanel('No quedan accesos por cerrar.');const block=renderMorosos(o,{...c,morosos:[]});return '<section class="card pad">'+block.slice(block.indexOf('<h4'))};
 if(billTab==='late')h+=late();
 else if(billTab==='close')h+=closing();
 else if(billTab==='unpaid')h+=late()+closing();
 else{
  const list=lists[billTab]||recent;
  h+=dataTable(['Cliente','Teléfono','Plataforma','Correo','Vence','Monto','Estado','Acción'],list.map(x=>[x.cliente,x.telefono,x.plataforma,x.correo,fmtD(x.vence),total([x]),x.vencido?'Vencido':x.estado]),i=>list[i].estado==='activa'?`<button data-gact="avisar" data-org="${esc(o.id)}" data-id="${esc(list[i].id)}">Avisar</button>`:'—');
 }
 return h+open('Abrir Cobros original')+'</div>';
}
function renderEmpresa(p,items){
 const {c,o,e}=p,s=e?sums(m=>m.empresa===p.id&&inPer(m.fecha)):null;
 const current=sections.find(x=>x[0]===panelTab),title=panelTab==='resumen'?p.name:sectionName(current,p);
 let h=`<nav class="crumb" aria-label="Ruta"><a href="#inicio">${nfIcon('home')} Todas las empresas</a> › <a href="${esc(companyUrl(p.id,'resumen'))}">${esc(p.name)}</a>${panelTab!=='resumen'?' › <a aria-current="page" href="'+esc(companyUrl(p.id,panelTab))+'">'+esc(title)+'</a>':''}</nav><div class="top"><div><h1>${esc(title)}</h1><p class="sub">${esc(panelTab==='resumen'?[p.sector,perLabel()].filter(Boolean).join(' · '):current[4])}</p></div>${['resumen','calendario','cuentas'].includes(panelTab)?periodButtons():''}</div>`;
 if(!e&&o)h+=`<p><button data-gadd="${esc(o.id)}">Agregar a mis empresas</button> <button data-gign="${esc(o.id)}">No mostrar nunca</button></p>`;
 const missing=emptyPanel('Sin información de gestión para esta empresa.');
 switch(panelTab){
 case 'resumen':{
  const d=c?distribution(o,c):null;
  if(c?.sinSaldo.length)h+=`<div class="banner r"><b>WhatsApp detenido</b> YCloud sin saldo. Los avisos y las respuestas no salen. <a class="btn" href="${esc(companyUrl(p.id,'servicios'))}">Ver números</a></div>`;
  h+='<div class="kpis">'+[metric('Ganancia del mes',s?money(s.ut):'—',s?.ingreso?'Margen '+pct(s.ut/s.ingreso):'',s?.ut<0?'c-n':'c-g'),metric('Ventas del mes',s?money(s.ingreso):'—',perLabel(),'c-c'),metric('Clientes vencidos',c?c.morosos.length+' · '+money(c.T.deuda):'—','',c?.morosos.length?'bad':''),metric('Costo de cuentas',c?money(c.T.costo):'—',c?.T.sinCosto?'Faltan costos':'Al mes'),metric('Puedes gastar',d?money(d.gastar):'—',d?.last?'Tras pagar el día '+d.last:'','hero')].join('')+'</div>';
  h+='<div class="grid2"><section><h2>Lo urgente</h2>'+rowsOfItems(items.filter(a=>a.lv==='alta'||a.lv==='media').slice(0,5))+'</section><section><h2>Tu dinero este mes</h2><div class="card pad">'+(d?[['Separa sí o sí',d.separa],['Deja como fondo',d.fondo],['Puedes gastar',d.gastar]].map(([k,v],i)=>`<div class="nf-pair"><span class="${['c-w','c-c','c-g'][i]}">${i+1} · ${k}</span><b>${esc(money(v))}</b></div>`).join('')+'<small>Pagos del mes: '+(d.days.map(day=>(day?'Día '+day:'Sin día')+' · '+money(d.byDay[day].v)).join(' / ')||'Sin fechas registradas')+'</small>':missing)+'</div></section></div>';
  const info={cobros:c&&pl(c.morosos.length,'vencido'),cuentas:c&&pl(c.cms.length,'cuenta'),clientes:c&&pl(c.activos.length,'activo'),servicios:o&&pl(o.numeros.length,'número'),mejoras:pl(items.length,'propuesta')};
  return h+'<h2>Ir a</h2><div class="short">'+sections.slice(1).map(x=>`<a class="sc" href="${esc(companyUrl(p.id,x[0]))}"><span class="ib">${nfIcon(x[2])}</span><div><b>${esc(sectionName(x,p))}</b><small>${esc(info[x[0]]||x[4])}</small></div></a>`).join('')+'</div>';}
 case 'cobros':return h+billing(p);
 case 'clientes':return h+(c?(p.shared||c.cms.length||o.plataformas.length?sharedDirectory(p):clientTable(c.cli)):missing);
 case 'cuentas':if(p.shared&&!c){
  const platforms=S.plats.filter(x=>x.empresa===p.id);
  return h+dataTable(['Plataforma','Cuentas','Cupos libres','Costo mensual','Ventas','Ganancia'],platforms.map(x=>{const k=platM(x);return [x.nombre,x.cuentas,k.libres,money(k.cost),money(k.ing),money(k.ut)]}))+'<a class="btn" href="#cuentas">Editar cuentas compartidas</a>';
 }
 return h+(c&&(p.shared||c.cms.length)?renderCuentas(o,c):dataTable(['Categoría','Tipo','Monto','Fecha'],AM.filter(m=>m.empresa===p.id&&inPer(m.fecha)).map(m=>[m.categoria,TIP[m.tipo],money(mpen(m),true),fmtD(m.fecha)])));
 case 'dinero':return h+(c?renderDinero(o,c):missing);
 case 'calendario':return h+renderCal(o,c,e);
 case 'servicios':return h+renderNumeros(o,e);
 case 'historial':return h+renderHist(o,c,e);
 case 'mejoras':return h+rowsOfItems(items,true,true);
 }
}
function renderAdmin(){
 if(!G_INIT||!document.body.classList.contains('nf-active'))return;
 resetPanel();
 const box=$('gview'),focus=document.activeElement;
 if(box.contains(focus)&&focus.matches('[data-gcost],[data-gcmon],[data-gprice],[data-gsave] :is(input,select,textarea),[data-gotros],[data-gfondo]'))return;
 const ps=companies(),p=ps.find(x=>x.id===gSel),items=panelItems(ps);
 const tabs=renderNavigation(ps,p,items);
 box.innerHTML=tabs+(panelPath==='#inicio/alertas'?'<a href="#inicio">⌂ Todas las empresas</a><h1>Alertas y mejoras</h1>'+rowsOfItems(items):p?renderEmpresa(p,items.filter(a=>a.key===p.id)):gSel?'<h1>Empresa no disponible</h1><a href="#inicio">Volver a todas las empresas</a>':renderTodas(ps,items));
 box.insertAdjacentHTML('beforeend','<button type="button" hidden data-gref aria-label="Actualizar gestión"></button>');
 if(mode==='demo')box.insertAdjacentHTML('afterbegin','<div class="banner w">Datos de ejemplo del modo demostración. <button class="btn" data-old="start">Empezar con mis datos</button></div>');
 $('gstat').innerHTML=saveTo==='sb'?(gLoading?'Actualizando gestión…':gErr?esc(gErr):gAt?'Gestión actualizada '+esc(ago(gAt)):'')+' <button class="mini" data-panel-refresh>Actualizar</button> '+(!gConn?'<a href="#ajustes">Ajustes y conexiones</a>':''):'';
 if(p||panelPath==='#inicio/alertas')decorateTables();
}
function renderMorosos(o,c){
 const can=gChk;const sel=c.morosos.filter(x=>can.has(x.id));
 let h=`<section class="card gsec" id="gmor"><h3>Usan la cuenta y no pagan</h3><p class="d" style="margin:0 0 10px">Clientes con la cuenta activa y la fecha de pago vencida. Marca a quién avisar o sacar: los que sí pagan no cambian.</p>`;
 if(!c.morosos.length)h+='<p class="empty">Nadie vencido. Todos están al día.</p>';
 else{h+=`<div class="tw"><table class="gt stack"><thead><tr><th><input type="checkbox" data-gall="${esc(o.id)}" aria-label="Elegir a todos"${sel.length===c.morosos.length?' checked':''}> Cliente</th><th>Teléfono</th><th>Cuenta que ocupa</th><th>Debe</th><th>Venció</th><th>Aviso de cobro</th><th></th></tr></thead><tbody>`+
  c.morosos.map(x=>`<tr><td data-l=""><label class="gpick2"><input type="checkbox" data-gchk="${esc(x.id)}"${can.has(x.id)?' checked':''}> <b>${esc(x.cliente)}</b></label></td><td data-l="Teléfono">${x.telefono?`<a href="https://wa.me/${esc(String(x.telefono).replace(/\D/g,''))}" target="_blank" rel="noopener">${esc(x.telefono)}</a>`:'<span class="d">—</span>'}</td><td data-l="Cuenta">${esc(x.plataforma)}${x.correo?`<div class="d">${esc(x.correo)}</div>`:''}</td><td class="num" data-l="Debe">${esc(x.moneda==='USD'?'US$ '+x.p.toFixed(2):money(x.p,true))}</td><td class="neg" data-l="Venció">hace ${pl(-x.dias,'día')}</td><td data-l="Aviso">${avisoTxt(x.ultimo_aviso,x.avisos)}</td><td class="acts" data-l=""><button type="button" class="mini" data-gact="avisar" data-org="${esc(o.id)}" data-id="${esc(x.id)}">Recordar</button></td></tr>`).join('')+'</tbody></table></div>';
  h+=`<div class="gbar"><span>${sel.length?`${pl(sel.length,'elegido')}: se liberan ${pl(sel.length,'cupo')}`:'Elige a quién avisar o sacar'}</span><button type="button" class="mini" data-gbulk="avisar" data-org="${esc(o.id)}" data-ids="${esc(sel.map(x=>x.id).join(','))}"${sel.length?'':' disabled'}>Enviar aviso de cobro</button><button type="button" class="mini danger" data-gbulk="no_renovara" data-org="${esc(o.id)}" data-ids="${esc(sel.map(x=>x.id).join(','))}"${sel.length?'':' disabled'}>Sacar de Cobros y liberar cupos</button></div>`}
 if(gAsk&&gAsk.org===o.id)h+=`<div class="gask" role="alertdialog" aria-label="Confirmar"><p><b>¿Sacar de Cobros a ${pl(gAsk.ids.length,'cliente')}?</b> ${esc(gAsk.names)}. Dejan de recibir avisos y su cupo queda libre. Nada se borra; se puede deshacer en Cobros de NEXO AUTOMATIC.</p><button type="button" class="mini danger" data-gyes>Sí, sacar</button> <button type="button" class="mini" data-gno>No</button></div>`;
 if(c.porCerrar.length){
  const byCorreo={};for(const x of c.porCerrar)(byCorreo[x.correo||'—']||=[]).push(x);
  h+=`<h4 style="margin:22px 0 6px">Falta cerrar su acceso (${c.porCerrar.length})</h4><p class="d" style="margin:0 0 8px">Ya salieron de Cobros. Cambia la clave de la cuenta, envía la nueva solo a los que se quedan y marca «Acceso cerrado».</p>`;
  for(const [correo,l] of Object.entries(byCorreo)){const quedan=c.activos.filter(a=>a.aldia&&a.correo&&a.correo===correo),deben=c.activos.filter(a=>a.vencido&&a.correo&&a.correo===correo);
   h+=`<div class="gpc"><div><b>${esc(l[0].plataforma)} · ${esc(correo)}</b><div class="d">Salen: ${esc(l.map(x=>x.cliente).join(', '))}. ${quedan.length?`Se quedan y reciben la nueva clave: ${esc(quedan.map(x=>`${x.cliente}${x.telefono?' ('+x.telefono+')':''}`).join(', '))}.`:'Nadie al día usa esta cuenta.'}${deben.length?` Ojo: ${esc(deben.map(x=>x.cliente).join(', '))} también ${deben.length===1?'debe':'deben'}.`:''}</div></div><div class="gbt">${l.map(x=>`<button type="button" class="mini" data-gact="acceso_cerrado" data-org="${esc(o.id)}" data-id="${esc(x.id)}">Acceso cerrado: ${esc(x.cliente.split(' ')[0])}</button>`).join('')}</div></div>`}}
 return h+'</section>';
}
function renderCuentas(o,c){
 const A=S.admin||{};const canKey=(G.puede_ver_claves||[]).includes(o.id);
 let h=`<section class="card gsec" id="gcm"><h3>Ganancia por cuenta</h3><p class="d" style="margin:0 0 10px">El costo viene de NEXO AUTOMATIC; escríbelo aquí si falta o cambió. «Le vendo a» es el precio mensual de cada cliente según su plan. Dólares a S/ ${esc(String(tc()))}.</p>`;
 if(!c.cms.length)return h+'<p class="empty">No hay cuentas madre registradas en NEXO AUTOMATIC.</p></section>';
 h+=`<div class="tw"><table class="gt"><thead><tr><th>Cuenta</th><th>Clave</th><th>Compré a</th><th>Cupos</th><th>Cobro al día</th><th>Ganas hoy</th><th>Si todos pagan</th><th></th></tr></thead><tbody>`;
 for(const m of c.cms){const open=!!gOpen[m.id];const ov=(A.costos||{})[m.id];const k=gKey[m.id];
  h+=`<tr><td><b>${esc(m.plataforma)}</b><div class="d">${esc(m.correo)}${m.dia_pago?` · pagas el ${m.dia_pago}`:''}${m.en_pausa?' · en pausa':''}</div></td>
  <td>${m.tiene_clave?(k?`<code>${esc(k)}</code> <button type="button" class="mini" data-gkey-hide="${esc(m.id)}">Ocultar</button>`:canKey?`<button type="button" class="mini" data-gkey="${esc(m.id)}" data-org="${esc(o.id)}">Ver clave</button>`:'<span class="d">solo el propietario</span>'):'<span class="d">sin clave</span>'}</td>
  <td><div class="gcost"><select data-gcmon="${esc(m.id)}" aria-label="Moneda"><option value="PEN"${m.mon!=='USD'?' selected':''}>S/</option><option value="USD"${m.mon==='USD'?' selected':''}>US$</option></select><input type="number" min="0" step="0.01" inputmode="decimal" data-gcost="${esc(m.id)}" value="${m.costo==null?'':esc(String(m.costo))}" placeholder="costo" aria-label="Costo de ${esc(m.correo)}"></div>${ov?'<span class="d">cambiado aquí</span>':''}</td>
  <td class="${m.deben?'neg':''}">${m.act.length}${m.cap?` de ${m.cap}`:''}${m.deben?` · ${m.deben} no paga${m.deben>1?'n':''}`:''}</td>
  <td class="num">${esc(money(m.cobrado,true))}</td><td class="num"><b class="${m.gana==null?'':m.gana<0?'neg':'pos'}">${m.gana==null?'—':esc(money(m.gana,true))}</b></td><td class="num d">${m.ganaFull==null?'—':esc(money(m.ganaFull,true))}</td>
  <td class="acts"><button type="button" class="mini" data-gopen="${esc(m.id)}" aria-expanded="${open}">${open?'Ocultar clientes':`Ver ${pl(m.de.length,'cliente')}`}</button></td></tr>`;
  if(open)h+=`<tr class="gsub"><td colspan="8">${m.de.length?`<table><thead><tr><th>Cliente</th><th>Teléfono</th><th>Plan</th><th>Le vendo a</th><th>Vence</th><th>Estado</th></tr></thead><tbody>${m.de.map(x=>`<tr><td>${esc(x.cliente)}</td><td>${esc(x.telefono||'—')}</td><td>${esc(x.servicio)}${x.ciclo_meses>1?` · cada ${x.ciclo_meses} meses`:''}</td><td><input type="number" min="0" step="0.5" inputmode="decimal" data-gprice="${esc(x.id)}" value="${esc(String(x.p))}" aria-label="Precio de ${esc(x.cliente)}" style="width:7em;min-height:36px"> <span class="d">${x.moneda==='USD'?'US$':'S/'}</span></td><td>${esc(fmtD(x.vence))}</td><td>${x.estado==='por_cerrar'?'<span class="tag wr">Falta cerrar</span>':x.vencido?'<span class="tag bad">No pagó</span>':'<span class="tag ok">Al día</span>'}</td></tr>`).join('')}</tbody></table>`:'<p class="d">Nadie usa esta cuenta.</p>'}</td></tr>`}
 h+=`</tbody><tfoot><tr><td>Total · ${pl(c.cms.length,'cuenta')}</td><td></td><td class="num">${esc(money(c.T.costo,true))}</td><td>${c.T.libres} libres</td><td class="num">${esc(money(c.cms.reduce((a,m)=>a+m.cobrado,0),true))}</td><td class="num"><b>${esc(money(c.cms.reduce((a,m)=>a+(m.gana||0),0),true))}</b></td><td class="num d">${esc(money(c.cms.reduce((a,m)=>a+(m.ganaFull||0),0),true))}</td><td></td></tr></tfoot></table></div>`;
 if(c.sueltos.length)h+=`<p class="d" style="margin-top:8px">${pl(c.sueltos.length,'cliente')} activos no tienen cuenta madre asignada (${esc(c.sueltos.slice(0,5).map(x=>x.cliente).join(', '))}${c.sueltos.length>5?'…':''}). Asígnalos en Cuentas compartidas de NEXO AUTOMATIC para que su ganancia cuente aquí.</p>`;
 return h+'</section>';
}
function distribution(o,c){
 const A=S.admin||{};const otros=num((A.otros||{})[o.id]);const pctv=Math.min(100,Math.max(0,A.fondo==null?20:num(A.fondo)));
 const separa=c.T.costo+otros,neto=c.T.cobrado-separa,fondo=neto>0?neto*pctv/100:0,gastar=neto>0?neto-fondo:0;
 const byDay={};for(const m of c.cms){if(m.cpen==null)continue;const d=m.dia_pago||0;(byDay[d]||={n:[],v:0});byDay[d].n.push(m.plataforma);byDay[d].v+=m.cpen}
 const days=Object.keys(byDay).map(Number).sort((a,b)=>a-b);const last=days.filter(Boolean).pop();
 return {otros,pctv,separa,neto,fondo,gastar,byDay,days,last};
}
function renderDinero(o,c){
 const {otros,pctv,separa,neto,fondo,gastar,byDay,days,last}=distribution(o,c);
 return`<section class="gsec" id="gdin"><h3>Tu dinero de ${esc(o.nombre)} este mes</h3><p class="d" style="margin:0 0 12px">De lo que cobras a clientes al día (${esc(money(c.T.cobrado))} al mes): primero lo que debes pagar, luego un fondo que no se toca, y recién lo que queda se gasta.</p><div class="g3">
 <div class="card gy"><span class="gl">1 · Separa sí o sí</span><b class="gb">${esc(money(separa))}</b><span class="d">cuentas madre y otros fijos</span>${days.map(d=>`<div class="gli"><span><b>${d?`día ${d}`:'sin día'}</b> <span class="d">${esc([...new Set(byDay[d].n)].join(', '))}</span></span><span class="num">${esc(money(byDay[d].v))}</span></div>`).join('')}<label class="gli" style="font-weight:500">YCloud y otros fijos al mes (S/)<input type="number" min="0" step="1" data-gotros="${esc(o.id)}" value="${otros||''}" placeholder="0" style="width:6.5em;min-height:36px"></label></div>
 <div class="card gc"><span class="gl">2 · Deja como fondo</span><b class="gb">${esc(money(fondo))}</b><p class="d">No lo toques: cubre un mes flojo, una cuenta que se cae o clientes que se atrasan.</p><label class="gli" style="font-weight:500">Guardar % de la ganancia<input type="number" min="0" max="100" step="5" data-gfondo value="${pctv}" style="width:5.5em;min-height:36px"></label></div>
 <div class="card gg"><span class="gl">3 · Puedes gastar o retirar</span><b class="gb pos">${esc(money(gastar))}</b><p class="d">${neto>0?(last?`Desde el día ${last}, cuando ya pagaste la última cuenta madre del mes. Antes de esa fecha, no lo gastes.`:'Después de pagar tus cuentas madre del mes.'):'Este mes todavía no: lo que cobras no cubre los pagos. Primero cobra a los que deben.'}</p>${c.T.deuda>0?`<p class="gwarn2">Si cobras a los ${c.morosos.length} que deben: ${esc(money(c.T.deuda))} más.</p>`:''}</div></div></section>`;
}
function renderNumeros(o,e){
 const A=S.admin||{};const sv=A.servicios||{};const key=o?o.id:(e?e.id:'');const extra=(A.extra||{})[key]||[];
 const rows=[...(o?o.numeros.map(n=>({k:'n:'+n.id,servicio:`WhatsApp ${n.rol==='support'?'soporte':n.rol==='sales'?'ventas':n.nombre}`,cuenta:n.numero||n.nombre,estado:n.sin_saldo?['Sin saldo','bad']:n.estado==='active'||n.estado==='connected'?['Activo','ok']:[n.estado||'—',''],calidad:n.calidad,error:n.ultimo_error,auto:true})):[]),...extra.map(x=>({k:'x:'+x.id,servicio:x.servicio,cuenta:x.cuenta,estado:null,auto:false}))];
 let h=`<section class="card gsec" id="gnum"><h3>Números y servicios</h3><p class="d" style="margin:0 0 10px">Con qué correo se registró cada número o servicio (YCloud, Meta, Anthropic…), si está pagado y cuándo toca pagar. Los números y su estado vienen de NEXO AUTOMATIC; los correos y fechas los anotas tú.</p>`;
 if(rows.length){h+=`<div class="tw"><table class="gt"><thead><tr><th>Servicio</th><th>Número o cuenta</th><th>Registrado con</th><th>Estado</th><th>Último pago</th><th>Próximo pago</th><th></th></tr></thead><tbody>`;
  for(const r of rows){const d=sv[r.k]||{};const ed=gEdit===r.k;
   if(ed)h+=`<tr class="gsub"><td colspan="7"><form class="gedit" data-gsave="${esc(r.k)}"><b>${esc(r.servicio)} · ${esc(r.cuenta||'')}</b>${r.auto?'':`<label>Servicio<input name="servicio" value="${esc(r.servicio||'')}" maxlength="60"></label><label>Número o cuenta<input name="cuenta" value="${esc(r.cuenta||'')}" maxlength="80"></label>`}<label>Correo en YCloud / proveedor<input name="c1" type="email" value="${esc(d.c1||'')}" maxlength="120"></label><label>Correo en Meta / otro<input name="c2" type="email" value="${esc(d.c2||'')}" maxlength="120"></label><label>Último pago<input name="up" type="date" value="${esc(d.up||'')}"></label><label>Monto<input name="um" type="number" min="0" step="0.01" value="${esc(d.um||'')}"></label><label>Próximo pago<input name="pp" type="date" value="${esc(d.pp||'')}"></label><label>Nota<input name="nota" value="${esc(d.nota||'')}" maxlength="140"></label><div class="gbt"><button class="mini pri" type="submit">Guardar</button><button class="mini" type="button" data-gcancel>Cancelar</button>${r.auto?'':`<button class="mini danger" type="button" data-gdelx="${esc(r.k)}">Quitar</button>`}</div></form></td></tr>`;
   else{const venc=d.pp&&daysTo(d.pp)<=3;h+=`<tr><td><b>${esc(r.servicio)}</b></td><td>${esc(r.cuenta||'—')}</td><td>${d.c1||d.c2?`${esc(d.c1||'')}${d.c2?`<div class="d">${esc(d.c2)}</div>`:''}`:'<span class="d">sin anotar</span>'}</td><td>${r.estado?`<span class="tag ${r.estado[1]}">${esc(r.estado[0])}</span>`:''}${r.calidad?` <span class="d">calidad ${esc(String(r.calidad).toLowerCase())}</span>`:''}${r.error&&r.estado?.[1]==='bad'?`<div class="d">${esc(r.error)}</div>`:''}</td><td>${d.up?`${esc(fmtD(d.up))}${d.um?` · ${esc(money(num(d.um),true))}`:''}`:'<span class="d">—</span>'}</td><td class="${venc?'neg':''}">${d.pp?esc(fmtD(d.pp)):'<span class="d">—</span>'}</td><td class="acts"><button type="button" class="mini" data-gedit="${esc(r.k)}">Editar</button></td></tr>`}}
  h+='</tbody></table></div>'}
 else h+='<p class="empty">Sin números ni servicios anotados.</p>';
 return h+`<button type="button" class="mini" style="margin-top:10px" data-gaddsv="${esc(key)}">Agregar servicio (Claude, dominio, YCloud…)</button></section>`;
}
function renderCal(o,c,e){
 const y=per.y,m=per.m===null?now.getMonth():per.m;const key=mkey(y,m);const first=new Date(y,m,1);const lead=(first.getDay()+6)%7;const nd=new Date(y,m+1,0).getDate();
 const ev={};const add=(d,t,cl)=>{(ev[d]||=[]).push([t,cl])};
 if(c){const byDay={};for(const x of c.cli){if(!x.vence||!x.vence.startsWith(key)||(x.estado!=='activa'))continue;const d=+x.vence.slice(8);const b=(byDay[d]||={n:0,v:0,mal:0});b.n++;b.v+=x.mes;if(x.vencido)b.mal++}
  for(const [d,b] of Object.entries(byDay)){if(b.mal)add(+d,`${b.mal} no pagaron`,'mal');if(b.n-b.mal)add(+d,`${pl(b.n-b.mal,'cobro')} · ${money(b.v)}`,`${key}-${pad(+d)}`<today?'ok':'cob')}
  for(const x of c.cms)if(x.dia_pago&&x.dia_pago<=nd)add(x.dia_pago,`Pagar ${x.plataforma}${x.cpen!=null?' · '+money(x.cpen):''}`,'pag');
  for(const x of o.cobros)if(x.estado==='pendiente'&&x.vence?.startsWith(key))add(+x.vence.slice(8),`${x.cliente}: ${money(x.monto)}`,x.dias<0?'mal':'cob')}
 if(e){for(const p of S.pend)if(p.empresa===e.id&&saldo(p)>0&&p.vence.startsWith(key))add(+p.vence.slice(8),`${p.lado==='cobrar'?'Cobrar':'Pagar'} ${p.contra||p.concepto}`,p.lado==='cobrar'?(daysTo(p.vence)<0?'mal':'cob'):'pag');
  if(!c)for(const p of S.plats)if(p.empresa===e.id&&p.renueva&&p.renueva<=nd)add(p.renueva,`Renovar ${p.nombre}`,'pag')}
 const AD=S.admin||{};const sv=AD.servicios||{};for(const [k,d] of Object.entries(sv))if(d.pp&&d.pp.startsWith(key)&&(k.startsWith('n:')?o&&o.numeros.some(n=>'n:'+n.id===k):((AD.extra||{})[o?o.id:e?.id]||[]).some(x=>'x:'+x.id===k)))add(+d.pp.slice(8),`Pagar ${d.nota||'servicio'}`,'pag');
 let cells='';for(let i=0;i<lead;i++)cells+='<div class="cd e"></div>';
 for(let d=1;d<=nd;d++){const td=key===today.slice(0,7)&&d===now.getDate();const l=ev[d]||[];cells+=`<div class="cd${td?' td':''}"><span class="cn">${d}</span>${l.slice(0,3).map(([t,cl])=>`<span class="ce ${cl}">${esc(t)}</span>`).join('')}${l.length>3?`<details><summary>Ver ${l.length-3} más</summary>${l.slice(3).map(([t,cl])=>`<span class="ce ${cl}">${esc(t)}</span>`).join('')}</details>`:''}</div>`}
 return`<section class="card gsec" id="gcal"><div class="gch"><h3>Calendario de ${esc(MES[m])}</h3><div class="leg2"><span><i class="cob"></i>Cobras a clientes</span><span><i class="pag"></i>Pagas</span><span><i class="mal"></i>No pagaron</span><span><i class="ok"></i>Cobrado</span></div></div><p class="d" style="margin:0 0 8px">Cambia el mes con las flechas de arriba.</p>${!Object.keys(ev).length?emptyPanel('Sin cobros ni pagos programados este mes.'):''}<div class="tw"><div class="cal"><div class="cw">Lun</div><div class="cw">Mar</div><div class="cw">Mié</div><div class="cw">Jue</div><div class="cw">Vie</div><div class="cw">Sáb</div><div class="cw">Dom</div>${cells}</div></div></section>`;
}
function renderHist(o,c,e){
 const L=[];
 if(e)for(const m of S.movs.filter(x=>x.empresa===e.id))L.push({f:m.fecha,t:TIP[m.tipo],cl:m.tipo==='ingreso'?'ok':m.tipo==='gasto'?'pag':'',d:m.categoria+(m.nota?' · '+m.nota:''),v:(m.tipo==='gasto'||m.tipo==='retiro'?'−':'+')+(m.moneda==='USD'?'US$ '+m.monto.toFixed(2):money(m.monto,true)),src:'Registrado por ti'});
 if(c){for(const x of c.cli){if(x.acceso_cerrado)L.push({f:x.acceso_cerrado.slice(0,10),t:'Acceso cerrado',cl:'mal',d:`${x.cliente} · ${x.plataforma}${x.correo?' · '+x.correo:''}`,v:'',src:'NEXO AUTOMATIC'});
   if(x.dejo_de_renovar)L.push({f:x.dejo_de_renovar.slice(0,10),t:'Salió de Cobros',cl:'pag',d:`${x.cliente} · ${x.plataforma}`,v:'',src:'NEXO AUTOMATIC'});
   if(x.ultimo_aviso)L.push({f:String(x.ultimo_aviso.fecha).slice(0,10),t:'Aviso de cobro',cl:x.ultimo_aviso.estado==='fallo'?'mal':'cob',d:`${x.cliente}: ${(AVISO[x.ultimo_aviso.estado]||['—'])[0]}${x.ultimo_aviso.sin_saldo?' (YCloud sin saldo)':''}`,v:'',src:'NEXO AUTOMATIC'})}
  for(const x of o.cobros)if(x.pagado_el)L.push({f:x.pagado_el.slice(0,10),t:'Cobro pagado',cl:'ok',d:`${x.cliente} · ${x.concepto}`,v:'+'+money(x.monto,true),src:'NEXO AUTOMATIC'})}
 L.sort((a,b)=>b.f.localeCompare(a.f));
 return`<section class="card gsec" id="ghis"><h3>Historial</h3>${L.length?`<div class="tw"><table class="gt"><thead><tr><th>Fecha</th><th>Qué pasó</th><th>Detalle</th><th>Monto</th><th>Origen</th></tr></thead><tbody>${L.map(r=>`<tr data-date="${esc(r.f)}"><td>${esc(fmtD(r.f))}</td><td><span class="ce ${r.cl}" style="display:inline-block">${esc(r.t)}</span></td><td>${esc(r.d)}</td><td class="num">${esc(r.v)}</td><td class="d">${esc(r.src)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="empty">Sin historial todavía.</p>'}</section>`;
}

/* ---------- acciones ---------- */
async function gDo(org,kind,ids){
 if(gBusy||!ids.length)return;gBusy=true;let ok=0,fail=[];const pairs=gPairs();const o=pairs.find(p=>p.o.id===org)?.o;
 toast(`Enviando a NEXO AUTOMATIC (${ids.length})…`);
 for(const id of ids){try{const r=await bridge({op:'accion',empresa:org,cuenta:id,accion:kind});if(r.ok)ok++;else fail.push(r.error||'No se pudo.')}catch(e){fail.push(e.message);if(e.status===501)break}}
 gBusy=false;gChk.clear();
 const what={avisar:'avisos enviados',no_renovara:'sacados de Cobros',acceso_cerrado:'accesos marcados como cerrados',reabrir:'accesos reabiertos'}[kind];
 toast(fail.length?`${ok} ${what}. ${fail.length} no: ${fail[0]}`:`Listo: ${ok} ${what}.`);
 if(o)loadGestion(true);
}
async function gSaveAdmin(msg){try{await putAdj();if(msg)toast(msg)}catch(e){fail(e)}}
function gScroll(id){const url=companyUrl(gSel, sectionFor[id]||'resumen');if(location.hash!==url)location.hash=url}
$('gsel').addEventListener('change',()=>location.hash=$('gsel').value?companyUrl($('gsel').value,'resumen'):'#inicio');
$('gview').addEventListener('change',async ev=>{const t=ev.target;
 if(t.matches('[data-gchk]')){t.checked?gChk.add(t.dataset.gchk):gChk.delete(t.dataset.gchk);renderAdmin();[...$('gview').querySelectorAll('[data-gchk]')].find(b=>b.dataset.gchk===t.dataset.gchk)?.focus();return}
 if(t.matches('[data-gall]')){for(const box of $('gview').querySelectorAll('tr:not([hidden]) [data-gchk]')){if(t.checked)gChk.add(box.dataset.gchk);else gChk.delete(box.dataset.gchk)}renderAdmin();return}
 if(!t.matches('[data-gcost],[data-gcmon],[data-gprice],[data-gotros],[data-gfondo]')||!needReal())return;S.admin=S.admin||{};
 if(t.matches('[data-gcost]')||t.matches('[data-gcmon]')){const id=t.dataset.gcost||t.dataset.gcmon;const row=t.closest('td');const v=row.querySelector('[data-gcost]').value.trim(),mon=row.querySelector('[data-gcmon]').value;S.admin.costos={...(S.admin.costos||{}),[id]:v===''?{moneda:mon}:{costo:Math.max(0,num(v)),moneda:mon}};t.blur();await gSaveAdmin('Costo guardado.');return}
 if(t.matches('[data-gprice]')){const v=t.value.trim();const pr={...(S.admin.precios||{})};if(v==='')delete pr[t.dataset.gprice];else pr[t.dataset.gprice]=Math.max(0,num(v));S.admin.precios=pr;t.blur();await gSaveAdmin('Precio guardado.');return}
 if(t.matches('[data-gotros]')){S.admin.otros={...(S.admin.otros||{}),[t.dataset.gotros]:Math.max(0,num(t.value))};t.blur();await gSaveAdmin();return}
 if(t.matches('[data-gfondo]')){S.admin.fondo=Math.min(100,Math.max(0,num(t.value)));t.blur();await gSaveAdmin();return}
});
$('gview').addEventListener('submit',async ev=>{const f=ev.target.closest('[data-gsave]');if(!f)return;ev.preventDefault();if(!needReal())return;const k=f.dataset.gsave;const fd=new FormData(f);const g=n=>String(fd.get(n)||'').trim();
 S.admin=S.admin||{};S.admin.servicios={...(S.admin.servicios||{}),[k]:{c1:g('c1').slice(0,120),c2:g('c2').slice(0,120),up:okDate(g('up'))?g('up'):'',um:g('um'),pp:okDate(g('pp'))?g('pp'):'',nota:g('nota').slice(0,140)}};
 if(k.startsWith('x:')){const ex=S.admin.extra||{};for(const key of Object.keys(ex))ex[key]=ex[key].map(x=>'x:'+x.id===k?{...x,servicio:g('servicio').slice(0,60)||x.servicio,cuenta:g('cuenta').slice(0,80)}:x);S.admin.extra=ex}
 gEdit=null;document.activeElement?.blur();await gSaveAdmin('Guardado.');render()});
$('gview').addEventListener('click',async ev=>{const b=ev.target.closest('button,a[data-ggo]');if(!b)return;const d=b.dataset;
 if('gref' in d){loadGestion();return}
 if(d.ggo){ev.preventDefault();gScroll(d.ggo);return}
 if(d.gpick){location.hash=companyUrl(d.gpick,'resumen');return}
 if(d.gopen){gOpen[d.gopen]=!gOpen[d.gopen];renderAdmin();return}
 if(d.gact){if(!needReal())return;gDo(d.org,d.gact,[d.id]);return}
 if(d.gbulk){if(!needReal())return;const ids=(d.ids||'').split(',').filter(Boolean);if(!ids.length)return;
  if(d.gbulk==='no_renovara'){const o=G?.empresas.find(x=>x.id===d.org);const nm=o?o.clientes.filter(x=>ids.includes(x.id)).map(x=>x.cliente):[];gAsk={org:d.org,ids,names:nm.slice(0,6).join(', ')+(nm.length>6?'…':'')};if(gSel===''){const p=gPairs().find(x=>x.o.id===d.org);if(p)gSel=companyKey(p)}billTab='late';render();gScroll('gmor');return}
  gDo(d.org,d.gbulk,ids);return}
 if('gyes' in d&&gAsk){const a=gAsk;gAsk=null;renderAdmin();gDo(a.org,'no_renovara',a.ids);return}
 if('gno' in d){gAsk=null;renderAdmin();return}
 if(d.gkey){b.disabled=true;try{const r=await bridge({op:'clave',empresa:d.org,cuenta_madre:d.gkey});if(r.clave){gKey[d.gkey]=r.clave;setTimeout(()=>{delete gKey[d.gkey];renderAdmin()},30000)}else toast(r.error||'No se pudo leer la clave.')}catch(e){toast(e.message)}renderAdmin();return}
 if(d.gkeyHide){delete gKey[d.gkeyHide];renderAdmin();return}
 if(d.gedit){tableState={};gEdit=d.gedit;renderAdmin();return}
 if('gcancel' in d){gEdit=null;renderAdmin();return}
 if(d.gaddsv){if(!needReal())return;tableState={};S.admin=S.admin||{};const ex={...(S.admin.extra||{})};const id=uid();ex[d.gaddsv]=(ex[d.gaddsv]||[]).concat({id,servicio:'Nuevo servicio',cuenta:''});S.admin.extra=ex;gEdit='x:'+id;await gSaveAdmin();render();return}
 if(d.gdelx){S.admin=S.admin||{};const ex={...(S.admin.extra||{})};for(const k of Object.keys(ex))ex[k]=ex[k].filter(x=>'x:'+x.id!==d.gdelx);S.admin.extra=ex;const sv={...(S.admin.servicios||{})};delete sv[d.gdelx];S.admin.servicios=sv;gEdit=null;await gSaveAdmin('Servicio quitado.');render();return}
 if(d.gadd){if(!needReal())return;const o=G?.empresas.find(x=>x.id===d.gadd);if(!o)return;S.empresas=S.empresas.concat({id:'na'+o.id.replace(/[^A-Za-z0-9]/g,'').slice(0,16),nombre:o.nombre.slice(0,40),tipo:'general',rubro:'',src:o.id});await gSaveAdmin(`${o.nombre} agregada.`);render();return}
 if(d.gign){if(!needReal())return;const o=G?.empresas.find(x=>x.id===d.gign);if(!o)return;S.ignorar=(S.ignorar||[]).concat({id:o.id,nombre:o.nombre});await gSaveAdmin(`${o.nombre} no se mostrará.`);render();return}
});
$('gdisc')?.addEventListener('click',async()=>{if(saveTo!=='sb')return;try{await bridge({op:'desconectar'});G=null;gConn=false;render();toast('NEXO AUTOMATIC desconectado.')}catch(e){toast(e.message)}});
function decorateTables(){
 const wrap=$('gview');
 // Paginate each independent table, keeping expanded details attached to their account.
 [...wrap.querySelectorAll('table')].forEach((table,index)=>{
  const head=[...(table.tHead?.rows[0]?.cells||[])].map(c=>c.textContent.trim());
  const rows=[...(table.tBodies[0]?.rows||[])],groups=[];
  for(const row of rows){
   [...row.cells].forEach((cell,i)=>{if(!cell.hasAttribute('data-l')&&cell.colSpan===1)cell.dataset.l=head[i]||''});
   if(row.classList.contains('gsub')&&head[0]==='Cuenta'&&groups.length)groups.at(-1).push(row);
   else groups.push([row]);
  }
  addListTools(table,groups,head,index);
 });
 const blocks=[...wrap.querySelectorAll('.gpc')];
 if(blocks.length)addListTools(blocks[0],blocks.map(row=>[row]),[], 'closures');
 const improvements=(panelTab==='mejoras'||panelPath==='#inicio/alertas')?[...wrap.querySelectorAll('.list .row')]:[];
 if(improvements.length)addListTools(improvements[0],improvements.map(row=>[row]),[],'proposals');
}
function addListTools(anchor,groups,head,index){
 const state=tableState[index]||={quick:'',query:'',category:'',sort:'default',page:0,from:'',to:''};
 const table=anchor.tagName==='TABLE'?anchor:null,host=table?.parentElement?.classList.contains('tw')?table.parentElement:anchor;
 const id='nf-filter-'+index;
 const controls=document.createElement('div');controls.className='tools';
 const column=['Plataforma','Origen','Servicio','Cuenta que ocupa','Cuenta','Tipo','Estado'].map(key=>head.indexOf(key)).find(i=>i>=0)??-1;
 const category=group=>column<0?'':group[0].cells[column]?.childNodes[0]?.textContent.trim()||'';
 const options=[...new Set(groups.map(category).filter(Boolean))].sort();
 controls.innerHTML=`<label>Buscar<input type="search" id="${id}" placeholder="Buscar en la lista"></label>${options.length?`<label>${esc(head[column])}<select data-category><option value="">Todas las opciones</option>${options.map(v=>`<option>${esc(v)}</option>`).join('')}</select></label>`:''}${panelTab==='historial'?'<label>Desde<input type="date" data-from></label><label>Hasta<input type="date" data-to></label>':''}<label>Orden<select data-order><option value="default">${panelTab==='cobros'&&billTab==='late'?'Más días sin pagar primero':'Orden original'}</option><option value="az">Alfabético</option></select></label>`;
 host.before(controls);
 const quickIndex=({'clientes':'Estado','historial':'Qué pasó','servicios':'Estado','cuentas':'Tipo'})[panelTab];
 const quickCol=head.indexOf(quickIndex);
 const quickValue=group=>group[0].cells?.[quickCol]?.textContent.trim()||'';
 const values=quickCol<0?[]:[...new Set(groups.map(quickValue).filter(Boolean))];
 let chips;
 if(values.length&&values.length<=12){
  chips=document.createElement('div');chips.className='chips';controls.before(chips);
  chips.innerHTML=['',...values].map(v=>`<button class="chip" data-quick="${esc(v)}" aria-pressed="${(state.quick||'')===v}">${esc(v||'Todos')} (${v?groups.filter(g=>quickValue(g)===v).length:groups.length})</button>`).join('');
  chips.addEventListener('click',ev=>{const chip=ev.target.closest('[data-quick]');if(!chip)return;state.quick=chip.dataset.quick;state.page=0;for(const ch of chips.children)ch.setAttribute('aria-pressed',String(ch===chip));resetSelection()});
 }
 const pager=document.createElement('div');pager.className='pager';
 (table?host:groups.at(-1)[0]).after(pager);
 const search=controls.querySelector('input'),select=controls.querySelector('[data-category]'),sort=controls.querySelector('[data-order]');
 search.value=state.query;if(select)select.value=state.category;sort.value=state.sort;
 for(const key of ['from','to']){const input=controls.querySelector('[data-'+key+']');if(input)input.value=state[key]}
 function apply(){
  const query=norm(state.query);
  const matches=groups.filter(group=>{
   const date=group[0].dataset.date||'';
   return (!state.quick||quickValue(group)===state.quick)&&(!state.from||date>=state.from)&&(!state.to||date<=state.to)&&(!state.category||category(group)===state.category)&&(!query||norm(group[0].textContent).includes(query));
  });
  if(state.sort==='az')matches.sort((a,b)=>a[0].textContent.trim().localeCompare(b[0].textContent.trim(),'es'));
  state.page=Math.min(state.page,Math.max(0,Math.ceil(matches.length/20)-1));
  const editingIndex=matches.findIndex(g=>g[0].querySelector('form[data-gsave]'));
  if(editingIndex>=0&&state.editing!==gEdit){state.page=Math.floor(editingIndex/20);state.editing=gEdit}
  if(!gEdit)state.editing=null;
  const slice=matches.slice(state.page*20,(state.page+1)*20),visible=new Set(slice);
  for(const group of groups)for(const row of group)row.hidden=!visible.has(group);
  for(const group of slice)for(const row of group){if(table)table.tBodies[0].append(row);else pager.before(row)}
  pager.innerHTML=`<span aria-live="polite">${matches.length?'Mostrando '+(state.page*20+1)+'–'+(state.page*20+slice.length)+' de '+matches.length:'Sin coincidencias'}</span><div><button aria-label="Página anterior" data-page="-1" ${state.page?'':'disabled'}>‹</button> <button aria-label="Página siguiente" data-page="1" ${(state.page+1)*20>=matches.length?'disabled':''}>›</button></div>`;
  if(table?.querySelector('[data-gall]')){
   const boxes=slice.flatMap(g=>[...g[0].querySelectorAll('[data-gchk]')]);
   const all=table.querySelector('[data-gall]');all.checked=boxes.length>0&&boxes.every(b=>b.checked);all.indeterminate=!all.checked&&boxes.some(b=>b.checked);all.setAttribute('aria-label','Elegir esta página');
  }
 }
 function resetSelection(){
  if(gChk.size){gChk.clear();renderAdmin();const input=document.getElementById(id);if(input)input.focus();return}
  apply();
 }
 controls.addEventListener('input',()=>{state.query=search.value;state.category=select?.value||'';state.sort=sort.value;state.page=0;state.from=controls.querySelector('[data-from]')?.value||'';state.to=controls.querySelector('[data-to]')?.value||'';resetSelection()});
 pager.addEventListener('click',ev=>{const b=ev.target.closest('[data-page]');if(b){state.page+=Number(b.dataset.page);resetSelection()}});
 apply();
}
$('v-administracion').addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.old)$(b.dataset.old)?.click();
 if(b.hasAttribute('data-panel-refresh'))loadGestion();
 if(b.hasAttribute('data-panel-menu')){mobileOpen=!mobileOpen;$('nf-mobile-menu').hidden=!mobileOpen;b.setAttribute('aria-expanded',String(mobileOpen))}
 if(b.dataset.cbMonth){
  const current=collectionMonth||(G?.hoy||today).slice(0,7),[y,m]=current.split('-').map(Number);
  collectionMonth=b.dataset.cbMonth==='today'?(G?.hoy||today).slice(0,7):mkey(y,m-1+Number(b.dataset.cbMonth));collectionDay='';tableState={};gChk.clear();gAsk=null;if(billTab==='day')billTab='month';renderAdmin()
 }
 if(b.dataset.cbList||b.dataset.cbDay){collectionDay=b.dataset.cbDay||'';billTab=collectionDay?'day':b.dataset.cbList;gChk.clear();gAsk=null;tableState={};renderAdmin();$('cb-results')?.scrollIntoView({block:'start'})}
 if(b.dataset.bill){billTab=b.dataset.bill;gChk.clear();gAsk=null;tableState={};renderAdmin()}
});

/* NEXO Admin lee la gestión ya cargada (solo lectura). */
window.NX_G={agregarCliente:async(d)=>{const r=await bridge({op:'cliente',...d});if(!r.ok)throw new Error(r.error||'No se pudo agregar.');return r.mensaje||'Cliente agregado.'},pagos:()=>bridge({op:'pagos'}),accion:async(org,kind,id)=>{const r=await bridge({op:'accion',empresa:org,cuenta:id,accion:kind});if(!r.ok)throw new Error(r.error||'No se pudo.');return r.mensaje||'Listo.'},get:()=>({G,gConn,gErr,gLoading,calc:gCalc,money,tcv:tc(),fin:{empresas:S.empresas||[],movs:AM,pend:AP,saldo,tc:S.tc}}),load:()=>loadGestion(true)};
G_INIT=true;render();
}
