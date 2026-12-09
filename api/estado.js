/* NEXO Admin · fase 1: revisa si cada empresa del dueño responde.
   Solo lectura. No usa claves secretas: valida la sesión del dueño con Supabase y
   consulta únicamente las empresas que ese mismo usuario registró (RLS). */
const SB_URL = 'https://veqssqifamifwlouvnwi.supabase.co';
const SB_KEY = 'sb_publishable_g_UKmEHUatEJalGq5MJWdQ_Hd2tl4jW';

// Evita que alguien apunte una "empresa" a la red interna del servidor.
function urlSegura(u) {
  try {
    const x = new URL(u);
    if (x.protocol !== 'https:') return false;
    const h = x.hostname.toLowerCase();
    if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal')) return false;
    if (/^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.)/.test(h)) return false;
    return true;
  } catch (e) { return false; }
}

async function revisar(e) {
  if (!e.url || !urlSegura(e.url)) return { id: e.id, estado: 'sin_url' };
  const ini = Date.now();
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 8000);
  try {
    const r = await fetch(e.url, { method: 'GET', redirect: 'follow', signal: ac.signal, headers: { 'user-agent': 'NEXO-Admin/1' } });
    const ms = Date.now() - ini;
    // 2xx/3xx = en línea; 401/403 = responde pero pide acceso (también está viva)
    const vivo = r.status < 400 || r.status === 401 || r.status === 403;
    return { id: e.id, estado: vivo ? 'en_linea' : 'con_error', http: r.status, ms };
  } catch (err) {
    return { id: e.id, estado: 'caida', ms: Date.now() - ini, motivo: err && err.name === 'AbortError' ? 'tiempo agotado' : 'sin respuesta' };
  } finally { clearTimeout(t); }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ error: 'Inicia sesión' });
  try {
    const u = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + token } });
    if (!u.ok) return res.status(401).json({ error: 'Sesión no válida' });
    const q = await fetch(SB_URL + '/rest/v1/nx_empresas?select=id,nombre,url,supabase_ref', { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + token } });
    if (!q.ok) return res.status(502).json({ error: 'No se pudo leer el registro' });
    const filas = await q.json();
    const resultados = await Promise.all(filas.map(revisar));
    const integraciones = { github: !!process.env.GITHUB_TOKEN, vercel: !!process.env.VERCEL_TOKEN, datos: {} };
    filas.forEach(f => { if (f.supabase_ref) integraciones.datos[f.id] = !!process.env['SB_KEY_' + f.supabase_ref.toUpperCase()]; });
    return res.status(200).json({ revisado: new Date().toISOString(), resultados, integraciones });
  } catch (err) {
    return res.status(500).json({ error: 'Error al revisar' });
  }
};
