// Vercel Serverless Function for /api/wishes
// Supports optional Supabase REST storage via SUPABASE_URL + SUPABASE_ANON_KEY,
// with graceful in-memory fallback when no database env vars are configured.

const ALLOWED_ATTENDANCE = new Set(['Hadir', 'Tidak Hadir', 'Masih Ragu']);

let memoryStore = [
  {
    name: 'nia sekeluargaa',
    attendance: 'Hadir',
    message: 'huhuu masyaallahhh selamat leliii..akhirnyaaa rabi jugaaa\nlancar sampe hari H yaaa😘😘',
    createdAt: '2026-12-23T10:56:01.987083+00:00',
  },
];

async function supabaseFetch(path, options = {}) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  const res = await fetch(`${url.replace(/\/$/, '')}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  return res;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const sb = await supabaseFetch('wishes?select=name,attendance,message,created_at&order=created_at.desc&limit=200');
    if (sb && sb.ok) {
      const rows = await sb.json();
      return res.status(200).json(
        rows.map((r) => ({
          name: r.name,
          attendance: r.attendance,
          message: r.message,
          createdAt: r.created_at,
        }))
      );
    }
    return res.status(200).json(memoryStore);
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const name = String(body.name || '').trim().slice(0, 80);
    const attendance = String(body.attendance || 'Hadir').trim();
    const message = String(body.message || '').trim().slice(0, 1000);

    if (!name || !message) {
      return res.status(400).json({ error: 'Mohon isi nama dan ucapan Anda.' });
    }
    if (!ALLOWED_ATTENDANCE.has(attendance)) {
      return res.status(400).json({ error: 'Pilihan kehadiran tidak valid.' });
    }

    const sb = await supabaseFetch('wishes', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ name, attendance, message }),
    });

    if (sb && sb.ok) {
      const [created] = await sb.json();
      return res.status(201).json({
        name: created.name,
        attendance: created.attendance,
        message: created.message,
        createdAt: created.created_at,
      });
    }

    const entry = {
      name,
      attendance,
      message,
      createdAt: new Date().toISOString(),
    };
    memoryStore = [entry, ...memoryStore].slice(0, 200);
    return res.status(201).json(entry);
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
}
