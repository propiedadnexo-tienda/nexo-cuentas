/* Utilidades compartidas de NEXO Admin (servidor). No es una ruta: empieza con «_». */
const SB_URL = 'https://veqssqifamifwlouvnwi.supabase.co';
const SB_KEY = 'sb_publishable_g_UKmEHUatEJalGq5MJWdQ_Hd2tl4jW';

// Comprueba que quien llama es el dueño (miembro owner del espacio de NEXO Finance).
async function dueno(req) {
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const h = { apikey: SB_KEY, Authorization: 'Bearer ' + token };
  const u = await fetch(SB_URL + '/auth/v1/user', { headers: h });
  if (!u.ok) return null;
  const user = await u.json();
  const m = await fetch(SB_URL + '/rest/v1/finance_members?select=role&role=eq.owner&limit=1', { headers: h });
  const filas = m.ok ? await m.json() : [];
  if (!filas.length) return null;
  return { token, id: user.id, h };
}

async function empresa(d, id) {
  if (!/^[0-9a-f-]{36}$/i.test(String(id || ''))) return null;
  const r = await fetch(SB_URL + '/rest/v1/nx_empresas?select=*&id=eq.' + id, { headers: d.h });
  const f = r.ok ? await r.json() : [];
  return f[0] || null;
}

async function auditar(d, empresa_id, accion, detalle) {
  try {
    await fetch(SB_URL + '/rest/v1/nx_auditoria', {
      method: 'POST', headers: { ...d.h, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ user_id: d.id, empresa_id: empresa_id || null, accion, detalle: detalle || {} })
    });
  } catch (e) {}
}

async function cuerpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}

module.exports = { SB_URL, SB_KEY, dueno, empresa, auditar, cuerpo };
