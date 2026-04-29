const _b = (Netlify.env.get("R7T") || "").replace(/\/$/, "");

const _s = new Set(["host|connection|keep-alive|proxy-authenticate|proxy-authorization|te|trailer|transfer-encoding|upgrade|forwarded|x-forwarded-host|x-forwarded-proto|x-forwarded-port".split("|")]);

export default async function _h(req) {
  if (!_b) return new Response("Init failed", {status: 500});

  try {
    const _u = new URL(req.url);
    const target = _b + _u.pathname + _u.search;

    const _headers = new Headers();
    let _ip = null;

    Array.from(req.headers).forEach(([k, v]) => {
      const lk = k.toLowerCase();
      if (_s.has(lk) || lk.startsWith("x-nf-") || lk.startsWith("x-netlify-")) return;
      if (lk === "x-real-ip") _ip = v;
      else if (lk === "x-forwarded-for" && !_ip) _ip = v;
      else _headers.set(k, v);
    });

    if (_ip) _headers.set("x-forwarded-for", _ip);

    const _o = {method: req.method, headers: _headers, redirect: "manual"};
    if (req.method !== "GET" && req.method !== "HEAD") _o.body = req.body;

    const _r = await fetch(target, _o);

    const _rh = new Headers();
    for (const [k,v] of _r.headers) {
      if (k.toLowerCase() !== "transfer-encoding") _rh.set(k, v);
    }

    return new Response(_r.body, {status: _r.status, headers: _rh});
  } catch (_) {
    return new Response("Failed", {status: 502});
  }
}