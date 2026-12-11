const express = require('express');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
app.use(express.json({ limit: '1mb' }));

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://akhsrswfwmunvxiitpdl.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_ifUSZe9N3bRZdlybNzGYnw_tyAQ4pZm';

app.get('/api/health', (req,res) => res.json({ ok:true }));

app.all('/api/supabase/*', async (req, res) => {
  try {
    const subpath = req.originalUrl.replace(/^\/api\/supabase/, '');
    const target = SUPABASE_URL + subpath;

    const headers = {
      apikey: SUPABASE_KEY,
      'Content-Type': 'application/json'
    };

    const auth = req.headers.authorization;
    if (auth) headers.Authorization = auth;

    const forwardHeaders = ['prefer','range','accept-profile','content-profile'];
    for (const h of forwardHeaders) {
      if (req.headers[h]) headers[h] = req.headers[h];
    }

    const opts = {
      method: req.method,
      headers
    };

    if (!['GET','HEAD'].includes(req.method)) {
      opts.body = JSON.stringify(req.body || {});
    }

    const upstream = await fetch(target, opts);
    const text = await upstream.text();

    for (const h of ['content-type','content-range']) {
      const v = upstream.headers.get(h);
      if (v) res.set(h, v);
    }

    res.status(upstream.status).send(text);
  } catch (err) {
    res.status(502).json({ error: 'Proxy request failed', message: err.message });
  }
});

app.use(express.static(__dirname));

app.get('*', (req,res) => {
  res.sendFile(path.join(__dirname,'index.html'));
});

const port = process.env.PORT || 10000;
app.listen(port, '0.0.0.0', () => {
  console.log('CPT Control Center listening on port ' + port);
});
