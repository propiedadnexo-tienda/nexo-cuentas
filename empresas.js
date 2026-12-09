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
  var OPC = [['resumen', 'Resumen', 'M3 12l9-8 9 8M5 10v10h14V10'], ['datos', 'Datos', 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3'],
    ['codigo', 'Código', 'M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14'], ['emergencia', 'Emergencia', 'M12 3l9 16H3L12 3zM12 10v4M12 17h.01'], ['historial', 'Historial', 'M12 7v5l3 2M3 12a9 9 0 1 0 3-6.7M3 4v5h5']];
  var S = { filas: [], estado: {}, integ: {}, sel: null, vista: 'general', editando: null, aviso: '', mal: false, cargando: false, revisadoEn: '',
    hist: [], datos: null, tabla: null, filasT: null, editFila: null, arbol: null, archivo: null, vers: null, ocupado: '' };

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
    pintar(); revisar(true);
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
      '<div class="lbl">Empresas</div>';
    S.filas.forEach(function (f) {
      var abierta = S.vista !== 'general' && S.sel === f.id, e = S.estado[f.id];
      h += '<div class="emp' + (abierta ? ' on' : '') + '"><button class="nb" data-e="' + f.id + '"><span class="dot ' + (e ? e.estado : '') + '"></span><span style="flex:1">' + esc(f.nombre) + '</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8b95a1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(' + (abierta ? 90 : 0) + 'deg)"><path d="M9 6l6 6-6 6"/></svg></button>';
      if (abierta) { h += '<div class="sub">'; OPC.forEach(function (o) { h += '<button data-o="' + o[0] + '" class="' + (S.vista === o[0] ? 'on' : '') + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + o[2] + '"/></svg><span style="flex:1">' + o[1] + '</span>' + (o[0] === 'emergencia' ? '<span class="dot caida"></span>' : '') + '</button>'; }); h += '</div>'; }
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

  function vGeneral() {
    var n = S.filas.length, ok = 0, av = 0, ca = 0; S.filas.forEach(function (f) { var e = S.estado[f.id]; if (!e) return; if (e.estado === 'en_linea') ok++; else if (e.estado === 'sin_url') av++; else ca++; });
    var h = '<div><h1>Todas tus empresas</h1><p class="mut" style="margin:8px 0 0">Lo que necesita atención aparece primero.' + (S.revisadoEn ? ' Última revisión: ' + esc(S.revisadoEn) : '') + '</p></div>' +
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

  function pintar() {
    var f = emp(), nombreVista = (OPC.filter(function (o) { return o[0] === S.vista; })[0] || [])[1];
    var cuerpo = S.cargando ? '<p class="mut">Cargando…</p>' : S.editando === 'nueva' ? formEmpresa() : S.vista === 'general' || !f ? vGeneral() : S.vista === 'resumen' ? vResumen(f) : S.vista === 'datos' ? vDatos(f) : S.vista === 'codigo' ? vCodigo(f) : S.vista === 'emergencia' ? vEmergencia(f) : vHistorial(f);
    // No se pierde lo que se está escribiendo si solo cambia el aviso.
    var ta = root.querySelector('#nx-txt'); if (ta && S.archivo && !S.archivo.revisando) S.archivo.texto = ta.value;
    root.innerHTML = '<div class="nx">' + pintarLateral() + '<main><div class="top"><div class="ruta">' + (S.vista === 'general' || !f ? 'Todas las empresas' : esc(f.nombre) + '  /  ' + esc(nombreVista || '')) + '</div><button class="btn pri" data-acc="revisar-todo">Revisar todo ahora</button></div><div class="cont">' + (S.aviso ? '<div class="msg' + (S.mal ? ' bad' : ' ok') + '">' + esc(S.aviso) + '</div>' : '') + cuerpo + '</div></main></div>';
  }

  function ir(vista, id) {
    if (id) S.sel = id; S.vista = vista; S.editando = null; S.aviso = ''; S.tabla = null; S.vers = null;
    if (vista === 'datos') abrirDatos(); else if (vista === 'codigo') abrirCodigo(); else if (vista === 'historial') cargarHist(); else pintar();
    window.scrollTo(0, 0);
  }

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
    if (D.v === 'general') { S.vista = 'general'; S.editando = null; S.aviso = ''; return pintar(); }
    if (D.e) { return S.sel === D.e && S.vista !== 'general' ? (S.vista = 'general', pintar()) : ir('resumen', D.e); }
    if (D.o) return ir(D.o);
    if (D.ir) return ir('resumen', D.ir);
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

  root.addEventListener('submit', async function (ev) {
    ev.preventDefault();
    if (ev.target.id === 'nx-form') return guardarEmpresa(ev.target);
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
