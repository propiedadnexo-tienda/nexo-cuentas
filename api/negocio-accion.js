/* NEXO Admin: acciones del dueño sobre el negocio de una empresa (hoy: ver / aprobar / rechazar vouchers de NEXO TIENDAS).
   Pasa por NEXO_ADMIN_TOKEN (solo servidor) y deja constancia en nx_auditoria. */
const { dueno, empresa, cuerpo, auditar } = require('./_comun');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  const d = await dueno(req);
  if (!d) return res.status(401).json({ error: 'Solo el dueño puede entrar' });
  const b = await cuerpo(req);
  const emp = await empresa(d, b.empresa_id);
  if (!emp || !emp.url || !/^https:\/\//.test(emp.url)) return res.status(404).json({ error: 'Empresa no encontrada' });
  if (!['voucher', 'aprobar', 'rechazar'].includes(b.accion)) return res.status(400).json({ error: 'Acción inválida' });
  const tok = process.env.NEXO_ADMIN_TOKEN || '';
  if (!tok) return res.status(200).json({ error: 'Falta la clave compartida NEXO_ADMIN_TOKEN.' });
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 20000);
  try {
    const r = await fetch(emp.url.replace(/\/$/, '') + '/api/negocio/accion', { method: 'POST', headers: { 'x-nexo-admin': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ accion: b.accion, cobro: b.cobro, nota: b.nota }), signal: ac.signal });
    const j = await r.json().catch(() => ({}));
    if (r.status === 404 && !j.error) return res.status(200).json({ error: 'Esta empresa aún no acepta acciones desde NEXO Admin.' });
    if (b.accion !== 'voucher' && r.ok) { try { await auditar(d, emp.id, 'voucher_' + b.accion, { cobro: b.cobro }); } catch (e) {} }
    return res.status(r.ok ? 200 : r.status).json(j);
  } catch (e) { return res.status(200).json({ error: 'La empresa no respondió a tiempo.' }); }
  finally { clearTimeout(t); }
};
