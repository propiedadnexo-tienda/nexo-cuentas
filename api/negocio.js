/* NEXO Admin: pide a una empresa su resumen de negocio (clientes, cobros, cuentas de pago, alertas).
   Usa la clave compartida NEXO_ADMIN_TOKEN, que vive solo en Vercel. Solo lectura. */
const { dueno, empresa, cuerpo } = require('./_comun');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  const d = await dueno(req);
  if (!d) return res.status(401).json({ error: 'Solo el dueño puede entrar' });
  const b = await cuerpo(req);
  const emp = await empresa(d, b.empresa_id);
  if (!emp) return res.status(404).json({ error: 'Empresa no encontrada' });
  if (!emp.url || !/^https:\/\//.test(emp.url)) return res.status(200).json({ sin_endpoint: true, mensaje: 'Esta empresa no tiene dirección web.' });
  const tok = process.env.NEXO_ADMIN_TOKEN || '';
  if (!tok) return res.status(200).json({ falta: 'token', variable: 'NEXO_ADMIN_TOKEN', mensaje: 'Falta la clave compartida NEXO_ADMIN_TOKEN.' });
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 20000);
  try {
    const r = await fetch(emp.url.replace(/\/$/, '') + '/api/negocio', { method: 'POST', headers: { 'x-nexo-admin': tok, 'Content-Type': 'application/json' }, body: '{}', signal: ac.signal });
    if (r.status === 404) return res.status(200).json({ sin_endpoint: true, mensaje: 'Esta empresa aún no publica su resumen de negocio.' });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(200).json({ error_empresa: j.error || ('La empresa respondió ' + r.status) });
    return res.status(200).json(j);
  } catch (e) { return res.status(200).json({ error_empresa: 'La empresa no respondió a tiempo.' }); }
  finally { clearTimeout(t); }
};
