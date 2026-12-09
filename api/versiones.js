/* NEXO Admin · fase 4: volver a una versión anterior de la web de una empresa (Vercel).
   El token (VERCEL_TOKEN) vive solo en Vercel. «Restaurar» promueve un despliegue anterior que ya funcionó. */
const { dueno, empresa, auditar, cuerpo } = require('./_comun');
const TEAM = 'team_WEc51JJtZzBItFOITNRWFdrU';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  const d = await dueno(req);
  if (!d) return res.status(401).json({ error: 'Solo el dueño puede entrar' });
  const tok = process.env.VERCEL_TOKEN || '';
  const b = await cuerpo(req);
  const emp = await empresa(d, b.empresa_id);
  if (!emp) return res.status(404).json({ error: 'Empresa no encontrada' });
  if (!emp.vercel_proyecto) return res.status(200).json({ falta: 'proyecto', mensaje: 'Esta empresa no tiene proyecto en Vercel. Agrégalo en «Editar empresa».' });
  if (!tok) return res.status(200).json({ falta: 'token', variable: 'VERCEL_TOKEN', mensaje: 'Falta conectar Vercel.' });
  const H = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
  try {
    const p = await (await fetch('https://api.vercel.com/v9/projects/' + encodeURIComponent(emp.vercel_proyecto) + '?teamId=' + TEAM, { headers: H })).json();
    if (!p.id) return res.status(502).json({ error: 'No se encontró el proyecto en Vercel' });
    if (b.accion === 'listar') {
      const l = await (await fetch('https://api.vercel.com/v6/deployments?projectId=' + p.id + '&teamId=' + TEAM + '&target=production&state=READY&limit=10', { headers: H })).json();
      return res.status(200).json({ versiones: (l.deployments || []).map(x => ({ id: x.uid, url: x.url, creado: x.created, mensaje: x.meta && (x.meta.githubCommitMessage || '').split('\n')[0] })) });
    }
    if (b.accion === 'restaurar') {
      if (!/^dpl_[A-Za-z0-9]+$/.test(String(b.id || ''))) return res.status(400).json({ error: 'Versión no válida' });
      const r = await fetch('https://api.vercel.com/v10/projects/' + p.id + '/promote/' + b.id + '?teamId=' + TEAM, { method: 'POST', headers: H });
      if (!r.ok) { const j = await r.json().catch(() => ({})); return res.status(400).json({ error: (j.error && j.error.message) || 'No se pudo restaurar' }); }
      await auditar(d, emp.id, 'version_restaurada', { despliegue: b.id });
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: 'Acción no válida' });
  } catch (e) { return res.status(500).json({ error: 'Error al hablar con Vercel' }); }
};
