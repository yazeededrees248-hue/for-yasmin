// ينشئ النوت في ريبو الملاحظات على طول من غير ما يستنى أي ووركفلو
const REPO = 'yazeededrees248-hue/notes';
const ALLOWED = [
  'https://yazeededrees248-hue.github.io',
  'https://raw.githack.com',
  'https://rawcdn.githack.com',
  'null'
];

function cairoNow() {
  try {
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: 'Africa/Cairo', dateStyle: 'short', timeStyle: 'short' }).format(new Date());
  } catch (e) {
    return new Date().toISOString();
  }
}

module.exports = async (req, res) => {
  const origin = req.headers.origin || '';
  if (ALLOWED.indexOf(origin) !== -1 || /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') { res.status(204).end(); return; }

  // فحص سريع: الصفحة دي موجودة، والتوكن متسجل ولا لأ
  if (req.method === 'GET') {
    res.status(200).json({ ok: true, ready: !!process.env.GH_TOKEN });
    return;
  }

  if (req.method !== 'POST') { res.status(405).json({ ok: false }); return; }

  const token = process.env.GH_TOKEN;
  if (!token) { res.status(500).json({ ok: false, why: 'no token' }); return; }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || typeof body !== 'object') { res.status(400).json({ ok: false }); return; }

  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, 6000) : '';
  if (!text) { res.status(400).json({ ok: false }); return; }

  const title = (name ? name + ' - ' : '') + 'كلام جديد';
  const issueBody = text + '\n\n---\nالوقت: ' + cairoNow();

  try {
    const r = await fetch('https://api.github.com/repos/' + REPO + '/issues', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'yasmin-page'
      },
      body: JSON.stringify({ title: title, body: issueBody })
    });
    if (r.status === 201 || r.status === 200) { res.status(200).json({ ok: true }); return; }
    res.status(502).json({ ok: false, status: r.status });
  } catch (e) {
    res.status(502).json({ ok: false });
  }
};
