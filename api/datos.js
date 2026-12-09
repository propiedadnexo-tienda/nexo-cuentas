/* NEXO Admin · fase 2: ver y editar los datos de la base de cada empresa.
   La clave de servicio de cada empresa vive SOLO en variables de entorno de Vercel (SB_KEY_<código del proyecto>),
   nunca llega al navegador. Cada edición pide confirmar en pantalla y queda en el historial. */
const { dueno, empresa, auditar, cuerpo } = require('./_comun');
const NOMBRE = /^[a-z_][a-z0-9_]{0,62}$/i;

function claveDe(ref) { return process.env['SB_KEY_' + String(ref).toUpperCase()] || ''; }

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  const d = await dueno(req);
  if (!d) return res.status(401).json({ error: 'Solo el dueño puede entrar' });
  const b = await cuerpo(req);
  const emp = await empresa(d, b.empresa_id);
  if (!emp) return res.status(404).json({ error: 'Empresa no encontrada' });
  if (!emp.supabase_ref) return res.status(200).json({ falta: 'ref', mensaje: 'Esta empresa no tiene el código de su proyecto Supabase. Agrégalo en «Editar empresa».' });
  const key = claveDe(emp.supabase_ref);
  const nombreVar = 'SB_KEY_' + emp.supabase_ref.toUpperCase();
  if (!key) return res.status(200).json({ falta: 'clave', variable: nombreVar, mensaje: 'Falta conectar la clave de servicio de esta empresa en Vercel.' });
  const base = 'https://' + emp.supabase_ref + '.supabase.co/rest/v1';
  const H = { apikey: key, Authorization: 'Bearer ' + key };
  try {
    // Esquema de tablas con sus columnas y clave primaria.
    const api = await fetch(base + '/', { headers: { ...H, Accept: 'application/openapi+json' } });
    if (!api.ok) return res.status(502).json({ error: 'La base de datos no responde (' + api.status + ').' });
    const defs = (await api.json()).definitions || {};
    const esquema = {};
    Object.keys(defs).forEach(t => {
      const props = defs[t].properties || {};
      const pk = Object.keys(props).filter(c => /Primary Key/i.test(props[c].description || ''));
      esquema[t] = { columnas: Object.keys(props), pk };
    });
    if (b.accion === 'tablas') return res.status(200).json({ tablas: Object.keys(esquema).sort().map(t => ({ tabla: t, columnas: esquema[t].columnas.length, pk: esquema[t].pk })) });
    const t = String(b.tabla || '');
    if (b.accion !== 'respaldo' && (!NOMBRE.test(t) || !esquema[t])) return res.status(400).json({ error: 'Tabla no válida' });
    if (b.accion === 'filas') {
      const r = await fetch(base + '/' + t + '?select=*&limit=50', { headers: { ...H, Prefer: 'count=exact' } });
      const filas = await r.json();
      return res.status(200).json({ columnas: esquema[t].columnas, pk: esquema[t].pk, filas, total: (r.headers.get('content-range') || '').split('/')[1] || null });
    }
    if (b.accion === 'editar') {
      const pk = esquema[t].pk;
      const cambios = b.campos && typeof b.campos === 'object' ? b.campos : {};
      const claves = Object.keys(cambios);
      if (!pk.length || !claves.length) return res.status(400).json({ error: 'Esta tabla no se puede editar fila por fila' });
      if (claves.some(c => !esquema[t].columnas.includes(c) || pk.includes(c))) return res.status(400).json({ error: 'Columna no válida' });
      if (!b.id || typeof b.id !== 'object') return res.status(400).json({ error: 'Falta identificar la fila' });
      const filtro = pk.map(c => c + '=eq.' + encodeURIComponent(String(b.id[c]))).join('&');
      const antes = await (await fetch(base + '/' + t + '?select=*&' + filtro, { headers: H })).json();
      if (!Array.isArray(antes) || antes.length !== 1) return res.status(409).json({ error: 'No se encontró la fila exacta' });
      const r = await fetch(base + '/' + t + '?' + filtro, { method: 'PATCH', headers: { ...H, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify(cambios) });
      const despues = await r.json();
      if (!r.ok) return res.status(400).json({ error: (despues && despues.message) || 'No se pudo guardar' });
      const previo = {}; claves.forEach(c => { previo[c] = antes[0][c]; });
      await auditar(d, emp.id, 'datos_editados', { tabla: t, id: b.id, antes: previo, despues: cambios });
      return res.status(200).json({ ok: true, fila: despues[0] || null });
    }
    if (b.accion === 'respaldo') {
      const out = {};
      for (const tb of Object.keys(esquema)) {
        const r = await fetch(base + '/' + tb + '?select=*&limit=1000', { headers: H });
        out[tb] = r.ok ? await r.json() : { error: r.status };
      }
      await auditar(d, emp.id, 'respaldo_descargado', { tablas: Object.keys(out).length });
      return res.status(200).json({ empresa: emp.nombre, fecha: new Date().toISOString(), tablas: out });
    }
    return res.status(400).json({ error: 'Acción no válida' });
  } catch (e) { return res.status(500).json({ error: 'Error al consultar la base de datos' }); }
};
