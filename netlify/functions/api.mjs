import {coverSource,coverText,profileDraft} from '../../lib/cover.mjs'
import {parseBio} from '../../public/readme.mjs'
import {liveStore,validId} from '../../lib/storage.mjs'
import {read,userOK,lcOK} from '../../public/model.mjs'
import {render} from '../../public/card.mjs'
// GET /api?user=&lc=&card=profile|galaxy|atlas|data&theme=auto|dark|light&accent=hex
// profile text params: bio, stack, lately, note, foot
const R = /^[\w-]{1,39}$/;
const E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const COL = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#58a6ff';
const MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
const SANS = 'ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
const P = {
  dark: ['#e6edf3', '#7d8590', '#7ee787', '#0d1117', '#2a313c', '#8b9eff'],
  light: ['#1f2328', '#656d76', '#1a7f37', '#f6f8fa', '#d0d7de', '#4f5fd1']
};
const css = ([t, m, a, g, d, b], x) =>
  `.t{fill:${t}}.m{fill:${m}}.a{fill:${x || a}}.b{fill:${b}}.g{fill:${g};stroke:${d}}.d{stroke:${d};fill:none}.r{stroke:${m};fill:none;opacity:.6}.l{stroke:${m}}`;
const svg = (w, h, body, style, ff = MONO, fs = 13) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${ff}" font-size="${fs}"><style>${style}.c{animation:k 1s steps(1) infinite}@keyframes k{50%{opacity:0}}@keyframes f{50%{transform:translateY(-5px)}}@keyframes w{50%{opacity:.15}}@keyframes p{50%{opacity:.4}}@keyframes o{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>${body}</svg>`;
const T = (x, y, c, t, e = '') => `<text class="${c}" x="${x}" y="${y}" ${e}>${E(t)}</text>`;
const wrap = (s, n) => {
  const o = []; let l = '';
  for (const w of String(s).trim().split(/\s+/)) {
    if (l && (l + ' ' + w).length > n) { o.push(l); l = w; } else l = l ? l + ' ' + w : w;
  }
  if (l) o.push(l);
  return o;
};
const rng = s => {
  let a = [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const gh = (query, variables) =>
  fetch('https://api.github.com/graphql', {
    method: 'POST', signal: AbortSignal.timeout(4200),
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

const repos = u => gh(
  'query($u:String!){user(login:$u){pinnedItems(first:6,types:REPOSITORY){nodes{...on Repository{name primaryLanguage{color}}}}repositories(privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false,first:100,orderBy:{field:PUSHED_AT,direction:DESC}){totalCount nodes{languages(first:3,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}}}',
  { u }).then(d => d.user);

const lc = u =>
  fetch('https://leetcode.com/graphql', {
    method: 'POST', signal: AbortSignal.timeout(4200),
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com', 'User-Agent': 'Mozilla/5.0 (compatible; readme-stats)' },
    body: JSON.stringify({ query: 'query($u:String!){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}}}}', variables: { u } })
  }).then(r => r.json()).then(j => Object.fromEntries(j.data.matchedUser.submitStatsGlobal.acSubmissionNum.map(d => [d.difficulty, d.count])));

function profile(u, c, k, g, style) {
  const W = 800; let y = 112, o = '';
  const bio = g('bio') ? wrap(g('bio'), 38) : [];
  bio.forEach((t, i) => o += T(44, y + i * 21, 't', t));
  y += bio.length * 21 + (bio.length ? 12 : 0);
  [['stack', g('stack').replace(/\s*,\s*/g, ' · ')], ['lately', g('lately')], ['note', g('note')]].forEach(([a, b]) => {
    if (!b) return;
    const w = wrap(b, 30);
    o += T(44, y, 'm', a);
    w.forEach((t, i) => o += T(120, y + i * 21, 't', t));
    y += w.length * 21 + 12;
  });
  const rows = [];
  if (c != null) rows.push(['github', [['commits', c]]]);
  if (k) rows.push(['leetcode', [['solved', k.All], ['hard', k.Hard ?? 0]]]);
  let ry = 112;
  rows.forEach(([h, items]) => {
    o += T(430, ry, 't', h, 'font-weight="700"'); ry += 26;
    items.forEach(([a, v]) => {
      o += T(446, ry, 'm', a) +
        `<line class="l" x1="${446 + a.length * 7.8 + 10}" y1="${ry - 4}" x2="${732 - String(v).length * 7.8}" y2="${ry - 4}" stroke-dasharray="1 5" stroke-linecap="round" opacity=".5"/>` +
        T(756, ry, 'a', v, 'text-anchor="end" font-weight="700"');
      ry += 24;
    });
    ry += 16;
  });
  const H = Math.max(y, ry, 200) + 70, head = `~/${u}`;
  o = `<rect class="g" x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16"/>` +
    `<path class="r" d="M14 28V14H28M${W - 28} 14H${W - 14}V28M14 ${H - 28}V${H - 14}H28M${W - 28} ${H - 14}H${W - 14}V${H - 28}"/>` +
    T(44, 58, 't', head, 'font-size="20" font-weight="700"') +
    `<rect class="a c" x="${44 + head.length * 12 + 4}" y="43" width="10" height="20"/>` +
    T(430, 58, 'm', '[ activity ]', 'font-size="15" font-weight="700"') +
    `<line class="d" x1="44" y1="78" x2="392" y2="78"/><line class="d" x1="430" y1="78" x2="756" y2="78"/>` +
    o + (g('foot') ? T(756, H - 28, 'm', g('foot'), 'text-anchor="end" font-size="11"') : '');
  return svg(W, H, o, style);
}

function galaxy(u, c, d, k, style) {
  const W = 440, H = 440, cx = 220, cy = 180, r = rng(u);
  const pal = ['#58a6ff', '#8b9eff', '#e3b341', '#7d8590'];
  let dust = '';
  for (let i = 0; i < 130; i++) {
    const a = r() * 6.283, s = Math.pow(r(), .7) * 175;
    const tw = i % 3 ? '' : ` style="animation:w ${(2 + r() * 3).toFixed(1)}s ease-in-out ${(-r() * 4).toFixed(1)}s infinite"`;
    dust += `<circle cx="${(cx + Math.cos(a) * s).toFixed(1)}" cy="${(cy + Math.sin(a) * s).toFixed(1)}" r="${(.6 + r() * 1.2).toFixed(1)}" fill="${pal[i % 4]}" opacity="${(.25 + r() * .5).toFixed(2)}"${tw}/>`;
  }
  let o = `<g style="transform-origin:${cx}px ${cy}px;animation:o 240s linear infinite">${dust}</g>` +
    `<ellipse cx="${cx}" cy="${cy}" rx="36" ry="17" fill="#8b9eff" opacity=".16" style="animation:p 5s ease-in-out infinite"/><circle class="t" cx="${cx}" cy="${cy}" r="4"/>`;
  const N = d.pinnedItems.nodes, n = N.length;
  N.forEach((x, i) => {
    const a = -1.3 + i * 6.283 / n + (r() - .5) * .3, s = .62 + r() * .3;
    const px = (cx + Math.cos(a) * 140 * s).toFixed(1), py = (cy + Math.sin(a) * 125 * s).toFixed(1), col = COL(x.primaryLanguage?.color);
    o += `<g style="animation:f ${(4 + r() * 3).toFixed(1)}s ease-in-out ${(-r() * 5).toFixed(1)}s infinite">` +
      `<circle cx="${px}" cy="${py}" r="16" fill="${col}" opacity=".16"/><circle cx="${px}" cy="${py}" r="7" fill="${col}"/><circle cx="${px}" cy="${py}" r="2.6" fill="#fff" opacity=".9"/>` +
      T(px, +py + 32, 't', x.name, 'text-anchor="middle" font-size="12" font-weight="500"') + '</g>';
  });
  const lang = {};
  d.repositories.nodes.forEach(nd => nd.languages.edges.forEach(e => {
    const q = lang[e.node.name] || (lang[e.node.name] = { s: 0, c: e.node.color });
    q.s += e.size;
  }));
  const tot = Object.values(lang).reduce((s, v) => s + v.s, 0) || 1;
  const parts = [`${c.toLocaleString('en-US')} commits`, `${d.repositories.totalCount} repositories`];
  if (k) parts.push(`${k.All} solved`);
  o += T(cx, 384, 'b', parts.join(' · '), 'text-anchor="middle" font-size="14" font-weight="600"');
  const L = Object.entries(lang).sort((a, b) => b[1].s - a[1].s).slice(0, 4), x0 = (W - L.length * 108) / 2;
  L.forEach(([nm, v], i) => {
    const x = x0 + i * 108;
    o += `<circle cx="${x + 4}" cy="412" r="4" fill="${COL(v.c)}"/><text class="t" x="${x + 14}" y="416" font-size="11" font-weight="600">${E(nm.slice(0, 11))} <tspan class="m" font-weight="400">${Math.round(v.s / tot * 100)}%</tspan></text>`;
  });
  return svg(W, H, o, style, SANS);
}


// Compact Lo-fi bento patch grid. Cards and GitHub marks link to their repositories.
function bento(u,data,q){
  const projects=Array.isArray(data.projects)?data.projects:[];
  const safe=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const clip=(s,n)=>[...String(s||'')].slice(0,n).join('');
  const wrapText=(s,n)=>{const words=String(s||'').trim().split(/\\s+/);const lines=[];let line='';for(const word of words){if(line&&line.length+word.length+1>n){lines.push(line);line=word}else line+=(line?' ':'')+word}if(line)lines.push(line);return lines};
  const overrides=q.getAll('item').slice(0,12).map(v=>{const [repo,label,description]=v.split('|');return {repo,label,description}});
  const selected=overrides.length?overrides.map(v=>{const p=projects.find(x=>x.name===v.repo);return p?{...p,label:v.label||p.name,description:v.description??p.description}:null}).filter(Boolean):projects.slice(0,12).map(p=>({...p,label:p.name}));
  const W=800,cols=3,cw=226,ch=100,gx=20,gy=12,x0=34,y0=108;
  const rows=Math.max(1,Math.ceil(selected.length/cols)),footerY=y0+rows*(ch+gy)-gy+17,H=footerY+54;
  const panel='#20262d',border='#3a424b',muted='#9aa4ae',bright='#e6edf3';
  let out=`<rect width="${W}" height="${H}" rx="22" fill="#0d1117"/><rect x="12" y="12" width="776" height="${H-24}" rx="18" fill="none" stroke="#333b45" stroke-width="2"/>`;
  out+=`<text x="34" y="51" fill="${bright}" font-family="Arial,sans-serif" font-size="24" font-weight="700" letter-spacing="-.7">THE LO-FI BENTO PATCH GRID</text>`;
  out+=`<text x="36" y="78" fill="${muted}" font-family="Arial,sans-serif" font-size="15">(${selected.length} PROJECTS)</text><text x="766" y="50" text-anchor="end" fill="#7d8590" font-family="monospace" font-size="11">@${safe(u)}</text>`;
  selected.forEach((p,i)=>{
    const col=i%cols,row=Math.floor(i/cols),x=x0+col*(cw+gx),y=y0+row*(ch+gy);
    const dot=p.pinned?'#56d879':'#727d87',url='https://github.com/'+encodeURIComponent(u)+'/'+encodeURIComponent(p.name);
    const title=clip(p.label||p.name,22),lang=clip(p.language||'—',16);
    const desc=clip(wrapText(p.description||'repository / source code',31)[0]||'',31);
    out+=`<a href="${url}" target="_blank" rel="noopener"><rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="13" fill="${panel}" stroke="${border}" stroke-width="1.5"/><circle cx="${x+17}" cy="${y+17}" r="5" fill="${dot}"/><text x="${x+15}" y="${y+45}" fill="${bright}" font-family="monospace" font-size="16" font-weight="700">${safe(title)}</text><text x="${x+15}" y="${y+65}" fill="${muted}" font-family="monospace" font-size="12">(${safe(lang.toLowerCase())})</text><text x="${x+15}" y="${y+85}" fill="#b7c0ca" font-family="monospace" font-size="10.5">${safe(desc)}</text><g transform="translate(${x+cw-29} ${y+8})"><circle cx="10" cy="10" r="10" fill="#303944"/><path transform="translate(3.3 3.2) scale(.56)" fill="#e6edf3" d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2.1c-3.2.7-3.88-1.35-3.88-1.35-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.77.12 3.06.74.81 1.18 1.84 1.18 3.1 0 4.43-2.7 5.4-5.27 5.69.42.37.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></g></a>`;
  });
  const langText=(data.langs||[]).slice(0,4).map(x=>x.name+' '+Math.round(x.pct)+'%').join('  |  ')||'LANGUAGES: —';
  out+=`<rect x="34" y="${footerY}" width="712" height="31" rx="7" fill="#181e25" stroke="${border}"/><text x="47" y="${footerY+20}" fill="#aeb8c3" font-family="monospace" font-size="11.5">LANGS: [ ${safe(langText)} ]</text>`;
  return svg(W,H,out,`a{cursor:pointer}a:hover rect{stroke:#7d8792;stroke-width:2.5}`,SANS,14);
}

// The public JSON route returns only the fields needed by the editor.
// Use one contribution query with year aliases, independent of the card layout.
const memo = new Map()
function cached(key,load) {
  const existing=memo.get(key)
  if(existing?.until>Date.now())return existing.value
  const value=load().catch(error=>{memo.delete(key);throw error})
  if(memo.size>=100)memo.delete(memo.keys().next().value)
  memo.set(key,{value,until:Date.now()+900000})
  return value
}
async function loadPublic(u) {
  const query=`query($u:String!){user(login:$u){
    name bio createdAt
    pinnedItems(first:6,types:REPOSITORY){nodes{...on Repository{name isPrivate description primaryLanguage{name}}}}
    repositories(privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false,first:100,orderBy:{field:PUSHED_AT,direction:DESC}){
      totalCount nodes{name description primaryLanguage{name} languages(first:12,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
    }
  }}`
  const {user}=await gh(query,{u})
  if(!user)throw Error('No public profile')
  const bytes=new Map()
  let total=0
  for(const repo of user.repositories.nodes){
    for(const {node,size} of repo.languages.edges){
      bytes.set(node.name,(bytes.get(node.name)||0)+size)
      total+=size
    }
  }
  const langs=total?[...bytes].sort((a,b)=>b[1]-a[1]).slice(0,4)
    .map(([name,n])=>({name,pct:Math.round(n*1000/total)/10})):[]
  const start=Math.max(2007,new Date(user.createdAt).getUTCFullYear())
  const years=[]
  for(let y=start;y<=new Date().getUTCFullYear();y++)
    years.push(`y${y}:contributionsCollection(from:"${y}-01-01T00:00:00Z",to:"${y}-12-31T23:59:59Z"){totalCommitContributions}`)
  const sums=years.length?await gh(`query($u:String!){user(login:$u){${years.join(' ')}}}`,{u}).catch(()=>null):null
  return {
    name:user.name,bio:user.bio,langs,count:user.repositories.totalCount,
    pins:user.pinnedItems.nodes.filter(n=>n&&!n.isPrivate).map(n=>n.name),
    repos:user.repositories.nodes.map(n=>n.name),
    projects:[...user.pinnedItems.nodes.filter(n=>n&&!n.isPrivate).map(n=>({...n,isPinned:true})),...user.repositories.nodes.map(n=>({...n,isPinned:false}))].filter((n,i,a)=>a.findIndex(x=>x.name===n.name)===i).map(n=>({name:n.name,description:n.description||'',language:n.primaryLanguage?.name||'—',pinned:!!n.isPinned})),
    commits:sums?.user?Object.values(sums.user).reduce((s,v)=>s+v.totalCommitContributions,0):null
  }
}
async function publicBio(u,freeform=false,setup=false) {
  const query=`query($u:String!){repository(owner:$u,name:$u){
    isPrivate object(expression:"HEAD:README.md"){... on Blob{text}}
  }}`
  const {repository}=await gh(query,{u})
  if(repository?.isPrivate!==false||!repository.object?.text)return null
  const md=repository.object.text
  if(setup)return {draft:profileDraft(md)}
  if(freeform)return coverSource(md)
  if(md.trimStart().startsWith('<!-- orbit:split -->')||/<!--\s*orbit:markdown[ \t]*\r?\n/i.test(md))return {markdown:coverSource(md).slice(0,6000)}
  return parseBio(md)
}

export async function liveImage(url,store) {
  const id=url.get('live')
  if(!validId(id))return new Response('Invalid card ID',{status:400})
  const settings=await store.get(id,{type:'json'})
  if(!settings)return new Response('Card not found',{status:404})
  const q=new URLSearchParams(settings.query)
  q.set('layout',url.get('layout')||'wide')
  q.set('text',url.get('text')==='markdown'?'markdown':q.get('source')==='readme'?'readme':'')
  return atlas(q,true)
}
async function atlas(q,live=false){
  const config=read(q)
  const json=q.get('card')==='data'
  const user=q.get('user')||''
  if(!userOK.test(user)||!lcOK.test(config.lc))return Response.json({error:'Check your username.'},{status:400})
  const setup=json&&q.get('setup')==='profile'
  const freeform=q.get('text')==='markdown'&&!json
  const fromFile=(freeform||q.get('text')==='readme') && !['side','overlay'].includes(q.get('layout'))
  const [data,solved,source]=await Promise.all([
    
    cached('gh:'+user.toLowerCase(),()=>loadPublic(user)).catch(()=>null),
    config.lc?cached('lc:'+config.lc,()=>lc(config.lc)).catch(()=>null):null,
    fromFile?publicBio(user,freeform,setup).catch(()=>null):null
  ])
  const headers={'Cache-Control':data?'public, max-age=600, s-maxage=3600, stale-while-revalidate=86400':'no-store','X-Content-Type-Options':'nosniff'}
  if(!data&&json)return Response.json({error:'Could not load this GitHub profile. Check the username or try again later.'},{headers,status:503})
  if(live||fromFile){
    headers['Cache-Control']='no-cache, max-age=0, must-revalidate'
    headers['Netlify-CDN-Cache-Control']='no-store'
  }
  const result={...data,solved:solved?.All??null}
  if(fromFile&&!freeform){
    if(setup)result.draft=source?.draft??null
    else if(source?.markdown!=null)result.markdown=source.markdown
    else result.readme=source
  }
  if(json)return Response.json(result,{headers})
  if(q.get('card')==='bento'){
    if(!data)return new Response('GitHub data unavailable',{status:503,headers});
    return new Response(bento(user,result,q),{headers:{...headers,'Content-Type':'image/svg+xml; charset=utf-8'}});
  }
  const card=read(q,result)
  if(source&&!freeform&&source.markdown==null)Object.assign(card,source)
  const body=freeform?source:source?.markdown
  const cover=body?coverText(body,card.compact):null
  card.overlay=q.get('layout')==='overlay'
  card.side=card.overlay||q.get('layout')==='side'
  return new Response(render(card,result,cover),{headers:{...headers,'Content-Type':'image/svg+xml; charset=utf-8'}})
}

export default async req => {
  const q = new URL(req.url).searchParams, g = k => q.get(k) || '';
  const u = g('user'), l = g('lc'), th = g('theme'), ac = g('accent'), card = g('card');
  if(q.has('live')){
    try{return await liveImage(q,await liveStore())}
    catch{return new Response('Card storage unavailable',{status:503})}
  }
  if (card === 'atlas' || card === 'data' || card === 'bento') return atlas(q);
  const x = /^[0-9a-f]{3,6}$/i.test(ac) ? '#' + ac : '';
  const style = th == 'dark' ? css(P.dark, x) : th == 'light' ? css(P.light, x)
    : css(P.light, x) + `@media(prefers-color-scheme:dark){${css(P.dark, x)}}`;
  const h = { 'Content-Type': 'image/svg+xml; charset=utf-8' };
  const err = (m, ttl = 'public, max-age=60, s-maxage=300') =>
    new Response(svg(300, 40, `<text x="10" y="24" class="m">${m}</text>`, style, MONO, 12), { headers: { ...h, 'Cache-Control': ttl } });
  if (!R.test(u)) return err('user not found');

  const [c, k, d] = await Promise.all([
    commits(u).catch(() => null),
    R.test(l) ? lc(l).catch(() => null) : null,
    card == 'galaxy' ? repos(u).catch(() => null) : null
  ]);

  const out = card == 'galaxy' ? (c != null && d ? galaxy(u, c, d, k, style) : null)
    : (c != null || k ? profile(u, c, k, g, style) : null);
  if (!out) return err('unavailable');
  return new Response(out, { headers: { ...h, 'Cache-Control': 'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400' } });
};

export const config = { path: '/api' };
