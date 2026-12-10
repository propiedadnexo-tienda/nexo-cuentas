/* NEXO Admin — consola del dueño dentro de NEXO Finance.
   Lateral izquierdo: todas las empresas y, dentro de cada una, sus opciones (Resumen, Datos, Código, Emergencia, Historial).
   El registro vive en nx_empresas (RLS por usuario). Las claves de GitHub, Vercel y de cada base de datos
   están SOLO en el servidor (variables de entorno de Vercel); aquí nunca se ven. */
(function () {
  var SB_URL = 'https://veqssqifamifwlouvnwi.supabase.co';
  var SB_KEY = 'sb_publishable_g_UKmEHUatEJalGq5MJWdQ_Hd2tl4jW';
  var root = document.getElementById('me-root');
  if (!root || !window.supabase) return;
  var cli = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  var TEAM = 'nexo-6eae';
  var OPC = [['negocio', 'Negocio', 'M3 17l6-6 4 4 8-8M15 7h6v6'], ['resumen', 'Resumen', 'M3 12l9-8 9 8M5 10v10h14V10'], ['datos', 'Datos', 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3'],
    ['codigo', 'Código', 'M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14'], ['emergencia', 'Emergencia', 'M12 3l9 16H3L12 3zM12 10v4M12 17h.01'], ['historial', 'Historial', 'M12 7v5l3 2M3 12a9 9 0 1 0 3-6.7M3 4v5h5']];
  var S = { filas: [], estado: {}, integ: {}, sel: null, vista: 'general', editando: null, aviso: '', mal: false, cargando: false, revisadoEn: '',
    hist: [], neg: {}, negCarga: {}, fin: false, datos: null, tabla: null, filasT: null, editFila: null, arbol: null, archivo: null, vers: null, ocupado: '' };

  var css = document.createElement('style');
  css.textContent =
    '#v-mis-empresas{padding:0}body.nxa>header.top{display:none}.nxa .nx{display:flex;flex-wrap:wrap;min-height:100vh;background:#080a0d;color:#eef1f4;font:14px/1.45 Inter,system-ui,sans-serif;text-align:left}' +
    '.nx *{box-sizing:border-box;min-width:0}.nx button,.nx input,.nx textarea,.nx select{font-family:inherit}.nx button{cursor:pointer}' +
    '.nx aside{flex:0 0 272px;border-right:1px solid #1c2128;padding:20px 12px;display:flex;flex-direction:column;gap:12px;background:#0c0f13}' +
    '.nx .logo{display:flex;align-items:center;gap:10px;padding:2px 8px 6px}.nx .logo i{width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#38bdf8,#86efac);color:#04121a;font:700 16px "Inter Tight",Inter;display:flex;align-items:center;justify-content:center;font-style:normal}' +
    '.nx .logo b{font:700 16px "Inter Tight",Inter;display:block}.nx .logo small{color:#8b95a1;font-size:12px}' +
    '.nx .lbl{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#6f7a86;padding:4px 10px 0}' +
    '.nx .nb{display:flex;align-items:center;gap:10px;width:100%;background:none;border:1px solid transparent;color:#eef1f4;border-radius:10px;padding:10px 12px;font-size:14px;font-weight:600;text-align:left}' +
    '.nx .nb.on{background:#1a212a;border-color:#2a323b}.nx .emp{border:1px solid #171c23;border-radius:12px;overflow:hidden}.nx .emp.on{background:#0f1319;border-color:#252d37}' +
    '.nx .emp .nb{border:0;border-radius:0}.nx .sub{display:flex;flex-direction:column;gap:2px;padding:0 6px 8px}.nx .sub button{display:flex;align-items:center;gap:10px;background:none;border:0;color:#9aa4af;border-radius:8px;padding:8px 10px;font-size:13.5px;font-weight:500;text-align:left}' +
    '.nx .sub button.on{background:#1a212a;color:#eef1f4}.nx .dot{width:9px;height:9px;border-radius:50%;flex:none;background:#6b7480}.nx .dot.en_linea{background:#86efac}.nx .dot.caida,.nx .dot.con_error{background:#f87171}.nx .dot.sin_url{background:#facc15}' +
    '.nx .add{border:1px dashed #323a45;background:transparent;color:#8b95a1;border-radius:10px;padding:10px;font-size:13px}.nx .pie{margin-top:auto;border-top:1px solid #1c2128;padding:14px 10px 0;font-size:12px;color:#6f7a86;line-height:1.5}.nx .pie a{color:#38bdf8}' +
    '.nx main{flex:999 1 560px;display:flex;flex-direction:column}.nx .top{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;padding:16px clamp(16px,3vw,40px);border-bottom:1px solid #1c2128;background:#0a0d11}.nx .top .ruta{flex:1 1 240px;color:#8b95a1}' +
    '.nx .cont{padding:26px clamp(16px,3vw,40px) 60px;display:flex;flex-direction:column;gap:20px;max-width:1040px;width:100%}.nx h1{margin:0;font:700 28px/1.1 "Inter Tight",Inter,sans-serif}.nx h3{margin:0;font:600 15px "Inter Tight",Inter,sans-serif}.nx .mut{color:#8b95a1}.nx .peq{font-size:12px;color:#6f7a86}' +
    '.nx .g{display:grid;gap:12px}.nx .g3{grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}.nx .g2{grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}.nx .gc{grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}' +
    '.nx .card{background:#10141a;border:1px solid #1f262e;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:10px}.nx .kpi b{font:700 26px "Inter Tight",Inter;font-variant-numeric:tabular-nums}' +
    '.nx .btn{background:#171d24;color:#eef1f4;border:1px solid #2a323b;border-radius:9px;padding:9px 14px;font-size:13px;font-weight:600;text-decoration:none;display:inline-block}.nx .btn.pri{background:#38bdf8;color:#04121a;border-color:#38bdf8}.nx .btn.pel{color:#f87171}.nx .btn:disabled{opacity:.5;cursor:default}' +
    '.nx .row{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid #181d24}.nx .row:last-child{border:0}.nx .mono{font:500 13px "IBM Plex Mono",ui-monospace,monospace}' +
    '.nx .pill{font-size:12px;font-weight:600;padding:4px 10px;border-radius:99px;background:#141b17;border:1px solid #233028}.nx a.lk{color:#38bdf8;border:1px solid #2a323b;border-radius:9px;padding:8px 12px;font-size:13px;text-decoration:none}' +
    '.nx .msg{font-size:13px;padding:10px 14px;border-radius:10px;background:#10141a;border:1px solid #1f262e}.nx .msg.bad{color:#f87171;border-color:#4a2424}.nx .msg.ok{color:#86efac;border-color:#1f3a2a}.nx .aviso{background:#1d1a0e;border:1px solid #4a3f12;color:#fde68a;border-radius:12px;padding:14px 16px;line-height:1.55}' +
    '.nx form,.nx .form{display:grid;gap:10px;max-width:560px}.nx label{font-size:13px;color:#8b95a1;display:grid;gap:4px}.nx input,.nx textarea,.nx select{background:#000;color:#eef1f4;border:1px solid #2a323b;border-radius:8px;padding:9px 10px;width:100%;font-size:14px}.nx textarea.cod{font:12.5px/1.6 "IBM Plex Mono",ui-monospace,monospace;min-height:340px;white-space:pre;tab-size:2}' +
    '.nx .tab{overflow-x:auto}.nx table{border-collapse:collapse;width:100%;font-size:13px}.nx th,.nx td{padding:8px 10px;border-bottom:1px solid #181d24;text-align:left;white-space:nowrap;max-width:260px;overflow:hidden;text-overflow:ellipsis}.nx th{color:#8b95a1;font-weight:600}' +
    '.nx .arch{max-height:420px;overflow:auto;display:flex;flex-direction:column;gap:2px}.nx .arch button{background:none;border:0;color:#d5dbe1;text-align:left;padding:7px 10px;border-radius:8px;font:400 12.5px "IBM Plex Mono",monospace}.nx .arch button.on{background:#1a212a}' +
    '.nx .dif{background:#07090c;border:1px solid #1f262e;border-radius:8px;padding:12px;font:400 12.5px/1.7 "IBM Plex Mono",monospace;overflow-x:auto;white-space:pre;max-height:320px}.nx .dif .m{color:#f87171}.nx .dif .p{color:#86efac}' +
    '@media(max-width:820px){.nx aside{flex-basis:100%;border-right:0;border-bottom:1px solid #1c2128}}';
  document.head.appendChild(css);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function vn(v) { v = String(v || '').trim(); return v === '' ? null : v; }
  function emp() { return S.filas.filter(function (f) { return f.id === S.sel; })[0] || null; }
  function aviso(t, mal) { S.aviso = t; S.mal = !!mal; }
  function hace(t) { var d = new Date(t), s = (Date.now() - d) / 1000; if (s < 90) return 'ahora'; if (s < 3600) return Math.round(s / 60) + ' min'; if (s < 86400) return Math.round(s / 3600) + ' h'; return d.toLocaleDateString('es-PE', { day: 'numeric', month: 'short' }); }
  async function sesion() { var r = await cli.auth.getSession(); return r.data && r.data.session; }
  async function auditar(a, id, det) { try { await cli.from('nx_auditoria').insert({ accion: a, empresa_id: id || null, detalle: det || {} }); } catch (e) {} }
  async function llamar(ruta, cuerpo) {
    var s = await sesion(); if (!s) throw new Error('Inicia sesión primero.');
    var r = await fetch(ruta, { method: 'POST', headers: { Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) throw new Error(j.error || 'Error ' + r.status);
    return j;
  }

  async function cargar() {
    S.cargando = true; pintar();
    var s = await sesion();
    if (!s) { S.cargando = false; S.filas = []; aviso('Inicia sesión en NEXO Finance para ver tus empresas.', true); return pintar(); }
    var r = await cli.from('nx_empresas').select('*').order('orden').order('creado');
    S.cargando = false;
    if (r.error) { aviso('No se pudo leer el registro: ' + r.error.message, true); S.filas = []; } else { S.filas = r.data || []; if (S.aviso && S.mal) aviso(''); }
    pintar(); revisar(true); negociosFondo(); cargarGestionSilenciosa();
  }
  async function revisar(callado) {
    try {
      var j = await llamar('/api/estado', {});
      S.estado = {}; (j.resultados || []).forEach(function (x) { S.estado[x.id] = x; }); S.integ = j.integraciones || {}; S.revisadoEn = new Date(j.revisado).toLocaleTimeString('es-PE');
      if (!callado) aviso('Revisión lista.');
    } catch (e) { if (!callado) aviso('No se pudo revisar: ' + e.message, true); }
    pintar();
  }
  async function cargarHist() {
    var q = cli.from('nx_auditoria').select('*').order('creado', { ascending: false }).limit(40);
    if (S.sel) q = q.eq('empresa_id', S.sel);
    var r = await q; S.hist = r.data || []; pintar();
  }

  function pintarLateral() {
    var h = '<aside><div class="logo"><i>N</i><div><b>NEXO Admin</b><small>Panel del dueño</small></div></div>' +
      '<button class="nb' + (S.vista === 'general' ? ' on' : '') + '" data-v="general"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg><span style="flex:1">Todas las empresas</span><span class="peq">' + S.filas.length + '</span></button>' +
      '<button class="nb' + (S.vista === 'finanzas' ? ' on' : '') + '" data-v="finanzas"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M16.5 7.5C16 6 14.3 5 12 5S8 6.2 8 8s1.6 2.4 4 3 4 1.2 4 3-1.8 3-4 3-4-1-4.5-2.5"/></svg><span style="flex:1">Finanzas y cobros</span>' + (alertasGlobales().length ? '<span class="pill" style="color:#f87171;border-color:#4a2424">' + alertasGlobales().length + '</span>' : '') + '</button>' +
      '<button class="nb' + (S.vista === 'soporte' ? ' on' : '') + '" data-v="soporte"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span style="flex:1">Soporte (tablet)</span>' + (S.sop && S.sop.bot && S.sop.bot.activo ? '<span class="pill" style="color:#4ade80">ON</span>' : '') + '</button><div class="lbl">Empresas</div>';
    S.filas.forEach(function (f) {
      var abierta = S.vista !== 'general' && S.sel === f.id, e = S.estado[f.id];
      h += '<div class="emp' + (abierta ? ' on' : '') + '"><button class="nb" data-e="' + f.id + '"><span class="dot ' + (e ? e.estado : '') + '"></span><span style="flex:1">' + esc(f.nombre) + '</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8b95a1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(' + (abierta ? 90 : 0) + 'deg)"><path d="M9 6l6 6-6 6"/></svg></button>';
      if (abierta) { h += '<div class="sub">'; OPC.forEach(function (o) { h += '<button data-o="' + o[0] + '" class="' + (S.vista === o[0] ? 'on' : '') + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + o[2] + '"/></svg><span style="flex:1">' + o[1] + '</span>' + (o[0] === 'emergencia' ? '<span class="dot caida"></span>' : '') + '</button>'; }); h += '</div>'; if (esAuto(f) && subsG().length) { h += '<div class="lbl" style="padding-left:14px">Sus empresas</div><div class="sub">' + subsG().map(function (o) { return '<button data-sub="' + esc(o.id) + '" class="' + (S.vista === 'negocio' && S.sub === o.id ? 'on' : '') + '"><span class="dot" style="background:#6b7480"></span><span style="flex:1">' + esc(o.nombre) + '</span></button>'; }).join('') + '</div>'; } }
      h += '</div>';
    });
    return h + '<button class="add" data-nueva="1">+ Agregar empresa</button><div class="pie">Solo tú entras aquí.<br>Cada cambio queda en el historial.<br><a href="#resumen">← Volver a NEXO Finance</a></div></aside>';
  }

  function etiqueta(e) { if (!e) return 'Sin revisar'; if (e.estado === 'en_linea') return 'En línea · ' + e.ms + ' ms'; if (e.estado === 'con_error') return 'Responde con error ' + e.http; if (e.estado === 'caida') return 'Caída (' + (e.motivo || 'sin respuesta') + ')'; return 'Sin dirección web'; }
  function color(e) { return !e ? '#6b7480' : e.estado === 'en_linea' ? '#86efac' : e.estado === 'sin_url' ? '#facc15' : '#f87171'; }
  function links(f) {
    var l = ''; if (f.url) l += '<a class="lk" href="' + esc(f.url) + '" target="_blank" rel="noopener">Abrir web</a>';
    if (f.repo) l += '<a class="lk" href="https://github.com/' + esc(f.repo) + '" target="_blank" rel="noopener">Repositorio</a>';
    if (f.vercel_proyecto) l += '<a class="lk" href="https://vercel.com/' + TEAM + '/' + encodeURIComponent(f.vercel_proyecto) + '" target="_blank" rel="noopener">Vercel</a>';
    if (f.supabase_ref) l += '<a class="lk" href="https://supabase.com/dashboard/project/' + encodeURIComponent(f.supabase_ref) + '" target="_blank" rel="noopener">Supabase</a>'; return l;
  }


  /* ---------- Gestión de NEXO AUTOMATIC (clientes, cobros, cuentas) leída del programa ---------- */
  function gest() { return window.NX_G ? window.NX_G.get() : null; }
  function normN(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, ''); }
  function esc2(x) { return esc(x); }
  function hoyISO() { return new Date().toISOString().slice(0, 10); }
  function resumenG(o, g) {
    var c = g.calc(o), hoy = hoyISO(), mes = hoy.slice(0, 7), dia = {}, cobradoMes = 0, hoyN = 0, hoyM = 0, nMes = 0;
    (o.cobros || []).forEach(function (x) { if (!x.pagado_el) return; var f = String(x.pagado_el).slice(0, 10), m = Number(x.monto || 0) * (x.moneda === 'USD' ? g.tcv : 1); dia[f] = (dia[f] || 0) + m; if (f.slice(0, 7) === mes) { cobradoMes += m; nMes++; } if (f === hoy) { hoyN++; hoyM += m; } });
    var dias = []; for (var i = 13; i >= 0; i--) { var d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10); dias.push({ f: d, v: dia[d] || 0 }); }
    // Ganancia justa: lo cobrado menos el costo SOLO de los cupos ya cobrados (costo de cuentas madre ÷ cupos).
    var cap = c.cms.reduce(function (s, cm) { return s + (cm.cap || cm.act.length); }, 0), costoCupo = cap ? c.T.costo / cap : 0;
    return { c: c, dias: dias, cobradoMes: cobradoMes, hoyN: hoyN, hoyM: hoyM, nMes: nMes, costoMes: costoCupo * nMes, gana: cobradoMes - costoCupo * nMes };
  }
  function alertasGlobales() {
    var out = [], g = gest();
    if (g && g.G && Array.isArray(g.G.empresas)) g.G.empresas.forEach(function (o) {
      var r; try { r = resumenG(o, g); } catch (e) { return; } var c = r.c, n = o.nombre;
      if (c.morosos.length) out.push({ nivel: 'mal', texto: n + ': ' + c.morosos.length + ' cliente(s) no pagaron → libera ' + c.morosos.length + ' cupo(s) y ciérrales el acceso. Deuda: ' + g.money(c.T.deuda), ir: 'finanzas' });
      if (c.porCerrar.length) out.push({ nivel: 'aviso', texto: n + ': ' + c.porCerrar.length + ' cliente(s) por cerrar', ir: 'finanzas' });
      if (c.T.vence7) out.push({ nivel: 'aviso', texto: n + ': ' + c.T.vence7 + ' cliente(s) vencen en 7 días', ir: 'finanzas' });
      if (c.sinSaldo.length) out.push({ nivel: 'mal', texto: n + ': ' + c.sinSaldo.length + ' número(s) de WhatsApp sin saldo: no salen los avisos de cobro', ir: 'finanzas' });
      if (c.avisosFallo.length) out.push({ nivel: 'aviso', texto: n + ': ' + c.avisosFallo.length + ' aviso(s) de cobro no salieron', ir: 'finanzas' });
    });
    Object.keys(S.neg).forEach(function (id) { var j = S.neg[id], f = S.filas.filter(function (x) { return x.id === id; })[0]; if (j && j.alertas && f) j.alertas.forEach(function (a) { out.push({ nivel: a.nivel, texto: f.nombre + ': ' + a.texto, ir: id }); }); });
    S.filas.forEach(function (f) { var e = S.estado[f.id]; if (e && (e.estado === 'caida' || e.estado === 'con_error')) out.unshift({ nivel: 'mal', texto: f.nombre + ' está caída o con error', ir: f.id }); });
    var o = { mal: 0, aviso: 1, info: 2 }; return out.sort(function (a, b) { return o[a.nivel] - o[b.nivel]; });
  }
  function bloqueAlertas(max) {
    var a = alertasGlobales(); if (!a.length) return '<div class="msg ok">Todo en orden: no hay alertas por ahora.</div>';
    return '<div class="card"><h3>Alertas · ' + a.length + '</h3>' + a.slice(0, max || 12).map(function (x) { var c = x.nivel === 'mal' ? '#f87171' : x.nivel === 'aviso' ? '#facc15' : '#38bdf8'; return '<div style="display:flex;gap:10px;align-items:flex-start"><span class="dot" style="background:' + c + ';margin-top:6px"></span><span style="flex:1">' + esc(x.texto) + '</span>' + (x.ir ? '<button class="btn" data-alerta="' + esc(x.ir) + '" style="padding:5px 10px">Ver</button>' : '') + '</div>'; }).join('') + '</div>';
  }
  function tablaH(cols, filas, vacio) {
    if (!filas.length) return '<div class="row mut">' + esc(vacio || 'Sin datos.') + '</div>';
    return '<div class="tab"><table><thead><tr>' + cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + filas.map(function (r) { return '<tr>' + r.map(function (v) { return '<td>' + esc(v == null || v === '' ? '—' : v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function kpiH(t, v, n, tono) { var c = tono === 'mal' ? '#f87171' : tono === 'aviso' ? '#facc15' : tono === 'ok' ? '#86efac' : '#eef1f4'; return '<div class="card kpi"><span class="peq" style="color:#8b95a1">' + esc(t) + '</span><b style="color:' + c + '">' + esc(v) + '</b><span class="peq">' + esc(n || '') + '</span></div>'; }
  function barras(dias, money) {
    var max = Math.max.apply(null, dias.map(function (d) { return d.v; }).concat([1]));
    return '<div style="display:flex;align-items:flex-end;gap:6px;height:120px">' + dias.map(function (d) { return '<div title="' + esc(d.f + ': ' + money(d.v)) + '" style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;gap:4px"><div style="width:100%;border-radius:4px 4px 0 0;background:' + (d.v ? '#38bdf8' : '#1c2128') + ';height:' + Math.max(3, Math.round(d.v / max * 100)) + '%"></div><span class="peq" style="font-size:10px">' + d.f.slice(8) + '</span></div>'; }).join('') + '</div>';
  }
  /* ---------- Vista de cobros como en NEXO AUTOMATIC: calendario, listas y cuentas con sus cupos ---------- */
  S.cal = S.cal || { y: new Date().getFullYear(), m: new Date().getMonth(), dia: null }; S.ftab = S.ftab || {};
  var MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  function datosCobros(o, g) {
    var c = g.calc(o), tcv = g.tcv, seat = {};
    c.cms.forEach(function (cm) { var porCupo = (cm.cpen || 0) / (cm.cap || Math.max(cm.act.length, 1)); cm.de.forEach(function (x) { seat[x.id] = porCupo; }); });
    var lista = c.cli.map(function (x) {
      var monto = Number(x.p || 0) * (x.moneda === 'USD' ? tcv : 1), costo = (seat[x.id] || 0) * (x.ciclo_meses || 1);
      return { org: o.id, x: x, monto: monto, gana: seat[x.id] == null ? null : monto - costo, f: x.vence ? String(x.vence).slice(0, 10) : '', noRen: !!x.dejo_de_renovar || x.estado === 'por_cerrar' };
    });
    return { c: c, lista: lista };
  }
  function botonesCobro(r) {
    var x = r.x, b = function (k, t) { return '<button class="btn" style="padding:5px 10px" data-cobro="' + k + '" data-org="' + esc(r.org) + '" data-id="' + esc(x.id) + '" data-nom="' + esc(x.cliente || '') + '">' + t + '</button>'; }, h = '';
    if (x.acceso_cerrado) h = b('reabrir', 'Reabrir');
    else if (r.noRen || (x.dias != null && x.dias < 0)) h = b('avisar', 'Recordar cobro') + b('no_renovara', 'No renovará') + b('acceso_cerrado', 'Acceso cerrado');
    else h = b('avisar', 'Recordar cobro') + b('no_renovara', 'No renovará');
    return '<div style="flex:1 0 100%;display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' + h + '</div>';
  }
  function filaCobro(r, m) {
    var x = r.x, dias = x.dias == null ? '' : x.dias === 0 ? 'vence hoy' : x.dias > 0 ? 'vence en ' + x.dias + ' d' : 'venció hace ' + Math.abs(x.dias) + ' d';
    return '<div class="row" style="flex-wrap:wrap"><div style="flex:1 1 240px"><b>' + esc(x.cliente || '—') + '</b><div class="peq">' + esc(x.plataforma || '') + ' · ' + esc(x.telefono || '') + ' · ' + esc(dias) + '</div><div class="mono peq" style="margin-top:4px">' + esc(x.correo || 'sin correo') + '</div></div>' +
      '<div style="text-align:right"><b>' + m(r.monto) + '</b><div class="peq" style="color:' + (r.gana == null ? '#6f7a86' : r.gana < 0 ? '#f87171' : '#86efac') + '">' + (r.gana == null ? 'ganancia sin calcular' : 'gana ' + m(r.gana)) + '</div></div>' + (x.acceso_cerrado ? '<span class="pill">Acceso cerrado</span>' : x.dias != null && x.dias < 0 ? '<span class="pill" style="color:#f87171;border-color:#4a2424">Liberar</span>' : '') + botonesCobro(r) + '</div>';
  }
  function calendario(o, d, m) {
    var y = S.cal.y, mo = S.cal.m, hoy = hoyISO(), primero = new Date(y, mo, 1), dias = new Date(y, mo + 1, 0).getDate(), ini = (primero.getDay() + 6) % 7, porDia = {};
    d.lista.forEach(function (r) { if (r.f && r.x.estado !== 'cerrada' && r.f.slice(0, 7) === y + '-' + String(mo + 1).padStart(2, '0')) (porDia[r.f] = porDia[r.f] || []).push(r); });
    var celdas = ''; for (var i = 0; i < ini; i++) celdas += '<div></div>';
    for (var n = 1; n <= dias; n++) {
      var f = y + '-' + String(mo + 1).padStart(2, '0') + '-' + String(n).padStart(2, '0'), L = porDia[f] || [], pas = f < hoy, sel = S.cal.dia === f;
      var vivos = L.filter(function (r) { return !(r.noRen || (r.x.dias != null && r.x.dias < 0 && r.x.estado === 'activa')); }), no = L.length - vivos.length;
      var monto = vivos.reduce(function (s, r) { return s + r.monto; }, 0), gana = vivos.reduce(function (s, r) { return s + (r.gana || 0); }, 0);
      celdas += '<button data-dia="' + f + '" style="text-align:left;min-height:84px;padding:8px;border-radius:10px;border:1px solid ' + (sel ? '#38bdf8' : f === hoy ? '#3a6a8a' : '#1f262e') + ';background:#0d1115;color:#eef1f4;display:flex;flex-direction:column;gap:2px;overflow:hidden"><span class="peq" style="color:' + (f === hoy ? '#38bdf8' : '#8b95a1') + '">' + n + '</span>' +
        (vivos.length ? '<b style="font-size:14px">' + m(monto) + '</b><span style="font-size:11px;color:#86efac">+' + m(gana) + '</span><span class="peq">' + vivos.length + ' cliente' + (vivos.length > 1 ? 's' : '') + '</span>' : '') +
        (no ? '<span style="font-size:11px;font-weight:600;color:#f87171">' + no + (no > 1 ? ' no renovaron' : ' no renovó') + '</span>' : '') + '</button>';
    }
    var tot = d.lista.filter(function (r) { return r.f && r.f.slice(0, 7) === y + '-' + String(mo + 1).padStart(2, '0') && !r.noRen && r.x.estado === 'activa'; });
    var porCobrar = tot.reduce(function (s, r) { return s + r.monto; }, 0), ganaT = tot.reduce(function (s, r) { return s + (r.gana || 0); }, 0);
    return '<div class="card" style="gap:12px"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><div style="flex:1 1 260px"><h3>' + MESES[mo] + ' de ' + y + '</h3><div class="peq">Por cobrar <b style="color:#eef1f4">' + m(porCobrar) + '</b> en ' + tot.length + ' cobros · ganancia estimada <b style="color:#86efac">' + m(ganaT) + '</b>' + (porCobrar ? ' (margen ' + Math.round(ganaT / porCobrar * 100) + ' %)' : '') + '</div></div>' +
      '<button class="btn" data-cal="-1">‹</button><button class="btn" data-cal="0">Hoy</button><button class="btn" data-cal="1">›</button></div>' +
      '<div style="overflow-x:auto"><div style="min-width:640px"><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-bottom:6px">' + ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(function (t) { return '<div class="peq" style="text-align:center">' + t + '</div>'; }).join('') + '</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px">' + celdas + '</div></div></div>' +
      '<div class="peq">En cada día: lo que se cobra, la ganancia estimada (en verde) y cuántos clientes vencen. «No renovaron» son los que vencieron sin pago o dejaste de renovar: ahí liberas el cupo. Pulsa un día para ver quiénes son.</div></div>';
  }
  function listasCobros(o, d, m) {
    var hoyS = hoyISO(), mesS = S.cal.y + '-' + String(S.cal.m + 1).padStart(2, '0'), L = d.lista, act = L.filter(function (r) { return r.x.estado === 'activa'; });
    var T = {
      prox: act.filter(function (r) { return !r.noRen && r.x.dias != null && r.x.dias >= 0 && r.x.dias <= 7; }).sort(function (a, b) { return a.x.dias - b.x.dias; }),
      venc: act.filter(function (r) { return r.x.dias != null && r.x.dias < 0 && !r.x.acceso_cerrado; }).sort(function (a, b) { return a.x.dias - b.x.dias; }),
      nopag: L.filter(function (r) { return r.noRen || (r.x.estado === 'activa' && r.x.dias != null && r.x.dias < 0); }),
      mes: L.filter(function (r) { return r.f.slice(0, 7) === mesS; }).sort(function (a, b) { return a.f.localeCompare(b.f); })
    };
    var tab = S.ftab[o.id] || 'prox', titulo = { prox: 'Próximos 7 días', venc: 'Vencidos: liberar', nopag: 'No pagaron', mes: 'Todo ' + MESES[S.cal.m].toLowerCase() };
    var lista, cab = '';
    if (S.cal.dia) { lista = L.filter(function (r) { return r.f === S.cal.dia; }); tab = 'dia'; cab = '<div class="peq" style="padding:10px 16px">Día ' + esc(S.cal.dia) + ' · <button class="btn" data-dia="" style="padding:3px 8px">Quitar filtro</button></div>'; } else lista = T[tab];
    return '<div class="card" style="padding:0"><div style="display:flex;gap:6px;flex-wrap:wrap;padding:12px 12px 0;border-bottom:1px solid #1f262e">' + ['prox', 'venc', 'nopag', 'mes'].map(function (k) { return '<button data-ftab="' + k + '|' + esc(o.id) + '" style="background:' + (tab === k ? '#1a2a40' : 'transparent') + ';color:' + (tab === k ? '#7cb7ff' : '#9aa4af') + ';border:0;border-radius:8px 8px 0 0;padding:9px 12px;font-size:13px;font-weight:600">' + titulo[k] + ' · ' + T[k].length + '</button>'; }).join('') + '</div>' + cab +
      (lista.length ? lista.slice(0, 80).map(function (r) { return filaCobro(r, m); }).join('') + (lista.length > 80 ? '<div class="row peq">Se muestran 80 de ' + lista.length + '.</div>' : '') : '<div class="row mut">Nada en esta lista.</div>') + '</div>';
  }
  function cuentasCupos(o, d, m) {
    var c = d.c, plats = {};
    c.cms.forEach(function (x) { var k = x.plataforma || 'Sin plataforma'; plats[k] = plats[k] || { cuentas: 0, act: 0, libres: 0 }; plats[k].cuentas++; plats[k].act += x.act.length; plats[k].libres += x.libres; });
    var chips = Object.keys(plats).map(function (k) { return '<span class="pill" style="padding:6px 12px;color:#eef1f4">' + esc(k) + ' · ' + plats[k].act + ' clientes · ' + plats[k].libres + ' libres</span>'; }).join('');
    var cuentas = c.cms.map(function (x) {
      var cap = x.cap || 0, usados = x.act.length, pct = cap ? Math.min(100, Math.round(usados / cap * 100)) : 0, exceso = cap && usados > cap, llena = cap && usados >= cap, col = llena ? '#facc15' : '#86efac';
      return '<details style="border:1px solid #1f262e;border-radius:10px;background:#0d1115"><summary style="cursor:pointer;padding:12px 14px;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;list-style:none"><span class="mono" style="flex:1 1 220px"><span class="dot" style="background:' + (exceso ? '#f87171' : col) + ';display:inline-block;margin-right:6px"></span>' + esc(x.correo || 'sin correo') + ' <span class="peq">· ' + esc(x.plataforma || '') + '</span></span>' +
        '<span style="font-size:13px;color:' + (exceso ? '#f87171' : '#eef1f4') + '">' + usados + (cap ? ' de ' + cap + (llena ? ' · copada' : ' · quedan ' + Math.max(0, cap - usados)) : ' clientes') + '</span>' + (x.deben ? '<span class="pill" style="color:#facc15">' + x.deben + ' sin pagar</span>' : '') + '<span class="peq">' + (x.cpen == null ? 'sin costo' : 'costo ' + m(x.cpen)) + '</span>' +
        (cap ? '<div style="flex:1 0 100%;height:6px;background:#1c2128;border-radius:99px;overflow:hidden"><div style="width:' + pct + '%;height:100%;background:' + (exceso ? '#f87171' : col) + '"></div></div>' : '') + '</summary>' +
        x.de.map(function (cl) { var dd = cl.dias; return '<div class="row" style="padding:8px 14px"><span style="flex:1">' + esc(cl.cliente) + ' <span class="peq">' + esc(cl.telefono || '') + '</span></span><span class="peq">vence ' + esc(cl.vence ? String(cl.vence).slice(0, 10) : '—') + '</span>' + (dd != null && dd < 0 ? '<span class="pill" style="color:#f87171;border-color:#4a2424">No pagó</span>' : '') + '</div>'; }).join('') + '</details>';
    }).join('');
    return '<div class="card" style="gap:12px"><div><h3>Cuentas y cuántos clientes tiene cada una</h3><div class="peq">Reparte los clientes para no pasar el límite de cada cuenta. En amarillo, las que tienen clientes sin pagar.</div></div><div style="display:flex;gap:8px;flex-wrap:wrap">' + chips + '</div><div style="display:grid;gap:8px">' + (cuentas || '<div class="mut">Sin cuentas.</div>') + '</div>' + (c.sueltos.length ? '<div class="msg bad">' + c.sueltos.length + ' cliente(s) sin cuenta asignada: ' + esc(c.sueltos.slice(0, 5).map(function (x) { return x.cliente; }).join(', ')) + '</div>' : '') + '</div>';
  }
  function bloqueEmpresaG(o, g) {
    var r = resumenG(o, g), d = datosCobros(o, g), c = r.c, m = g.money, inv = c.T.costo, mesS = hoyISO().slice(0, 7);
    var porLiberar = c.morosos.length + c.porCerrar.length;
    return '<div class="card" style="gap:16px"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h1 style="font-size:22px">' + esc(o.nombre) + '</h1><span class="peq">gestión de NEXO AUTOMATIC</span></div>' +
      '<div class="g g3">' + kpiH('Inversión mensual', m(inv), 'costo de las cuentas madre') + kpiH('Cobrado este mes', m(r.cobradoMes), r.hoyN + ' pago(s) hoy · ' + m(r.hoyM), 'ok') + kpiH('Ganancia del mes', m(r.gana), r.nMes ? 'cobrado − costo de los ' + r.nMes + ' cupo(s) cobrados' : 'aún sin cobros este mes', r.gana < 0 ? 'mal' : 'ok') + kpiH('Clientes activos', String(c.activos.length), c.T.libres + ' cupos libres') + kpiH('Cuentas por liberar', String(porLiberar), c.morosos.length + ' no pagaron · ' + c.porCerrar.length + ' por cerrar', porLiberar ? 'mal' : 'ok') + kpiH('Vencido sin pagar', m(c.T.deuda), c.morosos.length + ' cliente(s)', c.T.deuda ? 'mal' : 'ok') + '</div></div>' +
      calendario(o, d, m) + listasCobros(o, d, m) + cuentasCupos(o, d, m) +
      '<div class="card"><h3>Ingresos por día (últimos 14 días)</h3>' + barras(r.dias, m) + '</div>';
  }
  async function cargarGestion() {
    var g = window.NX_G; if (!g) return;
    S.fin = true; pintar();
    try { g.load(); for (var i = 0; i < 80; i++) { await new Promise(function (r) { setTimeout(r, 250); }); var x = g.get(); if (!x.gLoading && i > 1) break; } } catch (e) {}
    S.fin = false; pintar();
  }
  function vFinanzas() {
    var g = gest(), h = '<div><h1>Finanzas y cobros</h1><p class="mut" style="margin:8px 0 0">Ingresos, cobros, ganancias y las cuentas que debes liberar, de todas tus empresas conectadas a NEXO AUTOMATIC.</p></div>' + bloqueAlertas(20);
    if (S.fin && !(g && g.G)) return h + '<p class="mut">Cargando datos de NEXO AUTOMATIC…</p>';
    if (!g || !g.G || !Array.isArray(g.G.empresas)) return h + '<div class="aviso"><b>NEXO AUTOMATIC no está conectado.</b><br>' + (g && g.gErr ? esc(g.gErr) + '<br>' : '') + 'Entra a NEXO Finance → Administración y pega el código de tu cuenta de NEXO AUTOMATIC. Después vuelve aquí.</div>';
    var tot = { act: 0, mor: 0, deuda: 0, mes: 0, hoy: 0, gana: 0 }, ems = g.G.empresas.filter(function (o) { return o.clientes; });
    ems.forEach(function (o) { var r = resumenG(o, g); tot.act += r.c.activos.length; tot.mor += r.c.morosos.length; tot.deuda += r.c.T.deuda; tot.mes += r.cobradoMes; tot.hoy += r.hoyM; tot.gana += r.gana; });
    h += '<div class="g g3">' + kpiH('Clientes activos', String(tot.act), ems.length + ' empresas') + kpiH('Cuentas por liberar', String(tot.mor), 'clientes que no pagaron', tot.mor ? 'mal' : 'ok') + kpiH('Vencido sin pagar', g.money(tot.deuda), 'clientes que no pagaron', tot.deuda ? 'mal' : 'ok') + kpiH('Cobrado este mes', g.money(tot.mes), '', 'ok') + kpiH('Ingreso de hoy', g.money(tot.hoy), '') + kpiH('Ganancia del mes', g.money(tot.gana), 'cobrado − costo de cupos cobrados', tot.gana < 0 ? 'mal' : 'ok') + '</div>';
    return h + ems.map(function (o) { return bloqueEmpresaG(o, g); }).join('');
  }


  /* ---------- Agregar cliente (se crea en NEXO AUTOMATIC) ---------- */
  function formCliente(o, g) {
    var F = S.cli, c = g.calc(o), plats = o.plataformas || [];
    var cuentas = c.cms.filter(function (cm) { return cm.plataforma_id === F.plat; }).sort(function (a, b) { return ((b.cap && b.libres <= 0) ? -1 : 0) - ((a.cap && a.libres <= 0) ? -1 : 0) || (b.libres || 0) - (a.libres || 0); }), libresN = cuentas.filter(function (cm) { return !cm.cap || cm.libres > 0; }).length;
    var pl = plats.filter(function (p) { return p.id === F.plat; })[0];
    var op = function (v, t, sel) { return '<option value="' + esc(v) + '"' + (sel ? ' selected' : '') + '>' + esc(t) + '</option>'; };
    return '<form id="nx-cli" class="card"><h3>Agregar cliente a ' + esc(o.nombre) + '</h3><p class="mut" style="margin:0;font-size:13px">Se crea en NEXO AUTOMATIC con su cupo, su vencimiento y, si ya pagó, su pago. No se le envía ningún mensaje.</p>' +
      '<label>Nombre<input name="nombre" value="' + esc(F.nombre) + '" autocomplete="off" required></label>' +
      '<label>Teléfono (con código de país)<input name="telefono" value="' + esc(F.telefono) + '" placeholder="+51 999 999 999" autocomplete="off" required></label>' +
      '<label>Plataforma<select name="plat" data-clichg="plat">' + op('', 'Elige una plataforma', !F.plat) + plats.map(function (p) { return op(p.id, p.nombre || p.name || p.id, p.id === F.plat); }).join('') + '</select></label>' +
      (F.plat ? '<label>Cuenta madre <span class="peq">🟢 con cupos libres · 🟡 copada (llena)</span><select name="correo">' + op('', cuentas.length ? 'Elige una cuenta (' + libresN + ' con cupo)' : 'No hay cuentas en esta plataforma', !F.correo) + cuentas.map(function (cm) { var llena = cm.cap && cm.libres <= 0; return '<option value="' + esc(cm.correo) + '"' + (cm.correo === F.correo ? ' selected' : '') + (llena ? ' disabled style="color:#facc15"' : ' style="color:#86efac"') + '>' + (llena ? '🟡 ' : '🟢 ') + esc(cm.correo) + (cm.cap ? (llena ? ' · copada ' + cm.cap + ' de ' + cm.cap : ' · quedan ' + cm.libres + ' de ' + cm.cap) : ' · sin límite de cupos') + '</option>'; }).join('') + '</select></label>' : '') +
      '<label>Precio (S/)<input name="precio" value="' + esc(F.precio) + '" inputmode="decimal" placeholder="' + (pl && pl.precio != null ? esc(pl.precio) : 'precio del plan') + '" autocomplete="off"></label>' +
      '<label>Ciclo<select name="ciclo">' + [1, 3, 6, 12].map(function (n) { return op(String(n), n === 1 ? 'Mensual' : n + ' meses', String(F.ciclo) === String(n)); }).join('') + '</select></label>' +
      '<label style="display:flex;gap:8px;align-items:center;font-size:14px;color:#eef1f4"><input type="checkbox" name="pagado"' + (F.pagado ? ' checked' : '') + ' style="width:auto"> Ya pagó (registra el pago de hoy)</label>' +
      (F.msg ? '<div class="msg ' + (F.mal ? 'bad' : 'ok') + '">' + esc(F.msg) + '</div>' : '') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" type="submit"' + (F.enviando ? ' disabled' : '') + '>' + (F.enviando ? 'Agregando…' : 'Agregar cliente') + '</button><button class="btn" type="button" data-clix="1">Cerrar</button></div></form>';
  }
  function leerFormCli(f) {
    var d = new FormData(f); S.cli.nombre = String(d.get('nombre') || ''); S.cli.telefono = String(d.get('telefono') || ''); S.cli.plat = String(d.get('plat') || ''); S.cli.correo = String(d.get('correo') || ''); S.cli.precio = String(d.get('precio') || ''); S.cli.ciclo = String(d.get('ciclo') || '1'); S.cli.pagado = d.get('pagado') === 'on';
  }
  async function enviarCliente(f, o) {
    leerFormCli(f); var F = S.cli;
    if (!F.nombre.trim() || !F.telefono.trim() || !F.plat || !F.correo) { F.msg = 'Completa nombre, teléfono, plataforma y cuenta madre.'; F.mal = true; return pintar(); }
    var precio = F.precio.trim() === '' ? null : Number(F.precio.replace(',', '.'));
    if (precio !== null && !isFinite(precio)) { F.msg = 'El precio no es válido.'; F.mal = true; return pintar(); }
    if (!window.confirm('Agregar a ' + F.nombre.trim() + ' en ' + o.nombre + ' (cuenta ' + F.correo + ')?')) return;
    F.enviando = true; F.msg = ''; pintar();
    try {
      var m = await window.NX_G.agregarCliente({ empresa: o.id, nombre: F.nombre.trim(), telefono: F.telefono.trim(), plataforma: F.plat, correo: F.correo, precio: precio, ciclo: Number(F.ciclo) || 1, pagado: !!F.pagado });
      await auditar('cliente_agregado', null, { nombre: F.nombre.trim(), empresa: o.nombre });
      S.cli = { open: true, nombre: '', telefono: '', plat: F.plat, correo: '', precio: '', ciclo: '1', pagado: false, msg: m + ' Puedes agregar otro.', mal: false };
      window.NX_G.load(); setTimeout(pintar, 2500);
    } catch (er) { F.enviando = false; F.msg = er.message; F.mal = true; }
    pintar();
  }


  /* ---------- «Por cobrar»: lista ordenada de pendientes con filtros y acciones ---------- */
  function pcItems(o, g) {
    var c = g.calc(o);
    return c.cli.filter(function (x) { return x.estado === 'activa'; }).map(function (x) {
      var d = x.dias == null ? 999 : x.dias;
      return { id: x.id, n: x.cliente || '—', t: x.telefono || '', p: x.plataforma || 'Sin plataforma', c: x.correo || 'sin correo', v: x.vence ? String(x.vence).slice(0, 10) : '', m: Number(x.p || 0) * (x.moneda === 'USD' ? g.tcv : 1), d: d, cerrado: !!x.acceso_cerrado };
    });
  }
  function pcCat(x) { return x.d < 0 ? 'venc' : x.d === 0 ? 'hoy' : x.d <= 7 ? 'sem' : 'mas'; }
  function pcFila(x, g) {
    var P = S.pc, col = x.d < 0 ? '#f87171' : x.d === 0 ? '#facc15' : x.d <= 7 ? '#38bdf8' : '#86efac';
    var txt = x.d === 999 ? 'sin fecha' : x.d < 0 ? 'venció hace ' + (-x.d) + ' d' : x.d === 0 ? 'vence hoy' : 'vence en ' + x.d + ' d';
    var b = function (k, t) { return '<button class="btn" style="padding:5px 10px" data-pca="' + k + '" data-id="' + esc(x.id) + '" data-nom="' + esc(x.n) + '">' + t + '</button>'; };
    var acc = b('avisar', x.d < 0 ? 'Recordar cobro' : 'Recordar') + b('pagado', 'Pagó') + (x.d < 0 ? b('no_renovara', 'No renovará') : '');
    return '<div class="row" style="flex-wrap:wrap"><input type="checkbox" data-pcs="' + esc(x.id) + '"' + (P.sel[x.id] ? ' checked' : '') + ' style="width:auto">' +
      '<div style="flex:1 1 200px"><b>' + esc(x.n) + '</b> <span class="peq">' + esc(x.t) + '</span><div class="peq">' + esc(x.p) + ' · <span class="mono">' + esc(x.c) + '</span></div></div>' +
      '<div style="text-align:right"><b>' + g.money(x.m) + '</b><div class="peq" style="color:' + col + '">' + txt + (x.v ? ' · ' + esc(x.v.slice(5)) : '') + '</div></div>' +
      (P.hecho[x.id] ? '<span class="pill" style="color:#86efac">' + esc(P.hecho[x.id]) + '</span>' : '') + '<div style="display:flex;gap:6px;flex-wrap:wrap">' + acc + '</div></div>';
  }
  function pcGrupo(tit, punto, items, sub, g) {
    var tot = items.reduce(function (s, x) { return s + x.m; }, 0);
    return '<div class="card" style="padding:0;overflow:hidden"><div class="row" style="background:#0d1115;cursor:pointer" data-pcg="1"><span class="dot" style="background:' + punto + '"></span><b style="flex:1">' + esc(tit) + ' <span class="peq">· ' + items.length + '</span></b><span class="peq">' + esc(sub || '') + '</span><b>' + g.money(tot) + '</b></div><div class="pcb">' + items.map(function (x) { return pcFila(x, g); }).join('') + '</div></div>';
  }
  function vPorCobrar(o, g) {
    if (!S.pc) S.pc = { modo: 'urg', f: 'todo', plat: '', q: '', sel: {}, hecho: {} };
    var P = S.pc, all = pcItems(o, g), q = P.q.toLowerCase();
    var L = all.filter(function (x) { return (P.f === 'todo' || pcCat(x) === P.f) && (!P.plat || x.p === P.plat) && (!q || (x.n + x.t + x.c).toLowerCase().indexOf(q) >= 0); });
    var cat = { venc: [0, 0], hoy: [0, 0], sem: [0, 0], mas: [0, 0] }, tot = 0;
    all.forEach(function (x) { cat[pcCat(x)][0]++; cat[pcCat(x)][1] += x.m; tot += x.m; });
    var kd = [['todo', 'Por cobrar', all.length, tot, '', ''], ['venc', 'Vencidos', cat.venc[0], cat.venc[1], '#f87171', 'no pagaron: libera su cupo'], ['hoy', 'Vencen hoy', cat.hoy[0], cat.hoy[1], '#facc15', ''], ['sem', 'Próximos 7 días', cat.sem[0], cat.sem[1], '#38bdf8', ''], ['mas', 'Más adelante', cat.mas[0], cat.mas[1], '#86efac', '']];
    var h = '<div class="g" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))">' + kd.map(function (k) { return '<button class="card kpi" data-pcf="' + k[0] + '" style="text-align:left;cursor:pointer;' + (P.f === k[0] ? 'outline:2px solid #38bdf8' : '') + '"><span class="peq">' + k[1] + '</span><b style="color:' + (k[4] || '#eef1f4') + '">' + g.money(k[3]) + '</b><span class="peq">' + k[2] + ' cliente(s)' + (k[5] ? ' · ' + k[5] : '') + '</span></button>'; }).join('') + '</div>';
    var plats = [''].concat(all.map(function (x) { return x.p; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort());
    h += '<div class="card" style="gap:10px"><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="pc-q" type="search" value="' + esc(P.q) + '" placeholder="Buscar cliente, teléfono o correo…" style="flex:1 1 220px" autocomplete="off">' +
      [['urg', 'Por urgencia'], ['cuenta', 'Por cuenta madre'], ['plat', 'Por plataforma']].map(function (m) { return '<button class="btn' + (P.modo === m[0] ? ' pri' : '') + '" data-pcm="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' + plats.map(function (p) { return '<button class="btn' + (P.plat === p ? ' pri' : '') + '" style="padding:4px 11px;border-radius:99px" data-pcp="' + esc(p) + '">' + (p ? esc(p) : 'Todas las plataformas') + '</button>'; }).join('') + '</div></div>';
    if (!L.length) return h + '<div class="card mut">Nada con esos filtros.</div>';
    if (P.modo === 'urg') {
      [['venc', 'Vencidos · no pagaron', '#f87171', 'libera cupos'], ['hoy', 'Vencen hoy', '#facc15', ''], ['sem', 'Próximos 7 días', '#38bdf8', ''], ['mas', 'Más adelante', '#86efac', '']].forEach(function (gr) {
        var it = L.filter(function (x) { return pcCat(x) === gr[0]; }).sort(function (a, b) { return a.d - b.d; }); if (it.length) h += pcGrupo(gr[1], gr[2], it, gr[3], g);
      });
    } else {
      var key = P.modo === 'cuenta' ? 'c' : 'p', m = {}; L.forEach(function (x) { (m[x[key]] = m[x[key]] || []).push(x); });
      Object.keys(m).sort().forEach(function (k) { var it = m[k].sort(function (a, b) { return a.d - b.d; }), v = it.filter(function (x) { return x.d < 0; }).length; h += pcGrupo(k, v ? '#facc15' : '#86efac', it, (P.modo === 'cuenta' ? 'cuenta madre · ' : '') + (v ? v + ' sin pagar' : 'al día'), g); });
    }
    var n = Object.keys(P.sel).filter(function (k) { return P.sel[k]; }).length;
    if (n) h += '<div class="card" style="position:sticky;bottom:12px;flex-direction:row;align-items:center;gap:10px;flex-wrap:wrap;border-color:#38bdf8"><b>' + n + '</b><span class="mut">seleccionados</span><span style="flex:1"></span><button class="btn pri" data-pcbulk="avisar">Recordar cobro a todos</button><button class="btn" data-pcbulk="limpiar">Quitar selección</button></div>';
    return h;
  }
  async function pcAccion(kind, ids, nom) {
    var o = subActual(), g = gest(), P = S.pc, ok = 0, fallos = [];
    var txt = { avisar: 'Enviar recordatorio de cobro a', pagado: 'Registrar el pago de', no_renovara: 'Sacar de Cobros y liberar el cupo de' }[kind];
    if (!window.confirm(txt + ' ' + (ids.length > 1 ? ids.length + ' clientes' : (nom || 'este cliente')) + '?')) return;
    for (var i = 0; i < ids.length; i++) {
      try { var msg = await window.NX_G.accion(o.id, kind, ids[i]); P.hecho[ids[i]] = kind === 'avisar' ? 'Recordatorio enviado' : kind === 'pagado' ? 'Pago registrado' : 'Salió de Cobros'; ok++; } catch (er) { fallos.push(er.message); if (/0288|0294|Falta aplicar/.test(er.message)) break; }
    }
    try { await auditar('cobro_' + kind, null, { cantidad: ok, empresa: o.nombre }); } catch (er) {}
    P.sel = {}; aviso(ok + ' listo(s).' + (fallos.length ? ' ' + fallos.length + ' no: ' + fallos[0] : ''), !ok && fallos.length > 0);
    window.NX_G.load(); pintar(); setTimeout(pintar, 2500);
  }

  /* ---------- Sub-empresas dentro de NEXO AUTOMATIC ---------- */
  async function cargarPagos() {
    if (S.pagosCarga || !window.NX_G || !window.NX_G.pagos) return; S.pagosCarga = true;
    try { S.pagos = await window.NX_G.pagos(); } catch (er) { S.pagos = { error: er.message }; }
    S.pagosCarga = false; pintar();
  }
  function pagoDe(o) { var p = S.pagos && S.pagos.pagos; return p ? (p.empresas || []).filter(function (x) { return x.id === o.id; })[0] || null : null; }
  function bloquePago(o, g) {
    var pg = pagoDe(o); if (!pg) return '';
    var est = { active: 'Plan activo', pending: 'Pendiente de activar', past_due: 'En mora', expired: 'Vencido', sin_plan: 'Sin plan' }[pg.estado] || pg.estado;
    var col = pg.vencido || pg.estado === 'past_due' || pg.estado === 'expired' ? '#f87171' : pg.estado === 'active' ? '#86efac' : '#facc15';
    return '<div style="border-top:1px solid #1f262e;padding-top:10px;display:grid;gap:4px;font-size:13px"><div style="display:flex;gap:8px;align-items:center"><span class="mut" style="flex:1">Paga a NEXO AUTOMATIC</span><span class="pill" style="color:' + col + '">' + esc(est) + '</span></div>' +
      '<div style="display:flex"><span class="mut" style="flex:1">Plan' + (pg.plan ? ' · ' + esc(pg.plan) : '') + '</span><b>' + g.money(pg.mensualidad) + ' /mes</b></div>' +
      '<div style="display:flex"><span class="mut" style="flex:1">Vence</span><b>' + esc(pg.vence || '—') + (pg.dias_plan != null ? ' <span class="peq">(' + (pg.dias_plan < 0 ? 'hace ' + Math.abs(pg.dias_plan) : 'en ' + pg.dias_plan) + ' d)</span>' : '') + '</b></div>' +
      '<div style="display:flex"><span class="mut" style="flex:1">Pagado este mes / total</span><b>' + g.money(pg.pagado_pen_mes) + ' / ' + g.money(pg.pagado_pen_total) + '</b></div>' +
      (pg.debe_pen ? '<div style="display:flex"><span class="mut" style="flex:1">Debe</span><b style="color:#f87171">' + g.money(pg.debe_pen) + '</b></div>' : '') +
      (pg.vouchers_por_revisar && pg.vouchers_por_revisar.length ? '<div class="peq" style="color:#facc15">' + pg.vouchers_por_revisar.length + ' voucher(s) por revisar en el Panel Maestro de NEXO AUTOMATIC</div>' : '') + '</div>';
  }
  function esAuto(f) { return normN(f.nombre) === 'nexoautomatic'; }
  function subsG() { var g = gest(); return g && g.G && Array.isArray(g.G.empresas) ? g.G.empresas : []; }
  function subActual() { return subsG().filter(function (o) { return o.id === S.sub; })[0] || null; }
  function finDe(o, g) {
    var F = g.fin || { empresas: [], movs: [], pend: [] }, fe = F.empresas.filter(function (x) { return x.src === o.id; })[0] || F.empresas.filter(function (x) { return normN(x.nombre) === normN(o.nombre); })[0];
    var mv = fe ? F.movs.filter(function (x) { return x.empresa === fe.id; }) : [], pd = fe ? F.pend.filter(function (x) { return x.empresa === fe.id; }) : [], vivo = false;
    if (!mv.length && !pd.length) {
      // Sin registros en NEXO Finance: se arma en vivo con lo que dice NEXO AUTOMATIC (cobros pagados y clientes por cobrar).
      vivo = true; var c = g.calc(o);
      mv = (o.cobros || []).filter(function (x) { return x.pagado_el; }).map(function (x) { return { tipo: 'ingreso', monto: Number(x.monto || 0), moneda: x.moneda === 'USD' ? 'USD' : 'PEN', fecha: String(x.pagado_el).slice(0, 10), categoria: x.concepto || 'Cobro', nota: x.cliente || '' }; });
      if (c.T.costo) mv.push({ tipo: 'gasto', monto: c.T.costo, moneda: 'PEN', fecha: hoyISO(), categoria: 'Cuentas madre (costo mensual)', nota: 'inversión del mes' });
      pd = c.cli.filter(function (x) { return x.estado !== 'cerrada'; }).map(function (x) { return { lado: 'cobrar', contra: x.cliente, concepto: x.plataforma || '', total: Number(x.p || 0), moneda: x.moneda === 'USD' ? 'USD' : 'PEN', vence: x.vence ? String(x.vence).slice(0, 10) : hoyISO(), pagos: [] }; });
      return { fe: fe || { id: 'vivo' }, movs: mv, pend: pd, saldo: function (p) { return p.total; }, vivo: true };
    }
    return { fe: fe || null, movs: mv, pend: pd, saldo: F.saldo, vivo: vivo };
  }
  function pen(x, g) { return Number(x.monto || 0) * (x.moneda === 'USD' ? g.tcv : 1); }
  function tarjetaSub(o, g) {
    var r = resumenG(o, g), c = r.c, mal = c.morosos.length;
    return '<div class="card" style="border-left:3px solid ' + (mal ? '#f87171' : '#86efac') + '"><div style="display:flex;gap:10px;align-items:center"><b style="flex:1;font:700 16px \'Inter Tight\',Inter">' + esc(o.nombre) + '</b>' + (mal ? '<span class="pill" style="color:#f87171;border-color:#4a2424">' + mal + ' sin pagar</span>' : '<span class="pill" style="color:#86efac">Al día</span>') + '</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;font-size:13px"><span class="mut">Clientes activos</span><b style="text-align:right">' + c.activos.length + '</b><span class="mut">Cobrado este mes</span><b style="text-align:right">' + g.money(r.cobradoMes) + '</b><span class="mut">Ganancia del mes</span><b style="text-align:right;color:' + (r.gana < 0 ? '#f87171' : '#86efac') + '">' + g.money(r.gana) + '</b><span class="mut">Por liberar</span><b style="text-align:right">' + (c.morosos.length + c.porCerrar.length) + ' cuenta(s)</b><span class="mut">Deuda</span><b style="text-align:right;color:' + (c.T.deuda ? '#f87171' : '#eef1f4') + '">' + g.money(c.T.deuda) + '</b></div>' +
      '' + bloquePago(o, g) + '<div><button class="btn pri" data-sub="' + esc(o.id) + '">Entrar</button></div></div>';
  }
  function vSubs(f) {
    var g = gest(), h = cabecera(f);
    if (!g || !g.G || !Array.isArray(g.G.empresas)) return h + (S.fin ? '<p class="mut">Cargando las empresas de NEXO AUTOMATIC…</p>' : '<div class="aviso"><b>NEXO AUTOMATIC no está conectado.</b><br>Pega el código de tu cuenta en NEXO Finance → Administración.</div>');
    var subs = subsG(); if (!S.pagos) cargarPagos();
    var pp = S.pagos && S.pagos.pagos, resumenP = pp ? '<div class="g g3">' + kpiH('Pagado a NEXO AUTOMATIC este mes', g.money(pp.totales.pagado_mes), 'planes de tus empresas', 'ok') + kpiH('Planes vencidos que deben', g.money(pp.totales.debe), '', pp.totales.debe ? 'mal' : 'ok') + kpiH('Vouchers por revisar', String(pp.totales.vouchers_por_revisar), 'en el Panel Maestro', pp.totales.vouchers_por_revisar ? 'aviso' : 'ok') + '</div>' : S.pagos && S.pagos.sin_ruta ? '<div class="aviso">Los pagos de cada empresa a NEXO AUTOMATIC aparecerán cuando se publique la ruta de pagos en NEXO AUTOMATIC.</div>' : S.pagos && S.pagos.error ? '<div class="peq" style="color:#8b95a1">Los pagos de las empresas a NEXO AUTOMATIC aún no están disponibles (se activan al publicar la ruta de pagos en NEXO AUTOMATIC).</div>' : '';
    return h + resumenP + '<div><h3 style="margin:0 0 4px">Empresas que trabajan con NEXO AUTOMATIC · ' + subs.length + '</h3><p class="mut" style="margin:0">Entra a cada una para ver sus finanzas, movimientos, cobros y cuentas.</p></div><div class="g gc">' + subs.map(function (o) { return tarjetaSub(o, g); }).join('') + '</div>';
  }
  function vSub(f, o) {
    var g = gest(), r = resumenG(o, g), fd = finDe(o, g), tab = S.subtab || 'cobros', ahora = hoyISO().slice(0, 7);
    if (!S.cli) S.cli = { open: false, nombre: '', telefono: '', plat: '', correo: '', precio: '', ciclo: '1', pagado: false };
    var ing = 0, gas = 0, ingM = 0, gasM = 0;
    fd.movs.forEach(function (x) { var v = pen(x, g); if (x.tipo === 'ingreso') { ing += v; if (String(x.fecha).slice(0, 7) === ahora) ingM += v; } else if (x.tipo === 'gasto') { gas += v; if (String(x.fecha).slice(0, 7) === ahora) gasM += v; } });
    var tabs = [['cobros', 'Cobros y cuentas'], ['finanzas', 'Finanzas propias'], ['movs', 'Movimientos · ' + fd.movs.length], ['pend', 'Por cobrar · ' + pcItems(o, g).length]];
    var h = '<header><button class="btn" data-ir="' + f.id + '">← ' + esc(f.nombre) + '</button> <span class="mut" style="margin-left:8px">/</span> <h1 style="display:inline;margin-left:8px">' + esc(o.nombre) + '</h1><button class="btn pri" style="float:right" data-clio="1">+ Agregar cliente</button></header>' + (S.cli.open ? formCliente(o, g) : '') +
      '<div class="g g3">' + kpiH('Cobrado este mes', g.money(r.cobradoMes), r.hoyN + ' pago(s) hoy', 'ok') + kpiH('Ganancia del mes', g.money(r.gana), 'cobrado − costo de cupos cobrados', r.gana < 0 ? 'mal' : 'ok') + kpiH('Vencido sin pagar', g.money(r.c.T.deuda), r.c.morosos.length + ' cliente(s)', r.c.T.deuda ? 'mal' : 'ok') + '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' + tabs.map(function (t) { return '<button class="btn' + (tab === t[0] ? ' pri' : '') + '" data-subtab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (tab === 'cobros') return h + bloqueEmpresaG(o, g);
    if (fd.vivo) h += '<div class="peq" style="color:#8b95a1">En vivo desde NEXO AUTOMATIC: se actualiza solo cada vez que entras o cada minuto. Si registras movimientos de esta empresa en NEXO Finance, aquí se muestran esos.</div>';
    if (tab === 'pend') { var Pp = fd.pend.filter(function (x) { return x.lado === 'pagar' && fd.saldo(x) > 0 && !fd.vivo; }); return h + vPorCobrar(o, g) + (Pp.length ? '<div class="card" style="padding:0"><div class="row"><b>Por pagar</b></div>' + Pp.map(function (x) { return '<div class="row"><span style="flex:1">' + esc(x.contra || x.concepto) + '</span><span class="peq">vence ' + esc(String(x.vence).slice(0, 10)) + '</span><b>' + g.money(fd.saldo(x)) + '</b></div>'; }).join('') + '</div>' : ''); }
    if (!fd.fe) return h + '<div class="aviso"><b>Esta empresa aún no tiene finanzas propias en NEXO Finance.</b><br>Para ver sus ingresos y gastos, créala en NEXO Finance → Empresas y conéctala con «' + esc(o.nombre) + '».</div>';
    if (tab === 'finanzas') return h + '<div class="g g3">' + kpiH('Ingresos del mes', g.money(ingM), 'registrados en Finanzas', 'ok') + kpiH('Gastos del mes', g.money(gasM), '', gasM ? 'aviso' : '') + kpiH('Utilidad del mes', g.money(ingM - gasM), '', ingM - gasM < 0 ? 'mal' : 'ok') + kpiH('Ingresos totales', g.money(ing), '') + kpiH('Gastos totales', g.money(gas), '') + kpiH('Utilidad total', g.money(ing - gas), '', ing - gas < 0 ? 'mal' : 'ok') + '</div>';
    if (tab === 'movs') {
      var L = fd.movs.slice().sort(function (a, b) { return String(b.fecha).localeCompare(String(a.fecha)); }).slice(0, 80);
      return h + '<div class="card" style="padding:0">' + (L.length ? L.map(function (x) { var sg = x.tipo === 'ingreso' ? '+' : '−', c = x.tipo === 'ingreso' ? '#86efac' : x.tipo === 'gasto' ? '#f87171' : '#facc15'; return '<div class="row"><span class="peq" style="flex:0 0 78px">' + esc(String(x.fecha).slice(0, 10)) + '</span><span style="flex:1">' + esc(x.categoria || x.tipo) + ' <span class="peq">' + esc(x.nota || '') + '</span></span><b style="color:' + c + '">' + sg + (x.moneda === 'USD' ? 'US$ ' + Number(x.monto).toFixed(2) : g.money(x.monto)) + '</b></div>'; }).join('') : '<div class="row mut">Sin movimientos.</div>') + '</div>';
    }
    var P = fd.pend.filter(function (x) { return fd.saldo(x) > 0; });
    return h + '<div class="card" style="padding:0">' + (P.length ? P.map(function (x) { var cob = x.lado === 'cobrar', venc = String(x.vence) < hoyISO(); return '<div class="row"><span class="pill" style="color:' + (cob ? '#86efac' : '#facc15') + '">' + (cob ? 'Por cobrar' : 'Por pagar') + '</span><span style="flex:1">' + esc(x.contra || x.concepto) + ' <span class="peq">' + esc(x.concepto || '') + '</span></span><span class="peq" style="color:' + (venc ? '#f87171' : '#8b95a1') + '">vence ' + esc(String(x.vence).slice(0, 10)) + '</span><b>' + (x.moneda === 'USD' ? 'US$ ' + fd.saldo(x).toFixed(2) : g.money(fd.saldo(x))) + '</b></div>'; }).join('') : '<div class="row mut">Nada pendiente.</div>') + '</div>';
  }
  async function cargarNegocio(id) {
    S.negCarga[id] = true; pintar();
    try { S.neg[id] = await llamar('/api/negocio', { empresa_id: id }); } catch (e) { S.neg[id] = { error_empresa: e.message }; }
    S.negCarga[id] = false; pintar();
  }
  function vNegocio(f) {
    if (esAuto(f)) { var so = S.sub ? subActual() : null; return so ? vSub(f, so) : vSubs(f); }
    var h = cabecera(f), j = S.neg[f.id], g = gest();
    // Si la empresa está en NEXO AUTOMATIC, se muestra su gestión directamente.
    var o = g && g.G && Array.isArray(g.G.empresas) ? g.G.empresas.filter(function (x) { return normN(x.nombre) === normN(f.nombre) && x.clientes; })[0] : null;
    if (o) return h + bloqueEmpresaG(o, g);
    if (S.negCarga[f.id] || !j) return h + '<p class="mut">Cargando el resumen del negocio…</p>';
    if (j.falta) return h + faltaCon(j);
    if (j.sin_endpoint) return h + '<div class="aviso"><b>' + esc(j.mensaje) + '</b><br>Esta empresa aún no está conectada a la gestión de NEXO Admin. Si es parte de NEXO AUTOMATIC, aparece en «Finanzas y cobros».</div>';
    if (j.error_empresa) return h + '<div class="msg bad">' + esc(j.error_empresa) + (/402|egress|cuota|limit/i.test(j.error_empresa) ? ' (la base de datos está limitada hasta el 11 de diciembre)' : '') + '</div><div><button class="btn" data-recargar-neg="' + f.id + '">Reintentar</button></div>';
    var out = h;
    if (j.alertas && j.alertas.length) out += '<div class="card"><h3>Alertas</h3>' + j.alertas.map(function (a) { var c = a.nivel === 'mal' ? '#f87171' : a.nivel === 'aviso' ? '#facc15' : '#38bdf8'; return '<div style="display:flex;gap:10px"><span class="dot" style="background:' + c + ';margin-top:6px"></span><span>' + esc(a.texto) + '</span></div>'; }).join('') + '</div>';
    out += '<div class="g g3">' + (j.kpis || []).map(function (k) { return kpiH(k.t, k.v, k.n, k.tono === 'ok' ? 'ok' : k.tono === 'aviso' ? 'aviso' : k.tono === 'mal' ? 'mal' : ''); }).join('') + '</div>';
    if (j.vouchers && j.vouchers.length) out += '<div class="card" style="padding:0"><div style="padding:14px 16px;border-bottom:1px solid #1f262e"><h3>Aprobar vouchers · ' + j.vouchers.length + '</h3></div>' + j.vouchers.map(function (v) { var b = function (k, t, c) { return '<button class="btn' + (c || '') + '" style="padding:5px 10px" data-vch="' + k + '" data-emp="' + f.id + '" data-id="' + esc(v.id) + '" data-nom="' + esc(v.cliente) + '">' + t + '</button>'; }; return '<div class="row" style="flex-wrap:wrap"><div style="flex:1 1 220px"><b>' + esc(v.cliente) + '</b><div class="peq">' + esc(v.concepto) + ' · ' + esc(v.metodo) + ' · ' + esc(v.fecha) + '</div></div><b>' + esc(v.monto) + '</b><div style="display:flex;gap:6px;flex-wrap:wrap">' + b('voucher', 'Ver voucher') + b('aprobar', 'Aprobar', ' pri') + b('rechazar', 'Rechazar') + '</div></div>'; }).join('') + '</div>';
    (j.secciones || []).forEach(function (sec) { out += '<div class="card" style="padding:0"><div style="padding:14px 16px;border-bottom:1px solid #1f262e"><h3>' + esc(sec.titulo) + ' <span class="peq">· ' + sec.filas.length + '</span></h3></div>' + tablaH(sec.columnas, sec.filas, 'Sin datos.') + '</div>'; });
    if (j.cuentasPago && j.cuentasPago.length) out += '<div class="card"><h3>Mis cuentas de pago</h3>' + j.cuentasPago.map(function (p) { return '<div style="display:flex;gap:10px"><span class="mut" style="flex:0 0 110px">' + esc(p.etiqueta) + '</span><span class="mono">' + esc(p.valor) + '</span></div>'; }).join('') + '</div>';
    return out;
  }

  function vGeneral() {
    var n = S.filas.length, ok = 0, av = 0, ca = 0; S.filas.forEach(function (f) { var e = S.estado[f.id]; if (!e) return; if (e.estado === 'en_linea') ok++; else if (e.estado === 'sin_url') av++; else ca++; });
    var h = bloqueAlertas(8) + '<div><h1>Todas tus empresas</h1><p class="mut" style="margin:8px 0 0">Lo que necesita atención aparece primero.' + (S.revisadoEn ? ' Última revisión: ' + esc(S.revisadoEn) : '') + '</p></div>' +
      '<div class="g" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">' + [['Empresas', n, '#eef1f4'], ['En línea', ok, '#86efac'], ['Con aviso', av, '#facc15'], ['Caídas', ca, ca ? '#f87171' : '#eef1f4']].map(function (k) { return '<div class="card kpi"><span class="peq" style="color:#8b95a1">' + k[0] + '</span><b style="color:' + k[2] + '">' + k[1] + '</b></div>'; }).join('') + '</div><div class="g gc">';
    S.filas.slice().sort(function (a, b) { var o = function (f) { var e = S.estado[f.id]; return !e ? 1 : e.estado === 'en_linea' ? 2 : 0; }; return o(a) - o(b); }).forEach(function (f) {
      var e = S.estado[f.id];
      h += '<div class="card" style="border-left:3px solid ' + color(e) + '"><div style="display:flex;gap:10px;align-items:center"><b style="flex:1;font:700 16px \'Inter Tight\',Inter">' + esc(f.nombre) + '</b><span class="peq" style="color:' + color(e) + ';font-weight:600">' + esc(etiqueta(e)) + '</span></div><div class="mut" style="flex:1;font-size:13px">' + esc(f.notas || 'Sin notas.') + '</div><div><button class="btn" data-ir="' + f.id + '">Entrar</button></div></div>';
    });
    return h + '</div>';
  }

  function cabecera(f) { var e = S.estado[f.id]; return '<header style="display:flex;flex-wrap:wrap;gap:14px 20px;align-items:flex-start"><div style="flex:1 1 320px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h1>' + esc(f.nombre) + '</h1><span class="pill" style="color:' + color(e) + '">' + esc(etiqueta(e)) + '</span></div>' + (f.notas ? '<p class="mut" style="margin:8px 0 0;max-width:62ch">' + esc(f.notas) + '</p>' : '') + '</div><div style="display:flex;flex-wrap:wrap;gap:8px">' + links(f) + '<button class="btn" data-edit="' + f.id + '">Editar empresa</button></div></header>'; }

  function formEmpresa() {
    var f = S.editando !== 'nueva' ? S.filas.filter(function (x) { return x.id === S.editando; })[0] || {} : {};
    function c(k, l, ph) { return '<label>' + l + '<input name="' + k + '" value="' + esc(f[k] || '') + '" placeholder="' + esc(ph || '') + '" autocomplete="off"></label>'; }
    return '<form id="nx-form" class="card"><h3>' + (f.id ? 'Editar empresa' : 'Nueva empresa') + '</h3>' + c('nombre', 'Nombre', 'NEXO TIENDAS') + c('url', 'Dirección web', 'https://…') + c('repo', 'Repositorio de GitHub (dueño/nombre)', 'propiedadnexo-tienda/nexo-tiendas') + c('vercel_proyecto', 'Proyecto en Vercel', 'nexo-tiendas') + c('supabase_ref', 'Código del proyecto Supabase', 'abcdefghijklmnopqrst') +
      '<label>Notas<textarea name="notas" rows="3">' + esc(f.notas || '') + '</textarea></label><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" type="submit">Guardar</button><button class="btn" type="button" data-cancel="1">Cancelar</button>' + (f.id ? '<button class="btn pel" type="button" data-del="' + f.id + '" style="margin-left:auto">Quitar del panel</button>' : '') + '</div></form>';
  }

  function vResumen(f) {
    var e = S.estado[f.id], ints = [['Web', e ? etiqueta(e) : 'Sin revisar', color(e)], ['Repositorio (GitHub)', f.repo ? (S.integ.github ? 'Conectado' : 'Falta conectar el token') : 'Sin repositorio', f.repo && S.integ.github ? '#86efac' : '#facc15'], ['Despliegues (Vercel)', f.vercel_proyecto ? (S.integ.vercel ? 'Conectado' : 'Falta conectar el token') : 'Sin proyecto', f.vercel_proyecto && S.integ.vercel ? '#86efac' : '#facc15'], ['Base de datos', f.supabase_ref ? (S.integ.datos && S.integ.datos[f.id] ? 'Conectada' : 'Falta conectar la clave') : 'Sin proyecto Supabase', f.supabase_ref && S.integ.datos && S.integ.datos[f.id] ? '#86efac' : '#facc15']];
    return cabecera(f) + (S.editando ? formEmpresa() : '') + '<div class="card"><h3>Conexiones</h3>' + ints.map(function (i) { return '<div style="display:flex;gap:10px;align-items:center"><span class="dot" style="background:' + i[2] + '"></span><span style="flex:1">' + i[0] + '</span><span class="mut" style="font-size:13px">' + esc(i[1]) + '</span></div>'; }).join('') + '</div>';
  }

  function faltaCon(j, extra) {
    return '<div class="aviso"><b>' + esc(j.mensaje) + '</b>' + (j.variable ? '<br>En Vercel → proyecto nexo-finance → Settings → Environment Variables, crea <span class="mono">' + esc(j.variable) + '</span> con la clave y vuelve a publicar.' : '') + (extra || '') + '</div>';
  }

  async function abrirDatos() {
    S.datos = null; S.tabla = null; S.filasT = null; S.editFila = null; pintar();
    try { S.datos = await llamar('/api/datos', { accion: 'tablas', empresa_id: S.sel }); } catch (e) { S.datos = { error: e.message }; }
    pintar();
  }
  async function abrirTabla(t) {
    S.tabla = t; S.filasT = null; S.editFila = null; pintar();
    try { S.filasT = await llamar('/api/datos', { accion: 'filas', empresa_id: S.sel, tabla: t }); } catch (e) { S.filasT = { error: e.message }; } pintar();
  }
  function vDatos(f) {
    var h = cabecera(f), d = S.datos;
    if (!d) return h + '<p class="mut">Cargando…</p>';
    if (d.error) return h + '<div class="msg bad">' + esc(d.error) + '</div>';
    if (d.falta) return h + faltaCon(d);
    if (S.tabla) {
      var t = S.filasT; h += '<div><button class="btn" data-volver="1">← Tablas</button> <b class="mono" style="margin-left:8px">' + esc(S.tabla) + '</b></div>';
      if (!t) return h + '<p class="mut">Cargando…</p>'; if (t.error) return h + '<div class="msg bad">' + esc(t.error) + '</div>';
      if (S.editFila != null) {
        var fila = t.filas[S.editFila], ed = t.columnas.filter(function (c) { return t.pk.indexOf(c) < 0 && (fila[c] === null || typeof fila[c] !== 'object'); });
        return h + '<form id="nx-fila" class="card"><h3>Editar fila</h3>' + ed.map(function (c) { return '<label>' + esc(c) + '<input name="' + esc(c) + '" value="' + esc(fila[c] == null ? '' : fila[c]) + '" data-orig="' + esc(fila[c] == null ? '' : fila[c]) + '"></label>'; }).join('') + '<div style="display:flex;gap:8px"><button class="btn pri" type="submit">Revisar y guardar</button><button class="btn" type="button" data-cancel-fila="1">Cancelar</button></div></form>';
      }
      h += '<div class="card" style="padding:0"><div class="tab"><table><thead><tr>' + t.columnas.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + (t.pk.length ? '<th></th>' : '') + '</tr></thead><tbody>' +
        t.filas.map(function (r, i) { return '<tr>' + t.columnas.map(function (c) { var v = r[c]; return '<td title="">' + esc(v !== null && typeof v === 'object' ? JSON.stringify(v) : v) + '</td>'; }).join('') + (t.pk.length ? '<td><button class="btn" data-fila="' + i + '" style="padding:5px 10px">Editar</button></td>' : '') + '</tr>'; }).join('') + '</tbody></table></div></div><p class="peq">Se muestran las primeras 50 filas' + (t.total ? ' de ' + esc(t.total) : '') + '.' + (t.pk.length ? '' : ' Esta tabla no tiene clave primaria, solo se puede ver.') + '</p>';
      return h;
    }
    return h + '<div class="card" style="padding:0"><div style="padding:14px 16px;border-bottom:1px solid #1f262e" class="mut">Elige una tabla. Cada guardado pide confirmar y queda en el historial.</div>' +
      d.tablas.map(function (t) { return '<div class="row"><span class="mono" style="flex:1">' + esc(t.tabla) + '</span><span class="peq">' + t.columnas + ' columnas</span><button class="btn" data-tabla="' + esc(t.tabla) + '">Ver y editar</button></div>'; }).join('') + '</div>';
  }

  async function abrirCodigo() {
    S.arbol = null; S.archivo = null; pintar();
    try { S.arbol = await llamar('/api/codigo', { accion: 'arbol', empresa_id: S.sel }); } catch (e) { S.arbol = { error: e.message }; } pintar();
  }
  async function abrirArchivo(ruta) {
    S.archivo = { ruta: ruta, cargando: true }; pintar();
    try { var j = await llamar('/api/codigo', { accion: 'leer', empresa_id: S.sel, ruta: ruta }); S.archivo = { ruta: ruta, sha: j.sha, orig: j.texto, texto: j.texto, revisando: false }; } catch (e) { S.archivo = { ruta: ruta, error: e.message }; } pintar();
  }
  function diff(a, b) {
    var A = a.split('\n'), B = b.split('\n'), out = [], i = 0, j = 0;
    while (i < A.length || j < B.length) {
      if (A[i] === B[j]) { i++; j++; continue; }
      var k = B.indexOf(A[i], j), m = A.indexOf(B[j], i);
      if (i < A.length && (k < 0 || k - j > 6) && (m < 0 || m - i > 6 || j >= B.length)) { out.push('<span class="m">- ' + esc(A[i]) + '</span>'); i++; if (j < B.length && (m < 0 || m - i > 6)) { out.push('<span class="p">+ ' + esc(B[j]) + '</span>'); j++; } }
      else if (j < B.length && k !== j) { out.push('<span class="p">+ ' + esc(B[j]) + '</span>'); j++; }
      else { out.push('<span class="m">- ' + esc(A[i]) + '</span>'); i++; }
      if (out.length > 400) { out.push('… (hay más cambios)'); break; }
    }
    return out.join('\n');
  }
  function vCodigo(f) {
    var h = cabecera(f), a = S.arbol;
    if (!a) return h + '<p class="mut">Cargando…</p>'; if (a.error) return h + '<div class="msg bad">' + esc(a.error) + '</div>'; if (a.falta) return h + faltaCon(a, '<br>Crea un token fino en GitHub (Settings → Developer settings → Fine-grained tokens) con permiso «Contents: Read and write» sobre tus repositorios.');
    var lista = '<div class="card"><h3>Archivos de ' + esc(f.repo) + '</h3><div class="peq">Rama ' + esc(a.rama) + '</div><div class="arch">' + a.archivos.map(function (x) { return '<button data-arch="' + esc(x.ruta) + '" class="' + (S.archivo && S.archivo.ruta === x.ruta ? 'on' : '') + '">' + esc(x.ruta) + '</button>'; }).join('') + '</div></div>';
    var ed = '<div class="card"><h3>Selecciona un archivo</h3><p class="mut" style="margin:0">Cambia el texto, revisa qué cambia y publica. Vercel publica solo y puedes deshacer.</p></div>';
    var x = S.archivo;
    if (x) {
      if (x.cargando) ed = '<div class="card"><p class="mut">Abriendo…</p></div>'; else if (x.error) ed = '<div class="msg bad">' + esc(x.error) + '</div>';
      else if (x.revisando) { ed = '<div class="card"><h3>Revisar cambio en ' + esc(x.ruta) + '</h3><div class="dif">' + (diff(x.orig, x.texto) || 'Sin cambios.') + '</div><label>Mensaje del cambio<input id="nx-msg" value="' + esc(x.mensaje || 'Cambio en ' + x.ruta) + '"></label><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" data-publicar="1"' + (x.orig === x.texto ? ' disabled' : '') + '>Confirmar y publicar</button><button class="btn" data-seguir="1">Seguir editando</button></div></div>'; }
      else { ed = '<div class="card"><h3>' + esc(x.ruta) + '</h3><textarea class="cod" id="nx-txt" spellcheck="false">' + esc(x.texto) + '</textarea><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" data-revisar="1">Revisar cambios</button><button class="btn" data-cerrar-arch="1">Cerrar</button></div>' + (x.ultimo ? '<div class="msg ok">Publicado (commit ' + esc(x.ultimo.slice(0, 7)) + '). <button class="btn" data-deshacer="' + esc(x.ultimo) + '">Deshacer este cambio</button></div>' : '') + '</div>'; }
    }
    return h + '<div class="g g2">' + lista + ed + '</div>';
  }

  async function abrirVersiones() { S.vers = null; pintar(); try { S.vers = await llamar('/api/versiones', { accion: 'listar', empresa_id: S.sel }); } catch (e) { S.vers = { error: e.message }; } pintar(); }
  function vEmergencia(f) {
    var h = cabecera(f), tarjeta = function (t, d, b) { return '<div class="card"><h3>' + t + '</h3><div class="mut" style="flex:1;font-size:13px">' + d + '</div>' + b + '</div>'; };
    h += '<div class="g g2">' +
      tarjeta('Revisar el sistema', 'Mide si la web responde y qué conexiones faltan.', '<div><button class="btn" data-acc="revisar">Revisar ahora</button></div>') +
      tarjeta('Respaldar ahora', 'Descarga una copia de todas las tablas de la base de datos de esta empresa.', '<div><button class="btn" data-acc="respaldo"' + (S.ocupado === 'respaldo' ? ' disabled' : '') + '>' + (S.ocupado === 'respaldo' ? 'Preparando…' : 'Descargar respaldo') + '</button></div>') +
      tarjeta('Reactivar', f.url ? 'Abre el panel de la empresa para reactivar lo suspendido.' : 'Agrega la web de la empresa para usar esto.', f.url ? '<div><a class="btn" href="' + esc(f.url.replace(/\/$/, '')) + '/panel-maestro" target="_blank" rel="noopener">Abrir panel maestro</a></div>' : '') +
      tarjeta('Volver a la versión anterior', 'Si un cambio salió mal, regresa la web a una versión que ya funcionó.', '<div><button class="btn" data-acc="versiones">Ver versiones</button></div>') + '</div>';
    var v = S.vers; if (v) {
      if (v.error) h += '<div class="msg bad">' + esc(v.error) + '</div>'; else if (v.falta) h += faltaCon(v, '<br>El token se crea en Vercel → Account Settings → Tokens.');
      else h += '<div class="card" style="padding:0"><div style="padding:14px 16px;border-bottom:1px solid #1f262e"><h3>Versiones que funcionaron</h3></div>' + (v.versiones.map(function (x, i) { return '<div class="row"><span class="peq" style="flex:0 0 60px">' + hace(x.creado) + '</span><span style="flex:1">' + esc(x.mensaje || x.url) + (i === 0 ? ' <span class="pill">Actual</span>' : '') + '</span>' + (i === 0 ? '' : '<button class="btn" data-restaurar="' + esc(x.id) + '">Volver a esta</button>') + '</div>'; }).join('') || '<div class="row mut">No hay versiones.</div>') + '</div>';
    }
    return h;
  }

  function vHistorial(f) {
    return cabecera(f) + '<div class="card" style="padding:0">' + (S.hist.length ? S.hist.map(function (x) { return '<div class="row"><span class="peq" style="flex:0 0 60px">' + hace(x.creado) + '</span><span style="flex:1"><b>' + esc(x.accion.replace(/_/g, ' ')) + '</b> <span class="peq">' + esc(x.detalle && (x.detalle.nombre || x.detalle.tabla || x.detalle.ruta) || '') + '</span></span></div>'; }).join('') : '<div class="row mut">Aún no hay cambios registrados.</div>') + '</div>';
  }


  /* ===== Soporte (tablet): bot de WhatsApp atendido desde una tablet con la app NEXO Soporte ===== */
  S.sop = S.sop || { bot: null, log: [], cargado: false, codigo: '' };
  function hace(t) { if (!t) return 'nunca'; var m = Math.round((Date.now() - new Date(t).getTime()) / 60000); return m < 1 ? 'hace un momento' : m < 60 ? 'hace ' + m + ' min' : m < 1440 ? 'hace ' + Math.round(m / 60) + ' h' : 'hace ' + Math.round(m / 1440) + ' d'; }
  async function cargarSoporte() {
    var b = await cli.from('soporte_bot').select('*').maybeSingle();
    var l = await cli.from('soporte_log').select('*').order('creado', { ascending: false }).limit(40);
    S.sop.bot = b.data || null; S.sop.log = l.data || []; S.sop.cargado = true; S.sop.err = b.error ? b.error.message : '';
    pintar();
  }
  function vSoporte() {
    var q = S.sop, b = q.bot, on = b && b.activo, vivo = b && b.ultimo_latido && Date.now() - new Date(b.ultimo_latido).getTime() < 15 * 60000;
    var h = '<h2 style="margin:0 0 4px">Soporte por WhatsApp (tablet)</h2><p class="mut" style="margin:0 0 14px">Una tablet con la app NEXO Soporte lee los mensajes del número de soporte y Claude los contesta desde el propio WhatsApp. Lo dudoso (quejas, pagos, fotos) lo deja para una persona.</p>';
    if (q.err) h += '<div class="msg bad">' + esc(q.err) + '</div>';
    if (!q.cargado) return h + '<p class="mut">Cargando…</p>';
    h += '<div class="card"><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><b>Estado</b><span class="pill" style="' + (on ? 'color:#4ade80' : 'color:#f87171') + '">' + (on ? 'Bot encendido' : 'Bot apagado') + '</span><span class="pill" style="' + (vivo ? 'color:#4ade80' : 'color:#fbbf24') + '">Tablet: ' + (vivo ? 'conectada' : (b ? 'sin señal · ' + hace(b.ultimo_latido) : 'sin vincular')) + '</span><span style="flex:1"></span><button class="btn pri" data-sop="toggle">' + (on ? 'Apagar bot' : 'Encender bot') + '</button></div></div>';
    h += '<div class="card"><h3>Instrucciones del bot</h3><p class="mut">Lo único que el bot puede decir: qué vendes, precios, horarios, cómo se paga, preguntas frecuentes y cuándo pasar a una persona. Si algo no está aquí, no lo inventa.</p><textarea id="sop-ins" rows="12" style="width:100%;box-sizing:border-box" maxlength="12000">' + esc(b ? b.instrucciones : '') + '</textarea><div style="margin-top:8px"><button class="btn pri" data-sop="guardar">Guardar instrucciones</button></div></div>';
    h += '<div class="card"><h3>Vincular la tablet</h3><p class="mut">Genera un código, instala la app NEXO Soporte en la tablet y pégalo allí. Un código nuevo desconecta la tablet anterior.' + (b && b.token_fin ? ' Código actual termina en <b class="mono">' + esc(b.token_fin) + '</b>.' : '') + '</p>' +
      (q.codigo ? '<div class="msg ok">Copia este código ahora (no se vuelve a mostrar):<br><input readonly class="mono" style="width:100%;box-sizing:border-box;margin-top:6px" value="' + esc(q.codigo) + '" onfocus="this.select()"></div>' : '') +
      '<button class="btn" data-sop="codigo">' + (b && b.token_fin ? 'Generar código nuevo' : 'Generar código') + '</button></div>';
    h += '<div class="card" style="padding:0"><div style="padding:14px 16px;border-bottom:1px solid #1f262e"><h3 style="margin:0">Lo último que atendió el bot</h3></div>';
    if (!q.log.length) h += '<p class="mut" style="padding:14px 16px;margin:0">Aún no hay mensajes.</p>';
    q.log.forEach(function (x) { var c = x.accion === 'responder' ? '#4ade80' : x.accion === 'derivar' ? '#fbbf24' : x.accion === 'error' ? '#f87171' : '#94a3b8'; h += '<div style="padding:10px 16px;border-bottom:1px solid #1f262e"><div style="display:flex;gap:8px"><b>' + esc(x.chat) + '</b><span class="pill" style="color:' + c + '">' + (x.accion === 'derivar' ? 'necesita persona' : x.accion) + '</span><span class="mut" style="margin-left:auto">' + hace(x.creado) + '</span></div><div class="mut">Cliente: ' + esc(x.entrada) + '</div>' + (x.salida ? '<div>Bot: ' + esc(x.salida) + '</div>' : '') + '</div>'; });
    return h + '</div>';
  }
  async function accionSoporte(a) {
    var q = S.sop, uid = (await cli.auth.getUser()).data.user.id;
    if (a === 'guardar') { var v = (root.querySelector('#sop-ins') || {}).value || ''; var r = await cli.from('soporte_bot').upsert({ user_id: uid, instrucciones: v.slice(0, 12000) }, { onConflict: 'user_id' }); if (r.error) aviso('No se pudo guardar: ' + r.error.message, true); else { aviso('Instrucciones guardadas.'); await auditar('soporte_instrucciones', null, { largo: v.length }); } }
    if (a === 'toggle') { var nuevo = !(q.bot && q.bot.activo); if (nuevo && !(q.bot && q.bot.instrucciones && q.bot.instrucciones.trim())) { aviso('Primero escribe y guarda las instrucciones.', true); return pintar(); } var r2 = await cli.from('soporte_bot').upsert({ user_id: uid, activo: nuevo }, { onConflict: 'user_id' }); if (r2.error) aviso(r2.error.message, true); else { aviso(nuevo ? 'Bot encendido.' : 'Bot apagado.'); await auditar(nuevo ? 'soporte_on' : 'soporte_off', null, {}); } }
    if (a === 'codigo') { var bytes = new Uint8Array(24); crypto.getRandomValues(bytes); var tok = 'NS1' + Array.prototype.map.call(bytes, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); var dig = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(tok)); var hex = Array.prototype.map.call(new Uint8Array(dig), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); var r3 = await cli.from('soporte_bot').upsert({ user_id: uid, token_hash: hex, token_fin: tok.slice(-4) }, { onConflict: 'user_id' }); if (r3.error) aviso(r3.error.message, true); else { q.codigo = tok; aviso('Código generado.'); await auditar('soporte_codigo', null, {}); } }
    await cargarSoporte();
  }

  function pintar() {
    var f = emp(), nombreVista = (OPC.filter(function (o) { return o[0] === S.vista; })[0] || [])[1];
    var cuerpo = S.cargando ? '<p class="mut">Cargando…</p>' : S.editando === 'nueva' ? formEmpresa() : S.vista === 'finanzas' ? vFinanzas() : S.vista === 'soporte' ? vSoporte() : S.vista === 'general' || !f ? vGeneral() : S.vista === 'negocio' ? vNegocio(f) : S.vista === 'resumen' ? vResumen(f) : S.vista === 'datos' ? vDatos(f) : S.vista === 'codigo' ? vCodigo(f) : S.vista === 'emergencia' ? vEmergencia(f) : vHistorial(f);
    // No se pierde lo que se está escribiendo si solo cambia el aviso.
    var ta = root.querySelector('#nx-txt'); if (ta && S.archivo && !S.archivo.revisando) S.archivo.texto = ta.value;
    root.innerHTML = '<div class="nx">' + pintarLateral() + '<main><div class="top"><div class="ruta">' + (S.vista === 'finanzas' ? 'Finanzas y cobros' : S.vista === 'soporte' ? 'Soporte (tablet)' : S.vista === 'general' || !f ? 'Todas las empresas' : esc(f.nombre) + '  /  ' + esc(nombreVista || '')) + '</div><button class="btn pri" data-acc="revisar-todo">Revisar todo ahora</button></div><div class="cont">' + (S.aviso ? '<div class="msg' + (S.mal ? ' bad' : ' ok') + '">' + esc(S.aviso) + '</div>' : '') + cuerpo + '</div></main></div>';
  }

  function ir(vista, id) {
    if (id) { S.sel = id; S.sub = null; S.subtab = 'cobros'; } S.vista = vista; S.editando = null; S.aviso = ''; S.tabla = null; S.vers = null;
    if (vista === 'finanzas') cargarGestion(); else if (vista === 'negocio') { pintar(); if (!S.neg[S.sel]) cargarNegocio(S.sel); cargarGestionSilenciosa(); } else if (vista === 'datos') abrirDatos(); else if (vista === 'codigo') abrirCodigo(); else if (vista === 'historial') cargarHist(); else pintar();
    window.scrollTo(0, 0);
  }

  var gestIniciada = false;
  function cargarGestionSilenciosa2() { pintar(); }
  async function cargarGestionSilenciosa() { var g = window.NX_G; if (!g || gestIniciada) return; gestIniciada = true; try { g.load(); for (var i = 0; i < 60; i++) { await new Promise(function (r) { setTimeout(r, 300); }); if (!g.get().gLoading && i > 1) break; } } catch (e) {} pintar(); }
  async function negociosFondo() { var ps = S.filas.filter(function (f) { return f.url && !S.neg[f.id]; }); await Promise.all(ps.map(function (f) { return llamar('/api/negocio', { empresa_id: f.id }).then(function (j) { S.neg[f.id] = j; }).catch(function () {}); })); pintar(); }
  async function guardarEmpresa(form) {
    var d = new FormData(form), o = { nombre: String(d.get('nombre') || '').trim(), url: vn(d.get('url')), repo: vn(d.get('repo')), vercel_proyecto: vn(d.get('vercel_proyecto')), supabase_ref: vn(d.get('supabase_ref')), notas: vn(d.get('notas')) };
    if (!o.nombre) return (aviso('Escribe el nombre de la empresa.', true), pintar());
    if (o.url && !/^https:\/\//.test(o.url)) return (aviso('La dirección web debe empezar con https://', true), pintar());
    if (o.repo && !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(o.repo)) return (aviso('El repositorio va como dueño/nombre.', true), pintar());
    var r, nueva = S.editando === 'nueva';
    if (!nueva) r = await cli.from('nx_empresas').update(o).eq('id', S.editando).select().single(); else { o.orden = S.filas.length + 1; r = await cli.from('nx_empresas').insert(o).select().single(); }
    if (r.error) return (aviso('No se pudo guardar: ' + r.error.message, true), pintar());
    await auditar(nueva ? 'empresa_creada' : 'empresa_editada', r.data.id, { nombre: o.nombre });
    S.editando = null; if (nueva) { S.sel = r.data.id; S.vista = 'resumen'; } aviso('Guardado.'); await cargar();
  }

  root.addEventListener('click', async function (ev) {
    var t = ev.target.closest('button'); if (!t) return;
    var D = t.dataset;
    if (t.hasAttribute('data-sop')) return accionSoporte(D.sop);
    if (D.v === 'soporte') { S.vista = 'soporte'; S.editando = null; S.aviso = ''; S.sop.codigo = ''; pintar(); return cargarSoporte(); }
    if (D.v === 'finanzas') { S.vista = 'finanzas'; S.editando = null; S.aviso = ''; return cargarGestion(); }
    if (D.dia != null && D.dia !== undefined && t.hasAttribute('data-dia')) { S.cal.dia = D.dia || null; return pintar(); }
    if (D.cal != null && t.hasAttribute('data-cal')) { if (D.cal === '0') { S.cal.y = new Date().getFullYear(); S.cal.m = new Date().getMonth(); } else { S.cal.m += +D.cal; if (S.cal.m < 0) { S.cal.m = 11; S.cal.y--; } if (S.cal.m > 11) { S.cal.m = 0; S.cal.y++; } } S.cal.dia = null; return pintar(); }
    if (D.ftab) { var pt = D.ftab.split('|'); S.ftab[pt[1]] = pt[0]; S.cal.dia = null; return pintar(); }
    if (D.sub) { var fa = S.filas.filter(esAuto)[0]; if (!fa) return; S.sel = fa.id; S.vista = 'negocio'; S.sub = D.sub; S.subtab = 'cobros'; S.editando = null; S.aviso = ''; S.cal.dia = null; cargarGestionSilenciosa(); pintar(); window.scrollTo(0, 0); return; }
    if (D.pcf) { S.pc.f = D.pcf; return pintar(); }
    if (D.pcm) { S.pc.modo = D.pcm; return pintar(); }
    if (D.pcp !== undefined && t.hasAttribute('data-pcp')) { S.pc.plat = D.pcp; return pintar(); }
    if (D.pca) return pcAccion(D.pca, [D.id], D.nom);
    if (D.pcbulk) { if (D.pcbulk === 'limpiar') { S.pc.sel = {}; return pintar(); } var ids = Object.keys(S.pc.sel).filter(function (k) { return S.pc.sel[k]; }); return ids.length ? pcAccion('avisar', ids) : undefined; }
    if (D.clio) { S.cli = S.cli || {}; S.cli.open = true; S.cli.msg = ''; return pintar(); }
    if (D.clix) { S.cli.open = false; return pintar(); }
    if (D.vch) {
      if (D.vch === 'voucher') { var w = window.open('', '_blank'); try { var jv = await llamar('/api/negocio-accion', { empresa_id: D.emp, accion: 'voucher', cobro: D.id }); if (jv.url && w) w.location = jv.url; else { if (w) w.close(); aviso(jv.error || 'No se pudo abrir el voucher.', true); pintar(); } } catch (er) { if (w) w.close(); aviso(er.message, true); pintar(); } return; }
      var nota = ''; if (D.vch === 'rechazar') { nota = window.prompt('Motivo del rechazo (se guarda en el cobro):', '') || ''; } 
      if (!window.confirm((D.vch === 'aprobar' ? 'Aprobar' : 'Rechazar') + ' el voucher de ' + (D.nom || 'este cliente') + '?')) return;
      try { var ja = await llamar('/api/negocio-accion', { empresa_id: D.emp, accion: D.vch, cobro: D.id, nota: nota }); if (ja.error) throw new Error(ja.error); aviso(ja.mensaje || 'Listo.'); delete S.neg[D.emp]; await cargarNegocio(D.emp); } catch (er) { aviso(er.message, true); pintar(); } return;
    }
    if (D.cobro) {
      var txt = { avisar: 'Enviar recordatorio de cobro a', no_renovara: 'Sacar de Cobros y liberar el cupo de', acceso_cerrado: 'Marcar acceso cerrado a', reabrir: 'Reabrir el acceso de' }[D.cobro];
      if (!window.confirm(txt + ' ' + (D.nom || 'este cliente') + '?')) return;
      try { var msg = await window.NX_G.accion(D.org, D.cobro, D.id); await auditar('cobro_' + D.cobro, null, { nombre: D.nom }); aviso(msg); window.NX_G.load(); } catch (er) { aviso(er.message, true); }
      pintar(); setTimeout(function () { cargarGestionSilenciosa2(); }, 2500); return;
    }
    if (D.subtab) { S.subtab = D.subtab; return pintar(); }
    if (D.alerta) { return D.alerta === 'finanzas' ? (S.vista = 'finanzas', cargarGestion()) : ir('negocio', D.alerta); }
    if (D.recargarNeg) { delete S.neg[D.recargarNeg]; return cargarNegocio(D.recargarNeg); }
    if (D.v === 'general') { S.vista = 'general'; S.editando = null; S.aviso = ''; return pintar(); }
    if (D.e) { return S.sel === D.e && S.vista !== 'general' && S.vista !== 'finanzas' ? (S.vista = 'general', pintar()) : ir('negocio', D.e); }
    if (D.o) return ir(D.o);
    if (D.ir) return ir('negocio', D.ir);
    if (D.nueva) { S.editando = 'nueva'; S.vista = 'general'; return pintar(); }
    if (D.edit) { S.editando = D.edit; return pintar(); }
    if (D.cancel) { S.editando = null; return pintar(); }
    if (D.del) {
      var fe = S.filas.filter(function (x) { return x.id === D.del; })[0];
      if (!fe || !confirm('¿Quitar «' + fe.nombre + '» de este panel?\n\nSolo se quita del registro. La empresa, su web y sus datos no se tocan.')) return;
      var rd = await cli.from('nx_empresas').delete().eq('id', fe.id); if (rd.error) { aviso('No se pudo quitar: ' + rd.error.message, true); return pintar(); }
      await auditar('empresa_quitada', fe.id, { nombre: fe.nombre }); S.sel = null; S.vista = 'general'; S.editando = null; aviso('Empresa quitada del panel.'); return cargar();
    }
    if (D.acc === 'revisar' || D.acc === 'revisar-todo') { t.disabled = true; t.textContent = 'Revisando…'; return revisar(); }
    if (D.acc === 'versiones') return abrirVersiones();
    if (D.acc === 'respaldo') {
      S.ocupado = 'respaldo'; pintar();
      try {
        var j = await llamar('/api/datos', { accion: 'respaldo', empresa_id: S.sel });
        if (j.falta) { S.ocupado = ''; S.vers = null; aviso(j.mensaje + (j.variable ? ' (' + j.variable + ')' : ''), true); return pintar(); }
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(j, null, 1)], { type: 'application/json' })); a.download = 'respaldo-' + (emp().nombre || 'empresa').toLowerCase().replace(/\s+/g, '-') + '-' + new Date().toISOString().slice(0, 10) + '.json'; a.click();
        aviso('Respaldo descargado.');
      } catch (e) { aviso('No se pudo respaldar: ' + e.message, true); }
      S.ocupado = ''; return pintar();
    }
    if (D.restaurar) {
      if (!confirm('¿Volver la web a esa versión?\n\nLa versión actual no se borra: puedes volver a ella después.')) return;
      try { await llamar('/api/versiones', { accion: 'restaurar', empresa_id: S.sel, id: D.restaurar }); aviso('Versión restaurada. La web ya usa la versión elegida.'); await abrirVersiones(); } catch (e) { aviso(e.message, true); pintar(); } return;
    }
    if (D.tabla) return abrirTabla(D.tabla);
    if (D.volver) { S.tabla = null; S.filasT = null; return pintar(); }
    if (D.fila != null && D.fila !== '') { S.editFila = +D.fila; return pintar(); }
    if (D.cancelFila) { S.editFila = null; return pintar(); }
    if (D.arch) return abrirArchivo(D.arch);
    if (D.cerrarArch) { S.archivo = null; return pintar(); }
    if (D.revisar) { var ta = root.querySelector('#nx-txt'); S.archivo.texto = ta.value; S.archivo.revisando = true; return pintar(); }
    if (D.seguir) { S.archivo.revisando = false; return pintar(); }
    if (D.publicar) {
      var m = root.querySelector('#nx-msg'); S.archivo.mensaje = m ? m.value : '';
      if (!confirm('¿Publicar este cambio en ' + emp().repo + '?\n\nQuedará guardado en GitHub y Vercel lo publicará. Podrás deshacerlo.')) return;
      t.disabled = true; t.textContent = 'Publicando…';
      try {
        var j2 = await llamar('/api/codigo', { accion: 'guardar', empresa_id: S.sel, ruta: S.archivo.ruta, texto: S.archivo.texto, sha: S.archivo.sha, mensaje: S.archivo.mensaje });
        S.archivo = { ruta: S.archivo.ruta, sha: j2.sha, orig: S.archivo.texto, texto: S.archivo.texto, revisando: false, ultimo: j2.commit }; aviso('Cambio publicado.');
      } catch (e) { aviso(e.message, true); S.archivo.revisando = true; } return pintar();
    }
    if (D.deshacer) {
      if (!confirm('¿Deshacer ese cambio? Se vuelve a la versión anterior del archivo.')) return;
      try { await llamar('/api/codigo', { accion: 'deshacer', empresa_id: S.sel, ruta: S.archivo.ruta, commit: D.deshacer }); aviso('Cambio deshecho.'); await abrirArchivo(S.archivo.ruta); } catch (e) { aviso(e.message, true); pintar(); } return;
    }
  });

  root.addEventListener('click', function (ev) { var g = ev.target.closest('[data-pcg]'); if (g && !ev.target.closest('button')) { var bd = g.parentNode.querySelector('.pcb'); if (bd) bd.hidden = !bd.hidden; } });
  root.addEventListener('change', function (ev) { var t = ev.target; if (t && t.getAttribute && t.hasAttribute('data-pcs')) { S.pc.sel[t.getAttribute('data-pcs')] = t.checked; pintar(); } });
  root.addEventListener('input', function (ev) { var t = ev.target; if (t && t.id === 'pc-q') { S.pc.q = t.value; pintar(); var n = root.querySelector('#pc-q'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } } });
  root.addEventListener('change', function (ev) { var t = ev.target; if (t && t.getAttribute && t.getAttribute('data-clichg') === 'plat') { leerFormCli(t.form); S.cli.correo = ''; S.cli.msg = ''; pintar(); } });
  root.addEventListener('submit', async function (ev) {
    ev.preventDefault();
    if (ev.target.id === 'nx-form') return guardarEmpresa(ev.target);
    if (ev.target.id === 'nx-cli') return enviarCliente(ev.target, subActual());
    if (ev.target.id === 'nx-fila') {
      var t = S.filasT, fila = t.filas[S.editFila], campos = {}, resumen = [];
      Array.prototype.forEach.call(ev.target.elements, function (el) { if (el.name && el.value !== el.dataset.orig) { campos[el.name] = el.value === '' ? null : el.value; resumen.push(el.name + ': «' + el.dataset.orig + '» → «' + el.value + '»'); } });
      if (!resumen.length) { aviso('No cambiaste nada.'); S.editFila = null; return pintar(); }
      if (!confirm('¿Guardar estos cambios en ' + S.tabla + '?\n\n' + resumen.join('\n') + '\n\nQuedará en el historial.')) return;
      var id = {}; t.pk.forEach(function (c) { id[c] = fila[c]; });
      try { await llamar('/api/datos', { accion: 'editar', empresa_id: S.sel, tabla: S.tabla, id: id, campos: campos }); aviso('Fila guardada.'); S.editFila = null; await abrirTabla(S.tabla); } catch (e) { aviso(e.message, true); pintar(); }
    }
  });

  function alRuta() {
    var on = location.hash === '#mis-empresas'; document.body.classList.toggle('nxa', on);
    if (on) cargar();
  }
  window.addEventListener('hashchange', function () { setTimeout(alRuta, 0); });
  cli.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT') alRuta(); });
  alRuta();
})();
