const R = /^[\w-]{1,39}$/;
const E = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const P = { dark: ['#c9d1d9', '#6e7681', '#7ee787'], light: ['#24292f', '#8c959f', '#1a7f37'] };
const css = ([t, m, a], x) => `.t{fill:${t}}.m{fill:${m}}.a{fill:${x || a}}.l{stroke:${m}}`;
const svg = (h, body, style) => `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="${h}" viewBox="0 0 280 ${h}" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="12"><style>${style}.c{animation:b 1s steps(1) infinite}@keyframes b{50%{opacity:0}}</style>${body}</svg>`;

const gh = (query, variables) =>
  fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: 'bearer ' + process.env.GH_TOKEN, 'Content-Type': 'application/json', 'User-Agent': 'readme-stats' },
    body: JSON.stringify({ query, variables })
  }).then(r => r.json()).then(j => { if (j.errors || !j.data) throw 0; return j.data; });

async function commits(u) {
  const y0 = new Date((await gh('query($u:String!){user(login:$u){createdAt}}', { u })).user.createdAt).getUTCFullYear();
  const ys = [];
  for (let y = y0; y <= new Date().getUTCFullYear(); y++) ys.push(y);
  const q = 'query($u:String!,$f:DateTime!,$t:DateTime!){user(login:$u){contributionsCollection(from:$f,to:$t){totalCommitContributions restrictedContributionsCount}}}';
  const d = await Promise.all(ys.map(y => gh(q, { u, f: y + '-01-01T00:00:00Z', t: y + '-12-31T23:59:59Z' })));
  return d.reduce((s, r) => { const c = r.user.contributionsCollection; return s + c.totalCommitContributions + c.restrictedContributionsCount; }, 0);
}

const lc = u =>
  fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com', 'User-Agent': 'Mozilla/5.0 (compatible; readme-stats)' },
    body: JSON.stringify({ query: 'query($u:String!){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}}}}', variables: { u } })
  }).then(r => r.json()).then(j => Object.fromEntries(j.data.matchedUser.submitStatsGlobal.acSubmissionNum.map(d => [d.difficulty, d.count])));

export default async req => {
  const q = new URL(req.url).searchParams;
  const u = q.get('user'), l = q.get('lc'), th = q.get('theme'), ac = q.get('accent');
  const show = (q.get('show') || 'commits,solved').split(',');
  const x = /^[0-9a-f]{3,6}$/i.test(ac || '') ? '#' + ac : '';
  const style = th == 'dark' ? css(P.dark, x) : th == 'light' ? css(P.light, x)
    : css(P.light, x) + `@media(prefers-color-scheme:dark){${css(P.dark, x)}}`;

  const [c, k] = await Promise.all([
    R.test(u || '') ? commits(u).catch(() => null) : null,
    R.test(l || '') ? lc(l).catch(() => null) : null
  ]);
  const v = { commits: c, solved: k && k.All, hard: k && k.Hard };
  const rows = show.filter((s, i) => show.indexOf(s) == i && typeof v[s] == 'number').map(s => [s, v[s]]);

  const h = { 'Content-Type': 'image/svg+xml; charset=utf-8' };
  if (!rows.length)
    return new Response(svg(40, '<text x="4" y="24" class="m">unavailable</text>', style),
      { headers: { ...h, 'Cache-Control': 'public, max-age=60, s-maxage=300' } });

  const w = 7.2, src = s => s == 'commits' ? 'github' : 'leetcode';
  const multi = new Set(rows.map(r => src(r[0]))).size > 1;
  let y = 14, last, b = `<text x="4" y="14" class="m">~/${E(u)}</text>`;
  rows.forEach(([s, val]) => {
    if (multi && src(s) != last) { y += 26; b += `<text x="4" y="${y}" class="t"># ${src(s)}</text>`; }
    last = src(s); y += 22;
    const t = val.toLocaleString('en-US');
    b += `<text x="4" y="${y}" class="m">${s}</text><line class="l" x1="${4 + s.length * w + 6}" x2="${276 - t.length * w - 6}" y1="${y - 3}" y2="${y - 3}" stroke-dasharray="1 4"/><text x="276" y="${y}" class="a" text-anchor="end" font-weight="bold">${t}</text>`;
  });
  b += `<rect class="a c" x="4" y="${y + 12}" width="7" height="12"/>`;
  return new Response(svg(y + 24, b, style),
    { headers: { ...h, 'Cache-Control': 'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400' } });
};

export const config = { path: '/api' };