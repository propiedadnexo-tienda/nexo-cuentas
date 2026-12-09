/* NEXO Admin · fase 3: editar el código de cada empresa en su repositorio de GitHub.
   El token (GITHUB_TOKEN) vive solo en Vercel. Cada cambio es un commit con mensaje claro:
   se puede ver exactamente qué cambió y se puede deshacer con otro commit (nunca se borra historial). */
const { dueno, empresa, auditar, cuerpo } = require('./_comun');
const REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const RUTA = /^[A-Za-z0-9_.\-\[\]\/]{1,200}$/;
const MAX = 400 * 1024; // no se editan archivos de más de 400 KB desde aquí

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  const d = await dueno(req);
  if (!d) return res.status(401).json({ error: 'Solo el dueño puede entrar' });
  const tok = process.env.GITHUB_TOKEN || '';
  const b = await cuerpo(req);
  const emp = await empresa(d, b.empresa_id);
  if (!emp) return res.status(404).json({ error: 'Empresa no encontrada' });
  if (!emp.repo || !REPO.test(emp.repo)) return res.status(200).json({ falta: 'repo', mensaje: 'Esta empresa no tiene repositorio. Agrégalo en «Editar empresa».' });
  if (b.accion === 'estado') return res.status(200).json({ conectado: !!tok });
  if (!tok) return res.status(200).json({ falta: 'token', variable: 'GITHUB_TOKEN', mensaje: 'Falta conectar GitHub en Vercel.' });
  const G = { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json', 'User-Agent': 'NEXO-Admin', 'X-GitHub-Api-Version': '2022-11-28' };
  const api = 'https://api.github.com/repos/' + emp.repo;
  const rama = /^[A-Za-z0-9_.\/-]{1,100}$/.test(b.rama || '') ? b.rama : null;
  try {
    const info = await (await fetch(api, { headers: G })).json();
    if (!info.default_branch) return res.status(502).json({ error: 'No se pudo abrir el repositorio (¿el token tiene acceso?)' });
    const ramaUso = rama || info.default_branch;
    if (b.accion === 'arbol') {
      const t = await (await fetch(api + '/git/trees/' + encodeURIComponent(ramaUso) + '?recursive=1', { headers: G })).json();
      const archivos = (t.tree || []).filter(x => x.type === 'blob' && x.size <= MAX && !/^(node_modules|\.git|\.next)\//.test(x.path)).map(x => ({ ruta: x.path, tam: x.size }));
      return res.status(200).json({ rama: ramaUso, archivos: archivos.slice(0, 1500), truncado: !!t.truncated });
    }
    const ruta = String(b.ruta || '');
    if (!RUTA.test(ruta) || ruta.includes('..')) return res.status(400).json({ error: 'Ruta no válida' });
    const url = api + '/contents/' + ruta.split('/').map(encodeURIComponent).join('/');
    if (b.accion === 'leer') {
      const r = await fetch(url + '?ref=' + encodeURIComponent(ramaUso), { headers: G });
      const j = await r.json();
      if (!r.ok || !j.content) return res.status(404).json({ error: 'No se pudo leer el archivo' });
      return res.status(200).json({ ruta, sha: j.sha, texto: Buffer.from(j.content, 'base64').toString('utf8') });
    }
    if (b.accion === 'guardar') {
      if (typeof b.texto !== 'string' || Buffer.byteLength(b.texto) > MAX) return res.status(400).json({ error: 'Texto no válido o demasiado grande' });
      if (!b.sha) return res.status(400).json({ error: 'Falta la versión del archivo' });
      const msg = String(b.mensaje || 'Cambio desde NEXO Admin').slice(0, 120).replace(/[\r\n]+/g, ' ') + '\n\nHecho desde NEXO Admin por el dueño.';
      const r = await fetch(url, { method: 'PUT', headers: G, body: JSON.stringify({ message: msg, content: Buffer.from(b.texto).toString('base64'), sha: b.sha, branch: ramaUso }) });
      const j = await r.json();
      if (!r.ok) return res.status(r.status === 409 ? 409 : 400).json({ error: r.status === 409 ? 'El archivo cambió mientras lo editabas. Ábrelo de nuevo.' : (j.message || 'No se pudo guardar') });
      await auditar(d, emp.id, 'codigo_publicado', { ruta, commit: j.commit && j.commit.sha, antes_sha: b.sha, rama: ramaUso });
      return res.status(200).json({ ok: true, commit: j.commit.sha, sha: j.content.sha });
    }
    if (b.accion === 'deshacer') {
      // Vuelve el archivo a como estaba justo antes del commit indicado (crea otro commit; no borra historial).
      if (!/^[0-9a-f]{7,40}$/.test(String(b.commit || ''))) return res.status(400).json({ error: 'Commit no válido' });
      const c = await (await fetch(api + '/commits/' + b.commit, { headers: G })).json();
      const padre = c.parents && c.parents[0] && c.parents[0].sha;
      if (!padre) return res.status(400).json({ error: 'No hay versión anterior' });
      const ant = await fetch(url + '?ref=' + padre, { headers: G });
      const aj = await ant.json();
      const act = await (await fetch(url + '?ref=' + encodeURIComponent(ramaUso), { headers: G })).json();
      if (!ant.ok || !aj.content || !act.sha) return res.status(404).json({ error: 'No se pudo leer la versión anterior' });
      const r = await fetch(url, { method: 'PUT', headers: G, body: JSON.stringify({ message: 'Deshacer cambio ' + String(b.commit).slice(0, 7) + ' desde NEXO Admin', content: aj.content.replace(/\n/g, ''), sha: act.sha, branch: ramaUso }) });
      const j = await r.json();
      if (!r.ok) return res.status(400).json({ error: j.message || 'No se pudo deshacer' });
      await auditar(d, emp.id, 'codigo_deshecho', { ruta, deshace: b.commit, commit: j.commit && j.commit.sha });
      return res.status(200).json({ ok: true, commit: j.commit.sha });
    }
    return res.status(400).json({ error: 'Acción no válida' });
  } catch (e) { return res.status(500).json({ error: 'Error al hablar con GitHub' }); }
};
