/* NEXO Admin · fase 1 — «Mis empresas».
   Registro de todas tus empresas (web, repositorio, Vercel, Supabase) con su estado en vivo.
   Los datos viven en la tabla nx_empresas (solo tú puedes verlos: RLS por usuario).
   Aquí no hay claves secretas: las claves de GitHub/Vercel irán solo en el servidor (fases 3 y 4). */
(function () {
  var SB_URL = 'https://veqssqifamifwlouvnwi.supabase.co';
  var SB_KEY = 'sb_publishable_g_UKmEHUatEJalGq5MJWdQ_Hd2tl4jW';
  var root = document.getElementById('me-root');
  if (!root || !window.supabase) return;
  // Cliente propio; comparte la sesión guardada por el programa (misma clave de almacenamiento).
  var cli = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  var VERCEL_TEAM = 'nexo-6eae';
  var filas = [], estado = {}, editando = null, cargando = false, aviso = '', revisadoEn = '';

  var css = document.createElement('style');
  css.textContent =
    '#v-mis-empresas{padding:8px 0 40px}.me{max-width:826px;margin:0 auto;padding:16px 20px}.me b{background:none;display:inline}.me h2{font:700 22px/1.2 "Inter Tight",Inter,system-ui,sans-serif;margin:0 0 4px}.me .sub{color:var(--mut);margin:0 0 16px;font-size:14px}' +
    '.me .bar{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px}.me button,.me .btn{font:600 14px Inter,system-ui,sans-serif;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--ink);padding:9px 14px;cursor:pointer;text-decoration:none;display:inline-block}' +
    '.me button.pri{background:var(--cel);color:#000;border-color:var(--cel)}.me button.pel{color:var(--neg)}.me button:disabled{opacity:.5;cursor:default}' +
    '.me .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px}' +
    '.me .card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:10px}' +
    '.me .top{display:flex;align-items:center;gap:10px}.me .top b{font:700 16px "Inter Tight",Inter,sans-serif;flex:1}' +
    '.me .dot{width:11px;height:11px;border-radius:50%;background:#52525b;flex:none}.me .dot.en_linea{background:var(--g2)}.me .dot.caida,.me .dot.con_error{background:var(--neg)}.me .dot.sin_url{background:var(--warn)}' +
    '.me .est{font-size:13px;color:var(--mut)}.me .notas{font-size:13px;color:var(--mut);margin:0}' +
    '.me .links{display:flex;flex-wrap:wrap;gap:6px}.me .links a{font-size:12.5px;color:var(--cel);border:1px solid var(--line);border-radius:8px;padding:4px 9px;text-decoration:none}' +
    '.me .acc{display:flex;gap:6px;margin-top:auto}.me .acc button{padding:6px 10px;font-size:13px}' +
    '.me form{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px;display:grid;gap:10px;max-width:560px;margin-bottom:16px}' +
    '.me label{font-size:13px;color:var(--mut);display:grid;gap:4px}.me input,.me textarea{font:14px Inter,system-ui,sans-serif;background:#000;color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:9px 10px;width:100%}' +
    '.me .msg{font-size:13px;color:var(--mut);min-height:1.2em}.me .msg.bad{color:var(--neg)}.me .vacio{color:var(--mut);padding:24px 0}';
  document.head.appendChild(css);

  var $ = function (s) { return root.querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ghUrl(r) { return 'https://github.com/' + r; }
  function say(t, bad) { aviso = t; var m = $('#me-msg'); if (m) { m.textContent = t; m.className = 'msg' + (bad ? ' bad' : ''); } }

  async function sesion() { var r = await cli.auth.getSession(); return r.data && r.data.session; }
  async function auditar(accion, empresa_id, detalle) { try { await cli.from('nx_auditoria').insert({ accion: accion, empresa_id: empresa_id || null, detalle: detalle || {} }); } catch (e) {} }

  async function cargar() {
    cargando = true; pintar();
    var s = await sesion();
    if (!s) { cargando = false; filas = []; aviso = 'Inicia sesión en NEXO Finance para ver tus empresas.'; return pintar(); }
    var r = await cli.from('nx_empresas').select('*').order('orden').order('creado');
    cargando = false;
    if (r.error) { aviso = 'No se pudo leer el registro: ' + r.error.message; filas = []; } else { filas = r.data || []; aviso = ''; }
    pintar();
  }

  async function revisar() {
    var s = await sesion(); if (!s) return say('Inicia sesión primero.', true);
    var b = $('#me-rev'); if (b) { b.disabled = true; b.textContent = 'Revisando…'; }
    try {
      var r = await fetch('/api/estado', { method: 'POST', headers: { Authorization: 'Bearer ' + s.access_token } });
      var j = await r.json(); if (!r.ok) throw new Error(j.error || 'error');
      estado = {}; (j.resultados || []).forEach(function (x) { estado[x.id] = x; }); revisadoEn = new Date(j.revisado).toLocaleTimeString('es-PE');
      aviso = '';
    } catch (e) { aviso = 'No se pudo revisar el estado: ' + e.message; }
    pintar();
  }

  function etiqueta(e) {
    if (!e) return 'Sin revisar';
    if (e.estado === 'en_linea') return 'En línea · ' + e.ms + ' ms';
    if (e.estado === 'con_error') return 'Responde con error ' + e.http;
    if (e.estado === 'caida') return 'Caída (' + (e.motivo || 'sin respuesta') + ')';
    return 'Sin dirección web';
  }

  function tarjeta(f) {
    var e = estado[f.id], l = [];
    if (f.url) l.push('<a href="' + esc(f.url) + '" target="_blank" rel="noopener">Abrir</a>');
    if (f.repo) l.push('<a href="' + esc(ghUrl(f.repo)) + '" target="_blank" rel="noopener">Repositorio</a>');
    if (f.vercel_proyecto) l.push('<a href="https://vercel.com/' + VERCEL_TEAM + '/' + encodeURIComponent(f.vercel_proyecto) + '" target="_blank" rel="noopener">Vercel</a>');
    if (f.supabase_ref) l.push('<a href="https://supabase.com/dashboard/project/' + encodeURIComponent(f.supabase_ref) + '" target="_blank" rel="noopener">Supabase</a>');
    return '<div class="card"><div class="top"><span class="dot ' + (e ? e.estado : '') + '"></span><b>' + esc(f.nombre) + '</b></div>' +
      '<div class="est">' + esc(etiqueta(e)) + '</div>' + (f.notas ? '<p class="notas">' + esc(f.notas) + '</p>' : '') +
      '<div class="links">' + (l.join('') || '<span class="est">Sin enlaces todavía</span>') + '</div>' +
      '<div class="acc"><button data-ed="' + f.id + '">Editar</button><button class="pel" data-del="' + f.id + '">Quitar</button></div></div>';
  }

  function formulario() {
    var f = editando && editando !== 'nuevo' ? filas.filter(function (x) { return x.id === editando; })[0] || {} : {};
    function c(k, lbl, ph) { return '<label>' + lbl + '<input name="' + k + '" value="' + esc(f[k] || '') + '" placeholder="' + esc(ph || '') + '" autocomplete="off"></label>'; }
    return '<form id="me-form"><b>' + (f.id ? 'Editar empresa' : 'Nueva empresa') + '</b>' +
      c('nombre', 'Nombre', 'NEXO TIENDAS') + c('url', 'Dirección web (https://…)', 'https://www.ejemplo.com') +
      c('repo', 'Repositorio de GitHub (dueño/nombre)', 'propiedadnexo-tienda/nexo-tiendas') +
      c('vercel_proyecto', 'Proyecto en Vercel', 'nexo-tiendas') + c('supabase_ref', 'Código del proyecto Supabase', 'abcdefghijklmnopqrst') +
      '<label>Notas<textarea name="notas" rows="3">' + esc(f.notas || '') + '</textarea></label>' +
      '<div class="bar" style="margin:0"><button class="pri" type="submit">Guardar</button><button type="button" id="me-cancel">Cancelar</button></div></form>';
  }

  function pintar() {
    var hay = filas.length;
    root.innerHTML = '<div class="me"><h2>Mis empresas</h2><p class="sub">Todas tus empresas en un lugar: su web, su repositorio, Vercel y Supabase.' + (revisadoEn ? ' Última revisión: ' + esc(revisadoEn) : '') + '</p>' +
      '<div class="bar"><button class="pri" id="me-rev"' + (hay ? '' : ' disabled') + '>Revisar estado ahora</button><button id="me-new">Agregar empresa</button></div>' +
      '<div class="msg' + (aviso && /No se pudo|Inicia/.test(aviso) ? ' bad' : '') + '" id="me-msg">' + esc(aviso) + '</div>' +
      (editando ? formulario() : '') +
      (cargando ? '<p class="vacio">Cargando…</p>' : hay ? '<div class="grid">' + filas.map(tarjeta).join('') + '</div>' : '<p class="vacio">Aún no hay empresas registradas.</p>') + '</div>';
  }

  function vacioANull(v) { v = String(v || '').trim(); return v === '' ? null : v; }
  async function guardar(form) {
    var d = new FormData(form), o = { nombre: String(d.get('nombre') || '').trim(), url: vacioANull(d.get('url')), repo: vacioANull(d.get('repo')),
      vercel_proyecto: vacioANull(d.get('vercel_proyecto')), supabase_ref: vacioANull(d.get('supabase_ref')), notas: vacioANull(d.get('notas')) };
    if (!o.nombre) return say('Escribe el nombre de la empresa.', true);
    if (o.url && !/^https:\/\//.test(o.url)) return say('La dirección web debe empezar con https://', true);
    if (o.repo && !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(o.repo)) return say('El repositorio va como dueño/nombre.', true);
    var r;
    if (editando && editando !== 'nuevo') r = await cli.from('nx_empresas').update(o).eq('id', editando).select().single();
    else { o.orden = filas.length + 1; r = await cli.from('nx_empresas').insert(o).select().single(); }
    if (r.error) return say('No se pudo guardar: ' + r.error.message, true);
    await auditar(editando === 'nuevo' ? 'empresa_creada' : 'empresa_editada', r.data.id, { nombre: o.nombre });
    editando = null; aviso = 'Guardado.'; cargar();
  }

  root.addEventListener('click', async function (ev) {
    var t = ev.target.closest('button'); if (!t) return;
    if (t.id === 'me-rev') return revisar();
    if (t.id === 'me-new') { editando = 'nuevo'; return pintar(); }
    if (t.id === 'me-cancel') { editando = null; return pintar(); }
    if (t.dataset.ed) { editando = t.dataset.ed; return pintar(); }
    if (t.dataset.del) {
      var f = filas.filter(function (x) { return x.id === t.dataset.del; })[0];
      // Solo quita el registro del panel; no toca la web, el repositorio ni los datos de la empresa.
      if (!f || !confirm('¿Quitar «' + f.nombre + '» de este panel?\n\nSolo se quita del registro. La empresa, su web y sus datos no se tocan.')) return;
      var r = await cli.from('nx_empresas').delete().eq('id', f.id);
      if (r.error) return say('No se pudo quitar: ' + r.error.message, true);
      await auditar('empresa_quitada', f.id, { nombre: f.nombre }); cargar();
    }
  });
  root.addEventListener('submit', function (ev) { if (ev.target.id === 'me-form') { ev.preventDefault(); guardar(ev.target); } });

  function alRuta() { if (location.hash === '#mis-empresas') cargar(); }
  window.addEventListener('hashchange', alRuta);
  cli.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT') alRuta(); });
  alRuta();
})();
