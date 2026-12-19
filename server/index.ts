import { SQL } from "bun";

const ADMIN_KEY = Bun.env.ADMIN_KEY || "";
let db: SQL | null = null;
let ready: Promise<unknown> | null = null;

async function getDb(): Promise<SQL> {
  if (!Bun.env.DATABASE_URL) throw new Error("DATABASE_URL no configurada");
  if (!db) db = new SQL(Bun.env.DATABASE_URL);
  if (!ready) {
    const conn = db;
    ready = (async () => {
      await conn.unsafe(`CREATE TABLE IF NOT EXISTS oatech_contactos (id SERIAL PRIMARY KEY, nombre TEXT NOT NULL, empresa TEXT, email TEXT NOT NULL, servicio TEXT, mensaje TEXT, fecha TIMESTAMPTZ DEFAULT now())`);
      await conn.unsafe(`CREATE TABLE IF NOT EXISTS oatech_diagnosticos (id SERIAL PRIMARY KEY, nombre TEXT NOT NULL, empresa TEXT, email TEXT NOT NULL, puntaje INT, nivel TEXT, respuestas TEXT, fecha TIMESTAMPTZ DEFAULT now())`);
    })().catch((e) => { ready = null; throw e; });
  }
  await ready;
  return db;
}

const BRAND = "https://oatech-brand-production.up.railway.app";
const WA = "https://wa.me/447766285137?text=Hola%20Osvaldo%2C%20vi%20la%20p%C3%A1gina%20de%20OA%20Tech%20y%20quiero%20conversar.";
const DEMO = "https://demo.oatech.com.co";
const FOTOS = "https://cdn.jsdelivr.net/gh/OsvaldoAguilar2024/oatech-web@f5ca1a4d3bb49be7d655d3f9d4d76de8e8b0abf7/fotos";
const F = (n: string) => `${FOTOS}/${n}.avif`;
const CDN = "https://cdn.jsdelivr.net/gh/OsvaldoAguilar2024/oatech-web@8b54fbe115bdb898c1d9975c176366385d52210f";
const C = (n: string) => `${CDN}/fotos/${n}.webp`;
const MARCA = "https://cdn.jsdelivr.net/gh/OsvaldoAguilar2024/oatech-web@ca849eb5d52099715d7675b0656bffdf3608275e/fotos/marca.png";
/* Fotos de Unsplash (licencia Unsplash: uso libre, comercial, sin atribución obligatoria) */
const U = (id: string, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;

/* ───────────────────────── Estilos compartidos ───────────────────────── */
const CSS = `
:root{--bg:#07090c;--bg2:#0c1015;--bg3:#11161d;--ink:#eef2f5;--muted:#8d99a6;--dim:#5b6673;--line:rgba(255,255,255,.09);--line2:rgba(255,255,255,.16);--ac:#3cc6ea;--ac-ink:#04131a;--sol:#E5BE5E;--nar:#E8935A;--rail:56px}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;background:var(--bg)}
body{background:var(--bg);color:var(--ink);font-family:Inter,system-ui,sans-serif;font-size:17px;line-height:1.6;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:inherit}
img{max-width:100%;display:block}
::selection{background:var(--ac);color:var(--ac-ink)}
.disp{font-family:Archivo,"Arial Narrow",sans-serif;font-stretch:68%;font-weight:800;text-transform:uppercase;line-height:.96;letter-spacing:-.01em}
.mono{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:12px;letter-spacing:.14em;text-transform:uppercase}
.ac{color:var(--ac)}
/* grano cinematográfico */
body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:90;opacity:.06;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
/* riel lateral */
.rail{position:fixed;left:0;top:0;bottom:0;width:var(--rail);border-right:1px solid var(--line);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:22px 0 70px;z-index:40;background:rgba(7,9,12,.6);backdrop-filter:blur(6px)}
.rail .v{writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap}
.rail .word{font-family:Archivo,sans-serif;font-stretch:68%;font-weight:800;font-size:20px;letter-spacing:.18em}
.rail .est{color:var(--dim)}
.rail .dot{width:7px;height:7px;border-radius:50%;background:var(--ac);box-shadow:0 0 14px var(--ac)}
/* barra superior */
.top{position:fixed;top:0;left:var(--rail);right:0;z-index:50;display:flex;align-items:center;justify-content:space-between;padding:16px 36px;transition:background .3s,border-color .3s;border-bottom:1px solid transparent}
.top.solid{background:rgba(7,9,12,.82);backdrop-filter:blur(10px);border-color:var(--line)}
.top .logo img{height:40px;width:auto}
.top nav{display:flex;gap:34px;align-items:center}
.top nav a{text-decoration:none;color:var(--muted);transition:color .2s}
.top nav a:hover,.top nav a.on{color:var(--ink)}
.top nav a.cta{color:var(--ac-ink);background:var(--ac);padding:10px 16px;border-radius:2px}
.burger{display:none;background:none;border:1px solid var(--line2);color:var(--ink);padding:9px 12px;cursor:pointer;font:inherit}
main{margin-left:var(--rail)}
.wrap{max-width:1240px;margin:0 auto;padding:0 36px}
/* botones */
.btn{display:inline-flex;align-items:center;gap:10px;background:var(--ac);color:var(--ac-ink);text-decoration:none;font-weight:600;font-size:15px;padding:16px 26px;border:0;border-radius:2px;cursor:pointer;font-family:inherit;transition:transform .2s,box-shadow .2s}
.btn:hover{transform:translateY(-2px);box-shadow:0 10px 30px -10px var(--ac)}
.btn.ghost{background:transparent;color:var(--ink);border:1px solid var(--line2)}
.btn.ghost:hover{border-color:var(--ink);box-shadow:none}
.btn.sol{background:var(--sol);color:#1f1a0c}
.btn.sol:hover{box-shadow:0 10px 30px -10px var(--sol)}
.btn.nar{background:var(--nar);color:#24130a}
.btn.nar:hover{box-shadow:0 10px 30px -10px var(--nar)}
/* héroe */
.hero{position:relative;min-height:100vh;min-height:100svh;display:flex;align-items:flex-end;overflow:hidden;border-bottom:1px solid var(--line)}
.hero .hphoto{position:absolute;inset:0}
.hero .hphoto img{width:100%;height:100%;object-fit:cover;object-position:center;filter:grayscale(.5) brightness(.45) contrast(1.1)}
.hero .hphoto::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,9,12,.92) 0%,rgba(7,9,12,.6) 50%,rgba(7,9,12,.35) 100%),linear-gradient(180deg,rgba(7,9,12,.4),transparent 30%,transparent 60%,var(--bg))}
.hero .gridbg{position:absolute;inset:0;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:80px 80px;-webkit-mask-image:radial-gradient(ellipse at 70% 40%,#000 10%,transparent 75%);mask-image:radial-gradient(ellipse at 70% 40%,#000 10%,transparent 75%);animation:gridmove 30s linear infinite}
@keyframes gridmove{to{background-position:80px 80px,80px 80px}}
.hero .term{position:absolute;right:5%;top:15%;width:min(400px,30vw);border:1px solid var(--line2);background:rgba(12,16,21,.75);backdrop-filter:blur(8px);box-shadow:0 30px 80px -30px rgba(60,198,234,.35)}
.hero .term .bar{display:flex;align-items:center;gap:6px;padding:12px 14px;border-bottom:1px solid var(--line)}
.hero .term .bar i{width:9px;height:9px;border-radius:50%;background:var(--line2)}
.hero .term .bar i:first-child{background:var(--ac)}
.hero .term .bar span{margin-left:auto;color:var(--dim);font-size:10.5px}
.hero .term .ln{padding:12px 16px;border-bottom:1px dashed var(--line);color:var(--muted);display:flex;gap:14px;align-items:center;font-size:12.5px;opacity:0;animation:lnin .6s forwards}
.hero .term .ln:last-child{border-bottom:0;color:var(--ink)}
.hero .term .ln b{color:var(--dim);font-weight:400}
.hero .term .ln em{margin-left:auto;font-style:normal;color:#5ed39a}
.hero .term .ln:nth-child(2){animation-delay:.8s}.hero .term .ln:nth-child(3){animation-delay:1.3s}.hero .term .ln:nth-child(4){animation-delay:1.8s}.hero .term .ln:nth-child(5){animation-delay:2.3s}.hero .term .ln:nth-child(6){animation-delay:2.8s}
.hero .term .cursor{margin-left:auto;width:9px;height:16px;background:var(--ac);animation:blink 1s steps(1) infinite}
@keyframes lnin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes blink{50%{opacity:0}}
@media (max-height:780px){.hero .term{display:none}}
.hero .glow{position:absolute;inset:0;background:radial-gradient(800px 500px at 75% 30%,rgba(60,198,234,.16),transparent 70%),radial-gradient(700px 420px at 10% 90%,rgba(12,80,136,.35),transparent 70%)}
.hero .inner{position:relative;width:100%;padding:120px 36px 120px;max-width:1400px;margin:0 auto}
.hero h1{font-size:clamp(52px,min(10vw,19vh),170px)}
.hero h1 .l2{display:block;color:transparent;-webkit-text-stroke:1.5px var(--ink)}
.hero .row{display:flex;justify-content:space-between;align-items:flex-end;gap:40px;margin-top:34px;flex-wrap:wrap}
.hero .lead{max-width:560px;color:#c9d1d9;font-size:19px}
.hero .ctas{display:flex;gap:12px;flex-wrap:wrap}
.hero .kick{margin-bottom:22px;display:flex;gap:14px;align-items:center;color:var(--muted)}
.hero .kick b{color:var(--ac);font-weight:500}
/* cinta */
.strip{border-bottom:1px solid var(--line);overflow:hidden;white-space:nowrap;padding:18px 0;background:var(--bg2)}
.strip .t{display:inline-block;animation:slide 80s linear infinite}
.strip:hover .t{animation-play-state:paused}
.strip span{font-family:Archivo,sans-serif;font-stretch:68%;font-weight:700;text-transform:uppercase;font-size:28px;color:var(--dim);margin:0 26px}
.strip span i{font-style:normal;color:var(--ac);margin-left:52px}
@keyframes slide{to{transform:translateX(-50%)}}
/* capítulos */
.ch{position:relative;padding:140px 0;border-bottom:1px solid var(--line)}
.ch-head{display:grid;grid-template-columns:200px 1fr;gap:36px;margin-bottom:70px}
.ch-num{font-family:Archivo,sans-serif;font-stretch:68%;font-weight:800;font-size:120px;line-height:.8;color:transparent;-webkit-text-stroke:1px var(--line2)}
.ch-label{color:var(--ac);margin-bottom:22px;display:flex;gap:12px;align-items:center}
.ch-label::before{content:"";width:28px;height:1px;background:currentColor}
.ch h2{font-size:clamp(44px,7vw,108px)}
.ch .intro{max-width:640px;color:#bfc8d1;font-size:19px;margin-top:28px}
/* proyecto */
.proj{display:grid;grid-template-columns:1.15fr 1fr;gap:56px;align-items:start}
.frame{position:relative;border:1px solid var(--line2);background:var(--bg3);overflow:hidden;aspect-ratio:16/9}
.frame.wide{aspect-ratio:21/8;margin-bottom:56px}
.frame.wide img{object-position:center 60%}
.frame.duo img{filter:grayscale(.55) brightness(.75) contrast(1.08)}
.frame.duo::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 40%,rgba(7,9,12,.55)),rgba(60,198,234,.10);mix-blend-mode:normal;pointer-events:none}
.card .ico{width:34px;height:34px;color:var(--ac);margin-bottom:22px;display:block}
.portrait{margin-top:36px;border:1px solid var(--line2);overflow:hidden;max-width:380px;aspect-ratio:4/5;background:var(--bg3)}
.portrait img{width:100%;height:100%;object-fit:cover;filter:contrast(1.03)}
.frame img{width:100%;height:100%;object-fit:cover;transition:transform 1.2s cubic-bezier(.2,.7,.2,1)}
.frame:hover img{transform:scale(1.04)}
.frame .corner{position:absolute;left:0;bottom:0;background:rgba(7,9,12,.85);padding:10px 14px;color:var(--ink)}
.frame .fallback{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:Archivo,sans-serif;font-stretch:68%;font-weight:800;font-size:64px;text-transform:uppercase;z-index:-1}
.meta-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.chip{border:1px solid var(--line2);padding:7px 12px;color:var(--muted)}
.chip.live{color:var(--ink)}
.chip.live::before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:#5ed39a;margin-right:8px;vertical-align:1px;box-shadow:0 0 10px #5ed39a}
.chip.soon::before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--nar);margin-right:8px;vertical-align:1px}
.feat{list-style:none;border-top:1px solid var(--line)}
.feat li{display:grid;grid-template-columns:44px 1fr;gap:10px;padding:18px 0;border-bottom:1px solid var(--line)}
.feat li .n{color:var(--dim);padding-top:4px}
.feat li b{display:block;font-weight:600;font-size:17px}
.feat li span{color:var(--muted);font-size:15px}
.proj .side p.say{font-size:22px;line-height:1.45;margin-bottom:28px;color:var(--ink)}
.proj .side .btn{margin-top:30px}
.stat-row{display:grid;grid-template-columns:repeat(3,1fr);margin-top:56px;border-top:1px solid var(--line)}
.stat{padding:26px 26px 0 0}
.stat+.stat{padding-left:26px;border-left:1px solid var(--line)}
.stat .big{font-family:Archivo,sans-serif;font-stretch:68%;font-weight:800;font-size:64px;line-height:1}
.stat p{color:var(--muted);font-size:14px;margin-top:8px}
.note{color:var(--dim);font-size:13px;margin-top:26px}
/* tarjetas */
.grid4{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line);border-left:1px solid var(--line)}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--line);border-left:1px solid var(--line)}
.grid2{display:grid;grid-template-columns:repeat(2,1fr);border-top:1px solid var(--line);border-left:1px solid var(--line)}
.card{border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding:34px 30px 38px;position:relative;transition:background .3s;text-decoration:none;display:block}
.card:hover{background:var(--bg2)}
.card .k{color:var(--dim);margin-bottom:46px;display:flex;justify-content:space-between}
.card h3{font-family:Archivo,sans-serif;font-stretch:68%;font-weight:800;text-transform:uppercase;font-size:34px;line-height:.95;margin-bottom:14px}
.card p{color:var(--muted);font-size:15px}
.card ul{list-style:none;margin-top:16px}
.card li{color:#c3ccd5;font-size:14.5px;padding:7px 0;border-top:1px dashed var(--line)}
.card .for{margin-top:18px;color:var(--dim);font-size:13.5px}
.card:has(.arrow){padding-bottom:64px}
.card.media .frame{margin:-34px -30px 30px;border:0;border-bottom:1px solid var(--line)}
.card.media .k{margin-bottom:18px}
.card.media h3{font-size:40px}
.card .arrow{position:absolute;right:26px;bottom:26px;color:var(--ac);transition:transform .25s}
.card:hover .arrow{transform:translate(4px,-4px)}
.ch-foot{display:flex;gap:12px;flex-wrap:wrap;margin-top:50px;align-items:center}
.shot{position:relative;border:1px solid var(--line2);background:var(--bg3);overflow:hidden;aspect-ratio:16/10;box-shadow:0 40px 90px -40px rgba(60,198,234,.35)}
.shot img{width:100%;height:100%;object-fit:cover;object-position:left top;transition:transform 1.2s cubic-bezier(.2,.7,.2,1)}
a.shot:hover img{transform:scale(1.02)}
.shot .corner{position:absolute;left:0;bottom:0;background:rgba(7,9,12,.88);padding:9px 13px;color:var(--ink)}
/* fondos de capítulo */
.ch.hasbg{overflow:hidden}
.ch.hasbg>.wrap{position:relative;z-index:1}
.chbg{position:absolute;left:0;right:0;top:0;height:820px;z-index:0;pointer-events:none}
.chbg img{width:100%;height:100%;object-fit:cover;object-position:center 35%;filter:grayscale(.35) brightness(.55) contrast(1.05)}
.chbg.top img{object-position:center 15%}
.chbg::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,9,12,.88) 0%,rgba(7,9,12,.55) 55%,rgba(7,9,12,.35) 100%),linear-gradient(180deg,var(--bg) 0%,rgba(7,9,12,.2) 18%,rgba(7,9,12,.35) 60%,var(--bg) 100%)}
/* IA sin humo */
.verd{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line);border-left:1px solid var(--line)}
.verd>div{border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding:28px 26px 30px;position:relative}
.verd i{display:block;width:12px;height:12px;border-radius:50%;margin-bottom:18px}
.verd .mono{color:var(--dim);font-size:10.5px}
.verd b{display:block;font-family:Archivo,sans-serif;font-stretch:68%;font-weight:800;text-transform:uppercase;font-size:28px;line-height:1;margin:8px 0 10px}
.verd p{color:var(--muted);font-size:14.5px}
.iacost{display:grid;grid-template-columns:1fr 1.05fr;gap:56px;margin-top:80px;align-items:start}
.calc2{border:1px solid var(--line2);background:var(--bg2);padding:28px}
.calc2 .cap{color:var(--ac);margin-bottom:20px}
.calc2 .in{display:grid;grid-template-columns:1fr 1fr;gap:16px 20px}
.calc2 label{display:grid;gap:6px}
.calc2 label span{font-size:13px;color:var(--muted)}
.calc2 input{background:transparent;border:0;border-bottom:1px solid var(--line2);color:var(--ink);font:inherit;font-size:18px;padding:8px 0;outline:none;border-radius:0;font-variant-numeric:tabular-nums}
.calc2 input:focus{border-color:var(--ac)}
.calc2 .out{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:24px}
.calc2 .out>div{border:1px solid var(--line);padding:14px 16px}
.calc2 .out .mono{display:block;color:var(--dim);font-size:10.5px;margin-bottom:6px}
.calc2 .out b{font-family:Archivo,sans-serif;font-stretch:68%;font-weight:800;font-size:34px;line-height:1;font-variant-numeric:tabular-nums}
.calc2 .out .v{grid-column:1/-1;border-color:var(--ac);background:rgba(60,198,234,.06)}
.calc2 .out .v b{font-family:Inter,sans-serif;font-size:17px;font-weight:600;line-height:1.4}
/* proceso */
.steps4{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line)}
.steps4>div{padding:28px 26px 10px 0}
.steps4>div+div{padding-left:26px;border-left:1px solid var(--line)}
.steps4 .disp{font-size:64px;color:var(--ac)}
.steps4 b{display:block;margin:12px 0 6px;font-size:19px}
.steps4 p{color:var(--muted);font-size:15px}
.steps4 .t{display:block;margin-top:14px;color:var(--dim);font-size:11px}
/* manifiesto */
.mani{font-family:Archivo,sans-serif;font-stretch:68%;font-weight:800;text-transform:uppercase;font-size:clamp(40px,6.4vw,96px);line-height:1.04}
.mani .o{color:transparent;-webkit-text-stroke:1.2px var(--ink)}
/* sobre mí */
.about{display:grid;grid-template-columns:1fr 1.2fr;gap:64px}
.about .name{font-size:clamp(56px,8vw,128px)}
.about .role{color:var(--ac);margin-top:16px}
.about p{color:#c0c9d2;margin-bottom:18px;font-size:18px}
.creds{list-style:none;margin-top:28px;border-top:1px solid var(--line)}
.creds li{padding:13px 0;border-bottom:1px solid var(--line);display:flex;gap:16px;color:#d4dbe2;font-size:15.5px}
.creds li .mono{color:var(--dim);min-width:34px;padding-top:2px}
/* contacto */
.contact{display:grid;grid-template-columns:1fr 1.1fr;gap:64px}
.chan{display:block;text-decoration:none;border-top:1px solid var(--line);padding:22px 0;transition:padding .25s}
.chan:last-child{border-bottom:1px solid var(--line)}
.chan:hover{padding-left:12px}
.chan .mono{color:var(--dim)}
.chan b{display:block;font-size:22px;font-weight:600;margin-top:4px}
form.cf{display:grid;gap:16px}
.cf label{display:grid;gap:8px}
.cf label span{font-family:"JetBrains Mono",monospace;font-size:11.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.cf input,.cf select,.cf textarea{background:transparent;border:0;border-bottom:1px solid var(--line2);color:var(--ink);font:inherit;padding:10px 0;outline:none;border-radius:0}
.cf select option{background:var(--bg2)}
.cf input:focus,.cf select:focus,.cf textarea:focus{border-color:var(--ac)}
.cf textarea{min-height:110px;resize:vertical}
.cf .two{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.cf .btn{justify-self:start;margin-top:10px}
.ok{display:none;border:1px solid var(--ac);padding:26px;color:var(--ink)}
.err{display:none;border:1px solid var(--nar);padding:20px;margin-top:16px;color:var(--ink)}
.err a{color:var(--nar)}
/* pie */
footer{padding:60px 0 120px;color:var(--dim);font-size:14px}
footer .wrap{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap}
footer a{color:var(--muted)}
.bigword{font-family:Archivo,sans-serif;font-stretch:68%;font-weight:800;text-transform:uppercase;font-size:clamp(90px,21vw,340px);line-height:.8;color:transparent;-webkit-text-stroke:1px var(--line2);text-align:center;padding-top:60px;user-select:none;letter-spacing:-.01em}
/* barra de estado inferior */
.status{position:fixed;left:var(--rail);right:0;bottom:0;z-index:45;display:flex;align-items:center;gap:26px;padding:14px 36px;background:rgba(7,9,12,.85);backdrop-filter:blur(10px);border-top:1px solid var(--line)}
.status .cur{min-width:210px;color:var(--ink)}
.status .cur b{color:var(--ac);font-weight:500;margin-right:10px}
.segs{flex:1;display:flex;gap:6px}
.segs a{flex:1;height:3px;background:var(--line2);position:relative;cursor:pointer}
.segs a::after{content:"";position:absolute;inset:0;background:var(--ac);transform:scaleX(0);transform-origin:left;transition:transform .5s}
.segs a.done::after{transform:scaleX(1)}
.segs a.now::after{transform:scaleX(1);box-shadow:0 0 10px var(--ac)}
.segs a:hover{background:var(--muted)}
.status .scroll{color:var(--muted)}
.wa{position:fixed;right:24px;bottom:70px;z-index:60;width:54px;height:54px;border-radius:50%;background:#25d366;color:#04140a;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px -8px rgba(37,211,102,.6);transition:transform .2s}
.wa:hover{transform:scale(1.07)}
.wa svg{width:26px;height:26px}
/* cursor */
.cur-dot,.cur-ring{position:fixed;top:0;left:0;pointer-events:none;z-index:200;border-radius:50%;opacity:0;transition:opacity .3s}
.cur-dot{width:6px;height:6px;margin:-3px 0 0 -3px;background:var(--ac);box-shadow:0 0 12px var(--ac)}
.cur-ring{width:46px;height:46px;margin:-23px 0 0 -23px;border:1px solid rgba(60,198,234,.55);background:rgba(7,9,12,.35) url(${MARCA}) center/26px auto no-repeat;transition:opacity .3s,width .25s,height .25s,margin .25s,background .25s,border-color .25s}
.cur-ring.hot{width:64px;height:64px;margin:-32px 0 0 -32px;background-color:rgba(60,198,234,.12);background-size:32px auto;border-color:var(--ac)}
.has-cursor .cur-ring{opacity:1}
@media (pointer:fine){.has-cursor,.has-cursor a,.has-cursor button{cursor:none}.has-cursor input,.has-cursor textarea,.has-cursor select{cursor:auto}}
/* revelado */
.rv{opacity:0;transform:translateY(34px);transition:opacity 1s cubic-bezier(.2,.7,.2,1),transform 1s cubic-bezier(.2,.7,.2,1)}
.rv.in{opacity:1;transform:none}
.rv.d1{transition-delay:.1s}.rv.d2{transition-delay:.2s}.rv.d3{transition-delay:.3s}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.rv{opacity:1;transform:none}}
/* responsive */
@media (max-width:1000px){
  .proj,.about,.contact{grid-template-columns:1fr;gap:40px}
  .grid4{grid-template-columns:1fr 1fr}
  .grid3{grid-template-columns:1fr}
  .ch-head{grid-template-columns:1fr;gap:10px}
  .ch-num{font-size:72px}
  .hero .term{display:none}
  .verd{grid-template-columns:1fr 1fr}
  .iacost{grid-template-columns:1fr;gap:40px}
  .steps4{grid-template-columns:1fr 1fr}
  .steps4>div:nth-child(3){padding-left:0;border-left:0}
}
@media (max-width:760px){
  :root{--rail:0px}
  .rail{display:none}
  .top{padding:12px 18px}
  .top .logo img{height:32px}
  .burger{display:block}
  .top nav{display:none;position:absolute;top:100%;left:0;right:0;flex-direction:column;align-items:flex-start;gap:0;background:var(--bg);border-bottom:1px solid var(--line);padding:6px 18px 18px}
  .top nav.open{display:flex}
  .top nav a{padding:12px 0;width:100%;border-bottom:1px solid var(--line)}
  .top nav a.cta{margin-top:12px;text-align:center;border:0}
  .wrap{padding:0 20px}
  .hero .inner{padding:0 20px 110px}
  .hero .term{display:none}
  .verd{grid-template-columns:1fr}
  .calc2 .in,.calc2 .out{grid-template-columns:1fr}
  .steps4{grid-template-columns:1fr}
  .steps4>div+div{padding-left:0;border-left:0;border-top:1px solid var(--line)}
  .hero .kick span{display:none}
  .hero .inner{padding-top:100px}
  .ch{padding:90px 0}
  .ch-head{margin-bottom:44px}
  .grid4,.grid2{grid-template-columns:1fr}
  .stat-row{grid-template-columns:1fr}
  .stat+.stat{padding-left:0;border-left:0;border-top:1px solid var(--line)}
  .stat{padding:20px 0}
  .cf .two{grid-template-columns:1fr}
  .status{display:none}
  .wa{bottom:20px;right:16px;width:50px;height:50px}
  .chbg{height:640px}
  .chbg::after{background:linear-gradient(180deg,var(--bg) 0%,rgba(7,9,12,.45) 15%,rgba(7,9,12,.6) 60%,var(--bg) 100%)}
  .frame.wide{aspect-ratio:4/3}
  footer{padding-bottom:60px}
}
`;

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,500..900&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">`;

const WA_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z"/></svg>`;

/* Script compartido: menú, barra superior, revelado, capítulos y formulario */
const SHARED_JS = `
(function(){
  var top=document.querySelector(".top");
  function onScroll(){ top.classList.toggle("solid", window.scrollY>40); }
  window.addEventListener("scroll", onScroll, {passive:true}); onScroll();
  var b=document.getElementById("burger"), n=document.getElementById("nav");
  if(b){ b.addEventListener("click", function(){ var o=n.classList.toggle("open"); b.setAttribute("aria-expanded", o?"true":"false"); });
    n.addEventListener("click", function(e){ if(e.target.tagName==="A"){ n.classList.remove("open"); b.setAttribute("aria-expanded","false"); } }); }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }); }, {threshold:.12});
  document.querySelectorAll(".rv").forEach(function(el){ io.observe(el); });
  var secs=[].slice.call(document.querySelectorAll("[data-ch]"));
  var segs=document.getElementById("segs"), cur=document.getElementById("cur");
  secs.forEach(function(s){ var a=document.createElement("a"); a.href="#"+s.id; a.setAttribute("aria-label", s.getAttribute("data-ch")+" "+s.getAttribute("data-name")); segs.appendChild(a); });
  var links=[].slice.call(segs.children);
  function upd(){
    var y=window.scrollY+window.innerHeight*.45, k=0;
    secs.forEach(function(s,i){ if(s.offsetTop<=y) k=i; });
    links.forEach(function(a,i){ a.className = i<k ? "done" : (i===k ? "now" : ""); });
    var s=secs[k]; cur.innerHTML="<b>"+s.getAttribute("data-ch")+"</b>"+s.getAttribute("data-name");
    document.querySelectorAll(".top nav a[data-sec]").forEach(function(a){ a.classList.toggle("on", a.getAttribute("data-sec")===s.id); });
  }
  window.addEventListener("scroll", upd, {passive:true}); window.addEventListener("resize", upd); upd();
  document.querySelectorAll(".frame img").forEach(function(im){ im.addEventListener("error", function(){ im.style.display="none"; }); });
  if(window.matchMedia("(pointer:fine)").matches && !window.matchMedia("(prefers-reduced-motion:reduce)").matches){
    var d=document.getElementById("cdot"), r=document.getElementById("cring"), mx=-100, my=-100, rx=-100, ry=-100;
    document.addEventListener("mousemove", function(e){ mx=e.clientX; my=e.clientY; document.body.classList.add("has-cursor"); d.style.transform="translate("+mx+"px,"+my+"px)"; });
    document.addEventListener("mouseleave", function(){ document.body.classList.remove("has-cursor"); });
    document.addEventListener("mouseover", function(e){ r.classList.toggle("hot", !!e.target.closest("a,button,select,.card")); });
    (function loop(){ rx+=(mx-rx)*.3; ry+=(my-ry)*.3; r.style.transform="translate("+rx+"px,"+ry+"px)"; requestAnimationFrame(loop); })();
  }
 var f=document.getElementById("contacto-form");
 if(f) f.addEventListener("submit", async function(e){
 e.preventDefault();
 var form=this, btn=form.querySelector("button[type=submit]"), err=document.getElementById("cf-err");
 var data=Object.fromEntries(new FormData(form));
 var label=btn.textContent; btn.disabled=true; btn.textContent="Enviando..."; if(err) err.style.display="none";
 var ok=false;
 try{ var r=await fetch("/api/contacto",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}); ok=r.ok; }catch(x){}
 if(ok){ form.style.display="none"; document.getElementById("ok").style.display="block"; }
 else { btn.disabled=false; btn.textContent=label; if(err) err.style.display="block"; }
 });
})();
`;

function shell(o: { title: string; desc: string; nav: string; body: string; extraJs?: string; path: string; image?: string }) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${o.title}</title>
<meta name="description" content="${o.desc}">
<meta property="og:title" content="${o.title}">
<meta property="og:description" content="${o.desc}">
<meta property="og:url" content="https://oatech.com.co${o.path}">
<meta property="og:type" content="website">${o.image ? `
<meta property="og:image" content="${o.image}">
<meta name="twitter:card" content="summary_large_image">` : ""}
<link rel="canonical" href="https://oatech.com.co${o.path}">
<link rel="icon" type="image/png" href="${BRAND}/favicon.png">
<link rel="apple-touch-icon" href="${BRAND}/apple-touch-icon.png">
<meta name="theme-color" content="#07090c">
${FONTS}
<style>${CSS}</style>
</head>
<body>
<aside class="rail" aria-hidden="true">
  <span class="dot"></span>
  <span class="v word">OA TECH</span>
  <span class="v mono est">Bogotá · Colombia</span>
</aside>
<header class="top">
  <a class="logo" href="/" aria-label="OA Tech, inicio"><img src="${BRAND}/logo-oscuro.webp" alt="OA Tech" width="150" height="40"></a>
  <button class="burger mono" id="burger" type="button" aria-expanded="false" aria-controls="nav">Menú</button>
  <nav class="mono" id="nav">${o.nav}</nav>
</header>
<main>
${o.body}
</main>
<div class="status mono" aria-hidden="false">
  <span class="cur" id="cur"></span>
  <div class="segs" id="segs" aria-label="Capítulos"></div>
  <span class="scroll">Desliza ↓</span>
</div>
<div class="cur-ring" id="cring" aria-hidden="true"></div><div class="cur-dot" id="cdot" aria-hidden="true"></div>
<a class="wa" href="${WA}" target="_blank" rel="noopener" aria-label="Escríbeme por WhatsApp">${WA_ICON}</a>
<script>${SHARED_JS}${o.extraJs || ""}</script>
</body>
</html>`;
}

function contactBlock(opts: string, heading: string, intro: string, num: string) {
  return `
<section class="ch" id="contacto" data-ch="${num}" data-name="Contacto">
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">${num}</div>
      <div>
        <div class="ch-label mono rv">Contacto</div>
        <h2 class="disp rv d1">${heading}</h2>
        <p class="intro rv d2">${intro}</p>
      </div>
    </div>
    <div class="contact">
      <div class="rv">
        <a class="chan" href="${WA}" target="_blank" rel="noopener"><span class="mono">WhatsApp</span><b>Escríbeme por WhatsApp →</b></a>
        <a class="chan" href="mailto:contacto@oatech.com.co"><span class="mono">Correo</span><b>contacto@oatech.com.co</b></a>
        <a class="chan" href="https://www.linkedin.com/in/osvaldo-aguilar-pharma" target="_blank" rel="noopener"><span class="mono">LinkedIn</span><b>Osvaldo Aguilar →</b></a>
      </div>
      <div class="rv d1">
        <form class="cf" id="contacto-form">
          <div class="two">
            <label><span>Nombre</span><input name="nombre" required maxlength="120" autocomplete="name"></label>
            <label><span>Empresa u organización</span><input name="empresa" maxlength="160" autocomplete="organization"></label>
          </div>
          <label><span>Correo</span><input type="email" name="email" required maxlength="200" autocomplete="email"></label>
          <label><span>¿Sobre qué quieres hablar?</span>
            <select name="servicio" required><option value="">Elige una opción</option>${opts}</select></label>
          <label><span>Mensaje</span><textarea name="mensaje" maxlength="3000"></textarea></label>
          <button class="btn" type="submit">Enviar mensaje →</button>
          <p class="note" style="margin-top:0">Tus datos se tratan conforme a la Ley 1581 de 2012. Te respondo en menos de 24 horas hábiles.</p>
        </form>
        <div class="ok" id="ok">¡Gracias! Recibí tu mensaje y te responderé muy pronto.</div>
 <div class="err" id="cf-err" role="alert">No pudimos enviar tu mensaje. Intenta de nuevo en un momento o escríbeme por <a href="${WA}" target="_blank" rel="noopener">WhatsApp</a> o a contacto@oatech.com.co.</div>
      </div>
    </div>
  </div>
</section>`;
}

/* ───────────────────────── Página de inicio ───────────────────────── */
const HOME_NAV = `
<a href="#ia" data-sec="ia">IA sin humo</a>
<a href="#servicios" data-sec="servicios">Qué hacemos</a>
<a href="#cascada" data-sec="cascada">Cascada</a>
<a href="#proceso" data-sec="proceso">Cómo trabajamos</a>
<a href="/farma">Salud y farma</a>
<a href="#sobre-mi" data-sec="sobre-mi">Sobre mí</a>
<a href="#contacto" class="cta">Cuéntanos tu idea</a>`;

const HOME_BODY = `
<section class="hero" id="inicio" data-ch="00" data-name="OA Tech">
  <div class="hphoto" aria-hidden="true"><img src="${U("photo-1559842135-8d5e4214ae77", 1800)}" alt="" fetchpriority="high"></div>
  <div class="gridbg" aria-hidden="true"></div>
  <div class="glow" aria-hidden="true"></div>
  <div class="term rv d2" aria-hidden="true">
    <div class="bar"><i></i><i></i><i></i><span class="mono">oatech ~ proyecto</span></div>
    <div class="ln mono"><b>01</b> descubrimiento <em>listo</em></div>
    <div class="ln mono"><b>02</b> prototipo <em>listo</em></div>
    <div class="ln mono"><b>03</b> app móvil + web <em>listo</em></div>
    <div class="ln mono"><b>04</b> datos e IA <em>listo</em></div>
    <div class="ln mono"><b>05</b> en producción <span class="cursor"></span></div>
  </div>
  <div class="inner">
    <div class="kick mono rv"><b>OA Tech</b><span>Estudio de productos digitales e IA · Hecho en Colombia</span></div>
    <h1 class="disp rv d1">Software<span class="l2">con experiencia.</span></h1>
    <div class="row">
      <p class="lead rv d2">Somos un estudio de productos digitales que convierte 30 años de experiencia en tecnología, datos e industria en aplicaciones que funcionan: apps móviles, plataformas web, tableros de datos y soluciones con inteligencia artificial, a la medida de tu negocio.</p>
      <div class="ctas rv d3">
        <a class="btn" href="#servicios">Ver qué hacemos ↓</a>
        <a class="btn ghost" href="#contacto">Cuéntanos tu idea</a>
      </div>
    </div>
  </div>
</section>

<div class="strip" aria-hidden="true"><div class="t">
  <span>IA sin humo<i>✦</i></span><span>Apps móviles<i>✦</i></span><span>Plataformas web<i>✦</i></span><span>Cascada · Revenue Management<i>✦</i></span><span>Datos y tableros<i>✦</i></span><span>Inteligencia artificial<i>✦</i></span><span>Automatización<i>✦</i></span><span>Hecho en Colombia<i>✦</i></span>
  <span>IA sin humo<i>✦</i></span><span>Apps móviles<i>✦</i></span><span>Plataformas web<i>✦</i></span><span>Cascada · Revenue Management<i>✦</i></span><span>Datos y tableros<i>✦</i></span><span>Inteligencia artificial<i>✦</i></span><span>Automatización<i>✦</i></span><span>Hecho en Colombia<i>✦</i></span>
</div></div>

<section class="ch hasbg" id="ia" data-ch="01" data-name="IA sin humo">
  <div class="chbg" aria-hidden="true"><img src="${U("photo-1763568258367-1c52beb60be7")}" alt="" loading="lazy"></div>
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">01</div>
      <div>
        <div class="ch-label mono rv">IA sin humo · Diagnóstico</div>
        <h2 class="disp rv d1">Antes de comprar IA,<br><span class="ac">decide con números.</span></h2>
        <p class="intro rv d2">Hoy todo el mundo quiere hacer IA. Nosotros te decimos dónde sí sirve, dónde no y cuánto cuesta de verdad. Muchas veces la respuesta no es un agente: es una automatización sencilla, la herramienta que ya pagas o, primero, ordenar tus datos.</p>
      </div>
    </div>
    <div class="verd rv">
      <div><i style="background:#f08a5d"></i><span class="mono">Veredicto 1</span><b>No hacer nada (todavía)</b><p>Poco volumen o datos en desorden: primero lo primero.</p></div>
      <div><i style="background:#f2c35d"></i><span class="mono">Veredicto 2</span><b>Automatización clásica</b><p>Reglas fijas: más barata y más confiable que un agente.</p></div>
      <div><i style="background:#3cc6ea"></i><span class="mono">Veredicto 3</span><b>La herramienta que ya pagas</b><p>Tu ERP, CRM o suite de oficina ya trae IA. Actívala y mídela.</p></div>
      <div><i style="background:#3ce6a0"></i><span class="mono">Veredicto 4</span><b>Agente de IA</b><p>Entrada variable, objetivo claro y una persona que revisa las excepciones.</p></div>
    </div>
    <div class="iacost">
      <div class="rv">
        <p class="mani" style="font-size:clamp(30px,3.6vw,52px)">Los tokens casi<br>nunca son el problema.</p>
        <p class="intro" style="margin-top:20px">Operar un agente que revisa 1.000 facturas al mes cuesta cerca de US$70. Lo que decide si se paga es lo demás: la implementación, el mantenimiento, el porcentaje que de verdad se automatiza, el volumen y el costo de equivocarse.</p>
        <p class="note">Ejemplo ilustrativo con supuestos. En un diagnóstico lo medimos con casos reales.</p>
      </div>
      <div class="calc2 rv d1" id="calculadora">
        <div class="mono cap">Calculadora · ¿En cuántos meses se paga?</div>
        <div class="in">
          <label><span>Costo mensual del cargo (COP)</span><input id="c1" type="number" min="0" step="50000" value="2850000" inputmode="numeric"></label>
          <label><span>% del trabajo automatizable</span><input id="c2" type="number" min="0" max="100" step="5" value="70" inputmode="numeric"></label>
          <label><span>Costo mensual de operar (COP)</span><input id="c3" type="number" min="0" step="50000" value="650000" inputmode="numeric"></label>
          <label><span>Inversión de implementación (COP)</span><input id="c4" type="number" min="0" step="500000" value="10000000" inputmode="numeric"></label>
        </div>
        <div class="out" aria-live="polite">
          <div><span class="mono">Ahorro neto al mes</span><b id="o2">–</b></div>
          <div><span class="mono">Se recupera en</span><b id="o3">–</b></div>
          <div class="v"><span class="mono">Lectura rápida</span><b id="o4">–</b></div>
        </div>
        <p class="note" style="margin-top:14px">Cálculo simple, sin impuestos ni costo del dinero: sirve para saber si vale la pena estudiar el caso.</p>
      </div>
    </div>
    <div class="ch-foot rv">
      <a class="btn" href="https://decide.oatech.com.co" target="_blank" rel="noopener">Ver el diagnóstico completo ↗</a>
      <a class="btn ghost" href="#contacto">Revisar mi caso en 30 minutos</a>
    </div>
  </div>
</section>

<section class="ch hasbg" id="servicios" data-ch="02" data-name="Qué hacemos">
  <div class="chbg" aria-hidden="true"><img src="${U("photo-1760670399462-f5e479452c27")}" alt="" loading="lazy"></div>
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">02</div>
      <div>
        <div class="ch-label mono rv">Qué hacemos</div>
        <h2 class="disp rv d1">De la idea<br>a la app en uso.</h2>
        <p class="intro rv d2">Diseñamos, construimos y mantenemos software para empresas, fundaciones, instituciones de salud y emprendedores. Una sola mano desde la idea hasta que la gente lo usa todos los días.</p>
      </div>
    </div>
    <div class="grid3">
      <div class="card rv"><div class="k mono"><span>01</span><span>Móvil</span></div><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg><h3>Apps móviles</h3><p>Apps para Android y iPhone, sencillas de usar, con voz, notificaciones y modo sin conexión cuando hace falta.</p></div>
      <div class="card rv d1"><div class="k mono"><span>02</span><span>Web</span></div><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2.5" y="4" width="19" height="15" rx="2"/><path d="M2.5 8.5h19M6 6.3h.01M8.5 6.3h.01"/></svg><h3>Plataformas web</h3><p>Portales de clientes, paneles de administración y sistemas internos que reemplazan el Excel y el correo.</p></div>
      <div class="card rv d2"><div class="k mono"><span>03</span><span>Datos</span></div><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3.5 20.5h17M6.5 17v-5M11 17V7M15.5 17v-8M20 17V4"/></svg><h3>Datos y tableros</h3><p>Tus fuentes en un solo modelo, con indicadores oficiales y tableros que todos entienden y en los que confían.</p></div>
      <div class="card rv"><div class="k mono"><span>04</span><span>IA</span></div><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9.5 9.5h5v5h-5zM9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/></svg><h3>Inteligencia artificial</h3><p>Asistentes que responden con tu información, modelos que anticipan y procesos que se hacen solos, con criterio.</p></div>
      <div class="card rv d1"><div class="k mono"><span>05</span><span>Integración</span></div><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 7h11l-3-3M20 17H9l3 3"/><circle cx="18.5" cy="7" r="1.5"/><circle cx="5.5" cy="17" r="1.5"/></svg><h3>Automatización</h3><p>Conectamos CRM, ERP, WhatsApp, correo y bases de datos para eliminar el trabajo manual repetitivo.</p></div>
      <div class="card rv d2"><div class="k mono"><span>06</span><span>Validar</span></div><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 19c0-3 1-5 4-6l2 2c-1 3-3 4-6 4zM9 13l6-6c2-2 4.5-2.5 6-2.5 0 1.5-.5 4-2.5 6l-6 6M15.5 8.5h.01"/></svg><h3>MVP y prototipos</h3><p>Una primera versión real en semanas, para probar tu idea con usuarios antes de invertir en grande.</p></div>
    </div>
  </div>
</section>

<section class="ch" id="cascada" data-ch="03" data-name="Cascada">
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">03</div>
      <div>
        <div class="ch-label mono rv">Producto · Cascada by OA Tech</div>
        <h2 class="disp rv d1">Del precio de lista<br><span class="ac">al margen real.</span></h2>
        <p class="intro rv d2">Cascada es nuestra plataforma de CPQ, Deal Desk y Revenue Management con IA. Valida cada oferta antes de que llegue a un comité, muestra cuánto del precio de lista llega de verdad a margen y la aprueba por línea de negocio en paralelo, conectada a SAP u Oracle.</p>
      </div>
    </div>
    <a class="shot rv" href="/cascada" style="display:block"><img src="${C("cascada-tablero")}" alt="Tablero ejecutivo de Cascada con la cascada de precio y el margen por cliente" loading="lazy"><span class="corner mono">Cascada · demo con datos simulados</span></a>
    <div class="ch-foot rv">
      <a class="btn" href="/cascada">Conocer Cascada →</a>
      <a class="btn ghost" href="/cascada/demo" target="_blank" rel="noopener">Probar la demo ↗</a>
    </div>
  </div>
</section>

<section class="ch hasbg" id="proceso" data-ch="04" data-name="Cómo trabajamos">
  <div class="chbg top" aria-hidden="true"><img src="${U("photo-1677506048377-1099738d294d")}" alt="" loading="lazy"></div>
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">04</div>
      <div><div class="ch-label mono rv">Cómo trabajamos</div></div>
    </div>
    <p class="mani rv">Primero el problema.<br><span class="o">Después la herramienta.</span></p>
    <div class="steps4 rv" style="margin-top:70px">
      <div><span class="disp">01</span><b>Descubrimiento</b><p>Entendemos el problema, a quién le sirve y cómo se mide el éxito.</p><span class="mono t">1 a 2 semanas</span></div>
      <div><span class="disp">02</span><b>Prototipo</b><p>Pantallas navegables para validar con usuarios reales antes de programar.</p><span class="mono t">2 a 3 semanas</span></div>
      <div><span class="disp">03</span><b>Desarrollo</b><p>Entregas cada semana, con avances visibles y precio cerrado por etapa.</p><span class="mono t">6 a 12 semanas</span></div>
      <div><span class="disp">04</span><b>Acompañamiento</b><p>Puesta en marcha, soporte y mejoras para que la solución se use de verdad.</p><span class="mono t">Continuo</span></div>
    </div>
  </div>
</section>

<section class="ch hasbg" id="experiencia" data-ch="05" data-name="Experiencia">
  <div class="chbg" aria-hidden="true"><img src="${U("photo-1526628953301-3e589a6a8b74")}" alt="" loading="lazy"></div>
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">05</div>
      <div>
        <div class="ch-label mono rv">Por qué OA Tech</div>
        <h2 class="disp rv d1">Treinta años<br>resolviendo problemas reales.</h2>
        <p class="intro rv d2">No empezamos de cero. Llevamos tres décadas construyendo y operando tecnología en una multinacional: plataformas regionales, analítica, cadena de suministro y finanzas. Esa experiencia es la que ponemos en cada aplicación.</p>
      </div>
    </div>
    <div class="stat-row" style="margin-top:0">
      <div class="stat rv"><div class="big ac">30</div><p>años en tecnología y transformación digital.</p></div>
      <div class="stat rv d1"><div class="big">LATAM</div><p>proyectos para varios países de la región, con usuarios en campo, oficina y gerencia.</p></div>
      <div class="stat rv d2"><div class="big">360°</div><p>comercial, médica, finanzas, operaciones y cumplimiento: sabemos cómo funciona una empresa por dentro.</p></div>
    </div>
    <div class="grid3" style="margin-top:56px">
      <div class="card rv"><div class="k mono"><span>01</span></div><h3>Con quien lo usa</h3><p>Diseñamos con las personas que van a usar el software, no solo con quien lo compra.</p></div>
      <div class="card rv d1"><div class="k mono"><span>02</span></div><h3>Con datos claros</h3><p>Definiciones, indicadores y cifras que se pueden explicar y auditar.</p></div>
      <div class="card rv d2"><div class="k mono"><span>03</span></div><h3>Con seguridad</h3><p>Información protegida y tratada conforme a la Ley 1581 de 2012, también cuando hay IA de por medio.</p></div>
    </div>
  </div>
</section>

<section class="ch hasbg" id="farma" data-ch="06" data-name="Salud y farma">
  <div class="chbg" aria-hidden="true"><img src="${F("farma")}" alt="" loading="lazy"></div>
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">06</div>
      <div>
        <div class="ch-label mono rv">Especialidad · Salud y farma</div>
        <h2 class="disp rv d1">Donde más<br>experiencia tenemos.</h2>
        <p class="intro rv d2">Conocemos la industria farmacéutica desde adentro. Para laboratorios, distribuidores y programas de pacientes tenemos un capítulo propio: datos comerciales, adherencia, Veeva y transparencia.</p>
      </div>
    </div>
    <div class="grid4">
      <a class="card rv" href="/farma#una-sola-verdad"><div class="k mono"><span>A</span><span>Datos</span></div><h3>Una sola verdad</h3><p>CRM, SAP y bases externas en un solo modelo con KPIs oficiales, listo para tableros e IA.</p><span class="arrow">↗</span></a>
      <a class="card rv d1" href="/farma#rotacion-adherencia"><div class="k mono"><span>B</span><span>IA predictiva</span></div><h3>Rotación y adherencia</h3><p>Una cifra oficial y modelos que anticipan abandonos y cuánto fabricar.</p><span class="arrow">↗</span></a>
      <a class="card rv d2" href="/farma#servicios"><div class="k mono"><span>C</span><span>Equipos</span></div><h3>Reportes e IA</h3><p>Automatización de reportes y talleres de IA con criterio para equipos farma.</p><span class="arrow">↗</span></a>
      <a class="card rv d3" href="/farma#salud"><div class="k mono"><span>D</span><span>Operación</span></div><h3>Veeva y transparencia</h3><p>Administración de Veeva CRM y reporte de transferencias de valor (Res. 2881).</p><span class="arrow">↗</span></a>
    </div>
    <div class="ch-foot rv">
      <a class="btn" href="/farma">Entrar al capítulo Salud y farma →</a>
      <a class="btn ghost" href="${DEMO}" target="_blank" rel="noopener">Ver la demo interactiva</a>
    </div>
  </div>
</section>

<section class="ch" id="sobre-mi" data-ch="07" data-name="Sobre mí">
  <div class="wrap">
    <div class="about">
      <div>
        <div class="ch-label mono rv">Sobre mí</div>
        <h2 class="disp name rv d1">Osvaldo<br>Aguilar</h2>
        <div class="role mono rv d2">Ingeniero de sistemas · Fundador de OA Tech</div>
        <div class="portrait rv d3"><img src="${F("osvaldo")}" alt="Osvaldo Aguilar, fundador de OA Tech" loading="lazy"></div>
      </div>
      <div>
        <p class="rv">Pasé 30 años liderando tecnología y transformación digital en una multinacional farmacéutica francesa: plataformas de visita médica, analítica de pacientes, cadena de suministro y presupuestos en Latinoamérica.</p>
        <p class="rv d1">Hoy dirijo OA Tech, un estudio de productos digitales e IA que pone esa experiencia al servicio de empresas y organizaciones que necesitan aplicaciones bien hechas: que se usen, que se puedan mantener y que resuelvan un problema real.</p>
        <ul class="creds rv d2">
          <li><span class="mono">01</span>30 años en tecnología y transformación digital</li>
          <li><span class="mono">02</span>Apps móviles, plataformas web y soluciones con IA</li>
          <li><span class="mono">03</span>Python, R e inteligencia artificial aplicada</li>
          <li><span class="mono">04</span>Administrador certificado de Veeva</li>
          <li><span class="mono">05</span>Cursos certificados en IA: Cloudera y O'Reilly</li>
          <li><span class="mono">06</span>Español nativo · Inglés avanzado</li>
        </ul>
      </div>
    </div>
  </div>
</section>
${contactBlock(
  `<option>Diagnóstico de IA (¿me conviene?)</option><option>Una app móvil</option><option>Una plataforma web</option><option>Datos y tableros</option><option>Inteligencia artificial o automatización</option><option>Un MVP o prototipo</option><option>Cascada: CPQ y Revenue Management</option><option>Datos e IA para salud y farma</option><option>Veeva y CRM</option><option>Reporte de transparencia</option><option>Otro</option>`,
  "Cuéntanos<br>tu idea.",
  "30 minutos para entender lo que necesitas y decirte con honestidad cómo lo haríamos, cuánto tomaría y si somos el equipo indicado. Te respondo personalmente.",
  "08"
)}
<div class="bigword" aria-hidden="true">OA Tech</div>
<footer>
  <div class="wrap">
    <div>© 2026 OA Tech · Estudio de productos digitales e IA · Hecho en Colombia · Algunas fotos: Unsplash</div>
    <div><a href="#ia">IA sin humo</a> · <a href="#servicios">Qué hacemos</a> · <a href="/cascada">Cascada</a> · <a href="/farma">Salud y farma</a> · <a href="https://decide.oatech.com.co">Diagnóstico de IA</a></div>
  </div>
</footer>`;

/* Redirige enlaces viejos (oatech.com.co/#casos, etc.) a la subpágina farma */
const HOME_JS = `
(function(){
  var old=["una-sola-verdad","rotacion-adherencia","casos","salud","transparencia","diagnostico","donvital"];
  var h=(location.hash||"").slice(1);
  if(old.indexOf(h)>-1) location.replace("/farma#"+h);
})();
(function(){
  var ids=["c1","c2","c3","c4"];
  if(!document.getElementById("c1")) return;
  function v(id){var x=parseFloat(document.getElementById(id).value);return isFinite(x)&&x>0?x:0}
  function cop(n){return (n<0?"-$":"$")+Math.round(Math.abs(n)).toLocaleString("es-CO")}
  function calc(){
    var neto=v("c1")*Math.min(v("c2"),100)/100-v("c3"), inv=v("c4"), t3, t4;
    document.getElementById("o2").textContent=cop(neto);
    if(neto<=0){t3="No se recupera";t4="El costo mensual supera el ahorro: así no es viable."}
    else{var m=inv/neto;t3=(m<1?"menos de 1":m.toLocaleString("es-CO",{maximumFractionDigits:1}))+" meses";
      t4=m<=12?"Se paga en menos de un año: vale la pena estudiarlo.":(m<=24?"Se paga, pero despacio: revisa volumen e implementación.":"Tarda más de dos años: probablemente no conviene así.")}
    document.getElementById("o3").textContent=t3;document.getElementById("o4").textContent=t4;
  }
  ids.forEach(function(id){document.getElementById(id).addEventListener("input",calc)});calc();
})();`;

const HOME = shell({
  title: "OA Tech · Estudio de productos digitales e IA",
  desc: "OA Tech es un estudio de productos digitales e IA con 30 años de experiencia en tecnología, datos e industria: apps móviles, plataformas web, tableros de datos, inteligencia artificial y automatización a la medida.",
  nav: HOME_NAV,
  body: HOME_BODY,
  extraJs: HOME_JS,
  path: "/",
});

/* ───────────────────────── Subpágina Salud y farma ───────────────────────── */
const FARMA_NAV = `
<a href="/">← Inicio</a>
<a href="#una-sola-verdad" data-sec="una-sola-verdad">Una sola verdad</a>
<a href="#rotacion-adherencia" data-sec="rotacion-adherencia">Rotación y adherencia</a>
<a href="#servicios" data-sec="servicios">Servicios</a>
<a href="#casos" data-sec="casos">Casos</a>
<a href="#contacto" class="cta">Diagnóstico gratis</a>`;

const FCSS = `<style>
.fhero{position:relative;min-height:100vh;min-height:100svh;display:flex;align-items:flex-end;overflow:hidden;border-bottom:1px solid var(--line)}
.fhero::before{content:"";position:absolute;inset:0;background:radial-gradient(900px 500px at 80% 20%,rgba(60,198,234,.16),transparent 70%),radial-gradient(700px 400px at 0% 100%,rgba(12,80,136,.35),transparent 70%)}
.fhero .fphoto{position:absolute;inset:0}
.fhero .fphoto img{width:100%;height:100%;object-fit:cover;object-position:right center;filter:brightness(.8)}
.fhero .fphoto::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,9,12,.9) 0%,rgba(7,9,12,.4) 50%,transparent 75%),linear-gradient(180deg,rgba(7,9,12,.5),transparent 30%,transparent 60%,var(--bg))}
.fhero .gridbg{position:absolute;inset:0;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:80px 80px;mask-image:linear-gradient(180deg,#000 20%,transparent 85%);-webkit-mask-image:linear-gradient(180deg,#000 20%,transparent 85%);opacity:.6}
.fhero .inner{position:relative;width:100%;max-width:1400px;margin:0 auto;padding:140px 36px 120px}
.fhero h1{font-size:clamp(56px,10.5vw,170px)}
.fhero h1 .l2{display:block;color:transparent;-webkit-text-stroke:1.5px var(--ink)}
.fhero .row{display:flex;justify-content:space-between;align-items:flex-end;gap:40px;margin-top:34px;flex-wrap:wrap}
.fhero .lead{max-width:600px;color:#c9d1d9;font-size:19px}
.cmp{border-top:1px solid var(--line)}
.cmp .r{display:grid;grid-template-columns:200px 1fr 1fr 1.4fr;gap:20px;padding:20px 0;border-bottom:1px solid var(--line);align-items:baseline}
.cmp .r .mono{color:var(--dim)}
.cmp .bad{font-family:Archivo,sans-serif;font-stretch:68%;font-weight:800;font-size:40px;color:var(--dim);text-decoration:line-through;text-decoration-thickness:2px}
.cmp .good{font-family:Archivo,sans-serif;font-stretch:68%;font-weight:800;font-size:40px;color:var(--ac)}
.cmp .what{color:var(--muted);font-size:15px}
.figs{display:grid;grid-template-columns:1fr 1fr;gap:0;border-top:1px solid var(--line);border-left:1px solid var(--line)}
.fig{border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding:30px}
.fig h3{font-family:Archivo,sans-serif;font-stretch:68%;font-weight:800;text-transform:uppercase;font-size:30px;margin:6px 0 20px}
.bars{display:grid;gap:10px}
.bar{display:grid;grid-template-columns:110px 1fr 70px;gap:12px;align-items:center;font-size:14px;color:var(--muted)}
.bar i{display:block;height:6px;background:var(--line2);position:relative}
.bar i b{position:absolute;left:0;top:0;bottom:0;background:var(--muted)}
.bar.off{color:var(--ink);font-weight:600}
.bar.off i b{background:var(--ac);box-shadow:0 0 12px var(--ac)}
.bar span:last-child{text-align:right;font-family:"JetBrains Mono",monospace}
.fig .def{color:var(--dim);font-size:13.5px;margin-top:16px}
.steps{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line)}
.steps div{padding:26px 24px 10px 0}
.steps div+div{padding-left:24px;border-left:1px solid var(--line)}
.steps .disp{font-size:56px;color:var(--ac)}
.steps b{display:block;margin:10px 0 6px;font-size:18px}
.steps p{color:var(--muted);font-size:15px}
.legal{color:var(--dim);font-size:13px;margin-top:20px}
@media (max-width:1000px){.cmp .r{grid-template-columns:1fr 1fr}.cmp .what{grid-column:1/-1}.figs{grid-template-columns:1fr}.steps{grid-template-columns:1fr 1fr}.steps div:nth-child(3){padding-left:0;border-left:0}}
@media (max-width:760px){.fhero .inner{padding:120px 20px 110px}.steps{grid-template-columns:1fr}.steps div+div{padding-left:0;border-left:0;border-top:1px solid var(--line)}.bar{grid-template-columns:90px 1fr 56px}}
</style>`;

function bar(label: string, val: string, pct: number, official = false) {
  return `<div class="bar${official ? " off" : ""}"><span>${label}</span><i><b style="width:${pct}%"></b></i><span>${val}</span></div>`;
}

const FARMA_BODY = `${FCSS}
<section class="fhero" id="inicio" data-ch="00" data-name="Salud y farma">
  <div class="fphoto" aria-hidden="true"><img src="${F("farma")}" alt="" fetchpriority="high"></div>
  <div class="gridbg" aria-hidden="true"></div>
  <div class="inner">
    <div class="kick mono rv" style="display:flex;gap:14px;color:var(--muted);margin-bottom:22px"><b class="ac" style="font-weight:500">Capítulo · Salud y farma</b><span>Datos e IA para laboratorios, distribuidores y programas de pacientes</span></div>
    <h1 class="disp rv d1">Cifras en las que<span class="l2">todos confían.</span></h1>
    <div class="row">
      <p class="lead rv d2">30 años liderando proyectos digitales en una multinacional farmacéutica. Hoy ayudo a laboratorios, distribuidores y programas de pacientes de Latinoamérica a tener una sola verdad en sus datos y a decidir con modelos predictivos.</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap" class="rv d3">
        <a class="btn" href="#contacto">Diagnóstico gratis de 30 min</a>
        <a class="btn ghost" href="${DEMO}" target="_blank" rel="noopener">Ver la demo interactiva</a>
      </div>
    </div>
  </div>
</section>

<section class="ch" id="una-sola-verdad" data-ch="01" data-name="Una sola verdad">
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">01</div>
      <div>
        <div class="ch-label mono rv">Servicio estrella</div>
        <h2 class="disp rv d1">Del caos de datos<br>a una sola verdad.</h2>
        <p class="intro rv d2">En muchos laboratorios, ventas, finanzas y marketing llegan al comité con números distintos, porque el CRM, SAP, Concur y las bases externas no se hablan. Unifico tus datos comerciales en un solo modelo con definiciones oficiales, listo para tableros, reporte de transparencia y agentes de IA.</p>
      </div>
    </div>
    <div class="grid3">
      <div class="card rv"><div class="k mono"><span>Síntoma 01</span></div><h3>Tres áreas, tres cifras</h3><p>Cada equipo calcula ventas, cobertura o inversión con su propia regla.</p></div>
      <div class="card rv d1"><div class="k mono"><span>Síntoma 02</span></div><h3>Médicos duplicados</h3><p>El mismo profesional aparece con distintos IDs y los gastos no cuadran con las visitas.</p></div>
      <div class="card rv d2"><div class="k mono"><span>Síntoma 03</span></div><h3>Reportes a mano</h3><p>Semanas cruzando Excel para el comité o para el reporte de transparencia.</p></div>
    </div>
    <div class="grid3" style="border-top:0">
      <div class="card rv"><div class="k mono"><span>Paso 1</span><span>2 a 3 semanas</span></div><h3>Diagnóstico de datos</h3><p>Inventario de fuentes, mapa de definiciones en conflicto y hoja de ruta priorizada.</p></div>
      <div class="card rv d1"><div class="k mono"><span>Paso 2</span><span>6 a 8 semanas</span></div><h3>Piloto comercial</h3><p>CRM + SAP + base externa en capas bronce, plata y oro: registro único de médicos, KPIs oficiales y tablero.</p></div>
      <div class="card rv d2"><div class="k mono"><span>Paso 3</span><span>Continuo</span></div><h3>Gobierno y escala</h3><p>Dueños de datos, reglas de calidad, transparencia automatizada, asistente de IA e IA predictiva.</p></div>
    </div>
    <div style="margin-top:90px">
      <p class="mani rv" style="font-size:clamp(34px,4.6vw,68px)">La metadata es el nuevo dato.<br><span class="o">Sin definiciones, la IA responde rápido, segura… y mal.</span></p>
      <p class="intro rv d1" style="margin:24px 0 40px">La misma pregunta a una IA, sin y con metadata (ejemplo con datos simulados):</p>
      <div class="cmp rv d2">
        <div class="r"><span class="mono">Visita médica</span><span class="bad">566</span><span class="good">256</span><span class="what">médicos visitados en el trimestre</span></div>
        <div class="r"><span class="mono">Finanzas</span><span class="bad">$6.515 M</span><span class="good">$5.915 M</span><span class="what">ventas del trimestre</span></div>
        <div class="r"><span class="mono">Marketing</span><span class="bad">$5.634 M</span><span class="good">$5.183 M</span><span class="what">ventas de productos promocionados</span></div>
        <div class="r"><span class="mono">Cumplimiento</span><span class="bad">$300,7 M</span><span class="good">$277,8 M</span><span class="what">inversión en profesionales de la salud</span></div>
      </div>
      <div class="ch-foot rv"><a class="btn" href="${DEMO}" target="_blank" rel="noopener">Ver la demo interactiva ↗</a><a class="btn ghost" href="#contacto">Agendar diagnóstico</a></div>
      <p class="note">La demo usa un laboratorio de ejemplo con datos 100 % simulados.</p>
    </div>
  </div>
</section>

<section class="ch" id="rotacion-adherencia" data-ch="02" data-name="Rotación y adherencia">
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">02</div>
      <div>
        <div class="ch-label mono rv">Laboratorios y programas de pacientes</div>
        <h2 class="disp rv d1">Las dos cifras que deciden<br>cuánto fabricar.</h2>
        <p class="intro rv d2">Rotación y adherencia son los indicadores más estratégicos de un laboratorio y, a la vez, los que más versiones tienen. Los unifico en una sola cifra oficial y, sobre ella, aplico machine learning para anticipar qué pacientes van a abandonar el tratamiento y cuántas cajas vas a necesitar.</p>
      </div>
    </div>
    <div class="figs">
      <div class="fig rv">
        <span class="mono" style="color:var(--dim)">Rotación · días de inventario en el canal</span>
        <h3>Tres áreas, tres rotaciones</h3>
        <div class="bars">
          ${bar("Ventas", "24 d", 46)}${bar("Supply chain", "33 d", 63)}${bar("Distribuidor", "52 d", 100)}${bar("✓ Oficial", "39 d", 75, true)}
        </div>
        <p class="def">Inventario disponible en el canal ÷ sell-out diario de 90 días, en unidades homologadas y con un solo código de producto.</p>
      </div>
      <div class="fig rv d1">
        <span class="mono" style="color:var(--dim)">Adherencia terapéutica</span>
        <h3>Cinco áreas, cinco adherencias</h3>
        <div class="bars">
          ${bar("Paciente", "94,6 %", 94.6)}${bar("Ventas", "90,5 %", 90.5)}${bar("Médico", "75,2 %", 75.2)}${bar("Marketing", "68,3 %", 68.3)}${bar("Supply", "50,4 %", 50.4)}${bar("✓ Oficial", "62 %", 62, true)}
        </div>
        <p class="def">Pacientes con al menos 80 % de los días cubiertos en sus primeros 180 días, incluidos los que abandonaron.</p>
      </div>
    </div>
    <div class="stat-row">
      <div class="stat rv"><div class="big ac">51 %</div><p>de los abandonos detectados revisando solo al 20 % de los pacientes con más riesgo.</p></div>
      <div class="stat rv d1"><div class="big ac">2,4 %</div><p>de error en el pronóstico de fabricación, frente a 14,1 % del método «año pasado + %».</p></div>
      <div class="stat rv d2"><div class="big">Sin paneles</div><p>Para laboratorios de cualquier tamaño: un QR en la caja y WhatsApp, sin comprar datos de terceros.</p></div>
    </div>
  </div>
</section>

<section class="ch" id="donvital" data-ch="03" data-name="DonVital">
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">03</div>
      <div>
        <div class="ch-label mono rv">App del paciente · DonVital</div>
        <h2 class="disp rv d1">La adherencia real:<br>la que se toma, no la que se compra.</h2>
        <p class="intro rv d2">El QR dice cuándo compra el paciente. DonVital, la app que el laboratorio o el programa entrega a sus pacientes y cuidadores, dice si se toma cada dosis: recordatorio a la hora, confirmación con un toque, inventario en casa, aviso de reposición y botón de emergencia para el cuidador.</p>
        <p class="note rv d3">Para: laboratorios, operadores de programas de pacientes, IPS y gestores farmacéuticos.</p>
      </div>
    </div>
    <div class="frame wide rv"><img src="${F("donvital")}" alt="Paciente mayor confirmando su dosis en DonVital mientras su hija prepara el desayuno" loading="lazy"><span class="corner mono">DonVital · app del paciente</span></div>
    <div class="stat-row" style="margin-top:0">
      <div class="stat rv"><div class="big">87 % <span class="ac">→ 76 %</span></div><p>días con tabletas en casa frente a días en que realmente se las tomó.</p></div>
      <div class="stat rv d1"><div class="big ac">30 días</div><p>antes avisa el abandono, frente a la alerta por compras.</p></div>
      <div class="stat rv d2"><div class="big">1 toque</div><p>para confirmar cada dosis; el cuidador recibe avisos y tiene un botón de emergencia.</p></div>
    </div>
    <div class="ch-foot rv"><a class="btn" href="${DEMO}" target="_blank" rel="noopener">Ver adherencia + IA en la demo ↗</a><a class="btn ghost" href="#contacto">Agendar diagnóstico</a></div>
    <p class="note">Cifras de la demo, incluida DonVital: laboratorio de ejemplo con datos 100 % simulados. Con tus datos, los modelos se entrenan y se validan con tu propia historia.</p>
  </div>
</section>

<section class="ch" id="servicios" data-ch="04" data-name="Servicios">
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">04</div>
      <div>
        <div class="ch-label mono rv">Servicios</div>
        <h2 class="disp rv d1">Cómo te ayudo.</h2>
        <p class="intro rv d2">Empiezo por entender cómo funciona tu laboratorio. Después elegimos la herramienta, no al revés.</p>
      </div>
    </div>
    <div class="grid3">
      <div class="card rv"><div class="k mono"><span>01</span><span>Datos</span></div><h3>Datos comerciales con una sola verdad</h3><p>CRM, SAP, sell-in, sell-out y bases externas en un solo modelo con definiciones oficiales.</p>
        <ul><li>Registro único de médicos e instituciones</li><li>KPIs oficiales con dueño, fórmula y fuente</li><li>Rotación, adherencia y pronóstico con IA</li><li>Tableros listos para el comité</li></ul>
        <p class="for">Para: gerencias comerciales, de producto, supply chain y finanzas.</p></div>
      <div class="card rv d1"><div class="k mono"><span>02</span><span>Automatización</span></div><h3>Automatización de reportes</h3><p>Elimino las consolidaciones manuales que le quitan días a tu equipo cada mes.</p>
        <ul><li>Reporte de transparencia automatizado</li><li>Informes de ventas y visitas que se generan solos</li><li>Asistentes de IA que responden con tus definiciones</li><li>Documentación para que tu equipo lo mantenga</li></ul>
        <p class="for">Para: cumplimiento, inteligencia de negocios y equipos comerciales.</p></div>
      <div class="card rv d2"><div class="k mono"><span>03</span><span>Equipos</span></div><h3>IA con criterio para equipos farma</h3><p>Talleres prácticos para usar la IA sin exponer información de pacientes ni de médicos.</p>
        <ul><li>Casos reales: marketing, ventas, médica, supply y finanzas</li><li>Qué información nunca compartir: datos de salud y Ley 1581</li><li>Protocolo de uso de IA para tu compañía</li><li>Biblioteca de instrucciones lista para usar</li></ul>
        <p class="for">Para: equipos de 5 a 50 personas.</p></div>
    </div>
  </div>
</section>

<section class="ch" id="casos" data-ch="05" data-name="Casos">
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">05</div>
      <div>
        <div class="ch-label mono rv">Casos</div>
        <h2 class="disp rv d1">Proyectos reales,<br>lecciones para hoy.</h2>
        <p class="intro rv d2">Algunos de los proyectos en los que trabajé durante mi trayectoria, y cómo los aplico hoy en tu laboratorio.</p>
      </div>
    </div>
    <div class="grid2">
      <div class="card rv"><div class="k mono"><span>Fuerza de ventas</span></div><h3>Visita médica en Latinoamérica</h3><p>Plataforma de visita médica y promoción para la región, con tableros, analítica de la mejor ruta de visitas e informes de gestión.</p><p class="for"><span class="ac">Hoy →</span> tableros de cobertura y frecuencia conectados a tu CRM, con un solo registro de médicos.</p></div>
      <div class="card rv d1"><div class="k mono"><span>Analítica de clientes</span></div><h3>Adherencia terapéutica</h3><p>Analítica sobre datos de mercado de pacientes y prescripciones para entender la tendencia de los pacientes en cada terapia.</p><p class="for"><span class="ac">Hoy →</span> adherencia con una sola cifra, riesgo de abandono con IA y la app DonVital.</p></div>
      <div class="card rv"><div class="k mono"><span>Cadena de suministro</span></div><h3>Planeación S&amp;OP</h3><p>Analítica profunda y predictiva para anticipar y evitar quiebres en la cadena de suministro.</p><p class="for"><span class="ac">Hoy →</span> rotación en el canal con una sola definición y pronóstico de fabricación con redes neuronales.</p></div>
      <div class="card rv d1"><div class="k mono"><span>Finanzas</span></div><h3>Presupuestador anual</h3><p>Consolidación de la información contable de SAP para construir el presupuesto anual, con variación precio-volumen por producto y familia.</p><p class="for"><span class="ac">Hoy →</span> presupuesto por producto, más rápido de preparar y fácil de explicar.</p></div>
    </div>
    <p class="note">Proyectos en los que trabajé en una multinacional farmacéutica. Se describen de forma general, sin información confidencial.</p>
  </div>
</section>

<section class="ch" id="salud" data-ch="06" data-name="Veeva y transparencia">
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">06</div>
      <div>
        <div class="ch-label mono rv">Especialidad salud y farma</div>
        <h2 class="disp rv d1">Conozco el sector<br>desde adentro.</h2>
        <p class="intro rv d2">Para laboratorios, distribuidores y empresas de dispositivos médicos: el ciclo comercial, la relación con los profesionales de la salud y las reglas que hay que cumplir.</p>
      </div>
    </div>
    <div class="grid2">
      <div class="card rv"><div class="k mono"><span>CRM</span></div><h3>Veeva y CRM</h3><p>Administración y soporte de tu CRM sin contratar a alguien de tiempo completo.</p>
        <ul><li>Administración y configuración de Veeva CRM</li><li>Soporte a usuarios y fuerza de ventas</li><li>Datos maestros de profesionales e instituciones de salud</li><li>Gestión de eventos médicos y congresos</li><li>Reportes y tableros con Python y R</li></ul></div>
      <div class="card rv d1" id="transparencia"><div class="k mono"><span>Res. 2881 de 2018</span></div><h3>Transparencia en Colombia</h3><p>Preparación de tu reporte de transferencias de valor según la Resolución 2881 de 2018 del Ministerio de Salud. Tú nos envías la información y te entregamos el reporte listo para firma y carga.</p>
        <ul><li><b>¿Quién reporta?</b> Fabricantes, importadores, distribuidores y establecimientos farmacéuticos, no solo las multinacionales.</li><li><b>¿Cada cuánto?</b> Dos veces al año; según el calendario habitual, del 1 de enero al 31 de marzo y del 1 de julio al 30 de septiembre.</li><li><b>¿Tus datos?</b> Con acuerdo de confidencialidad y conforme a la Ley 1581 de 2012.</li></ul></div>
    </div>
    <p class="legal">Información de referencia. No reemplaza la asesoría legal de tu empresa.</p>
    <div style="margin-top:90px">
      <div class="ch-label mono rv">Cómo trabajamos</div>
      <div class="steps rv d1">
        <div><span class="disp">01</span><b>Diagnóstico gratis</b><p>30 minutos para entender tu situación, tus sistemas y tus prioridades.</p></div>
        <div><span class="disp">02</span><b>Propuesta</b><p>Alcance, tiempos y precio cerrado. Sin sorpresas.</p></div>
        <div><span class="disp">03</span><b>Ejecución</b><p>Trabajo con tu equipo y avances visibles cada semana.</p></div>
        <div><span class="disp">04</span><b>Acompañamiento</b><p>Seguimiento para asegurar que la solución se use y funcione.</p></div>
      </div>
    </div>
  </div>
</section>
${contactBlock(
  `<option>Una sola verdad (datos comerciales farma)</option><option>Rotación y adherencia con IA predictiva</option><option>App del paciente (DonVital)</option><option>Capacitación en IA para equipos</option><option>Automatización de reportes</option><option>Veeva y CRM</option><option>Reporte de transparencia</option><option>Otro</option>`,
  "Agenda tu<br>diagnóstico gratuito.",
  "30 minutos para entender tu situación y decirte con honestidad si puedo ayudarte.",
  "07"
)}
<div class="bigword" aria-hidden="true">Salud · Farma</div>
<footer>
  <div class="wrap">
    <div>© 2026 OA Tech · <a href="/">Inicio</a> · <a href="https://decide.oatech.com.co">¿IA para tu empresa?</a></div>
    <div>Veeva es una marca registrada de Veeva Systems. OA Tech no está afiliada a Veeva Systems.</div>
  </div>
</footer>`;

const FARMA = shell({
  title: "OA Tech · Salud y farma: datos e IA para laboratorios",
  desc: "Datos e inteligencia artificial para laboratorios, distribuidores y programas de pacientes en Latinoamérica: una sola verdad en tus indicadores, rotación y adherencia con IA predictiva, DonVital, Veeva y reporte de transparencia.",
  nav: FARMA_NAV,
  body: FARMA_BODY,
  path: "/farma",
});


/* ───────────────────────── Producto: Cascada ───────────────────────── */
const CASCADA_NAV = `
<a href="/">← Inicio</a>
<a href="#cascada" data-sec="cascada">La cascada</a>
<a href="#modulos" data-sec="modulos">Qué hace</a>
<a href="#industrias" data-sec="industrias">Industrias</a>
<a href="#implementacion" data-sec="implementacion">Implementación</a>
<a href="/cascada/demo" target="_blank" rel="noopener">Demo ↗</a>
<a href="#contacto" class="cta">Agendar demostración</a>`;

const CCSS = `<style>
.chero{position:relative;min-height:92vh;min-height:92svh;display:flex;align-items:flex-end;overflow:hidden;border-bottom:1px solid var(--line)}
.chero::before{content:"";position:absolute;inset:0;background:radial-gradient(900px 520px at 78% 22%,rgba(60,198,234,.18),transparent 70%),radial-gradient(700px 420px at 0% 100%,rgba(31,95,214,.30),transparent 70%)}
.chero .gridbg{position:absolute;inset:0;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:80px 80px;-webkit-mask-image:radial-gradient(ellipse at 70% 40%,#000 10%,transparent 75%);mask-image:radial-gradient(ellipse at 70% 40%,#000 10%,transparent 75%)}
.chero .inner{position:relative;width:100%;max-width:1400px;margin:0 auto;padding:140px 36px 110px}
.chero .kick{display:flex;gap:14px;align-items:center;color:var(--muted);margin-bottom:22px}
.chero .kick img{width:30px;height:auto}
.chero h1{font-size:clamp(52px,min(9.5vw,18vh),160px)}
.chero h1 .l2{display:block;color:transparent;-webkit-text-stroke:1.5px var(--ink)}
.chero .row{display:flex;justify-content:space-between;align-items:flex-end;gap:40px;margin-top:34px;flex-wrap:wrap}
.chero .lead{max-width:620px;color:#c9d1d9;font-size:19px}
.shot{position:relative;border:1px solid var(--line2);background:var(--bg3);overflow:hidden;aspect-ratio:16/10;box-shadow:0 40px 90px -40px rgba(60,198,234,.35)}
.shot img{width:100%;height:100%;object-fit:cover;object-position:left top}
.shot .corner{position:absolute;left:0;bottom:0;background:rgba(7,9,12,.88);padding:9px 13px;color:var(--ink)}
.shots3{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:56px}
.wfall{display:grid;gap:9px;border:1px solid var(--line2);background:var(--bg2);padding:26px}
.wfall .r{display:grid;grid-template-columns:minmax(0,190px) minmax(0,1fr) 70px;gap:14px;align-items:center;font-size:15px;color:var(--muted)}
.wfall .t{position:relative;height:16px;background:rgba(255,255,255,.04)}
.wfall .t i{position:absolute;top:0;bottom:0;background:#f2c35d}
.wfall .r b{text-align:right;font-family:"JetBrains Mono",monospace;font-weight:500;font-size:14px;color:#f2c35d}
.wfall .r.tot{color:var(--ink);font-weight:600}.wfall .r.tot .t i{background:var(--ink)}.wfall .r.tot b{color:var(--ink)}
.wfall .r.net{color:var(--ac);font-weight:600}.wfall .r.net .t i{background:var(--ac);box-shadow:0 0 14px var(--ac)}.wfall .r.net b{color:var(--ac)}
.wfall .cap{color:var(--ac);margin-bottom:8px}
.split{display:grid;grid-template-columns:1fr 1.05fr;gap:56px;align-items:start}
.goals{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line);margin-top:56px}
.goals>div{padding:26px 22px 0 0}.goals>div+div{padding-left:22px;border-left:1px solid var(--line)}
.goals .big{font-family:Archivo,sans-serif;font-stretch:68%;font-weight:800;font-size:52px;line-height:1;color:var(--ac)}
.goals p{color:var(--muted);font-size:14px;margin-top:8px}
.band{border:1px solid var(--ac);background:rgba(60,198,234,.06);padding:34px;display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap}
.band h3{font-family:Archivo,sans-serif;font-stretch:68%;font-weight:800;text-transform:uppercase;font-size:clamp(30px,3.4vw,46px);line-height:1}
.band p{color:var(--muted);margin-top:8px;max-width:560px}
.chips{display:flex;gap:10px;flex-wrap:wrap;margin-top:30px}
@media (max-width:1000px){.split{grid-template-columns:1fr;gap:40px}.shots3{grid-template-columns:1fr}.goals{grid-template-columns:1fr 1fr}.goals>div:nth-child(3){padding-left:0;border-left:0}}
@media (max-width:760px){.chero .inner{padding:110px 20px 90px}.goals{grid-template-columns:1fr}.goals>div+div{padding-left:0;border-left:0;border-top:1px solid var(--line)}.goals>div{padding:20px 0}.wfall{padding:18px}.wfall .r{grid-template-columns:minmax(0,112px) minmax(0,1fr) 66px;gap:10px;font-size:13px}.wfall .r b{font-size:12.5px;white-space:nowrap}.chero .kick span{display:none}.band{padding:24px}}
</style>`;

const WF: [string, number, number, string][] = [
  ["Precio de lista", 0, 100, "tot"], ["Descuento en factura", 85.2, 14.8, ""], ["Bonificación en especie", 76.3, 8.9, ""],
  ["Descuento de entrada", 75.9, 0.4, ""], ["Rebates y campañas", 70.2, 5.7, ""], ["Costo financiero del plazo", 67.6, 2.6, ""], ["Logística especial", 66.1, 1.5, ""],
  ["Ingreso de bolsillo", 0, 66, "tot"], ["Costo de ventas (COGS)", 27.2, 38.9, ""], ["Margen neto real", 0, 27, "net"],
];
const wfRows = WF.map(([l, from, w, k]) => `<div class="r ${k}"><span>${l}</span><span class="t"><i style="left:${from}%;width:${w}%"></i></span><b>${k ? "" : "−"}${String(w).replace(".", ",")} %</b></div>`).join("");

const CASCADA_BODY = `${CCSS}
<section class="chero" id="inicio" data-ch="00" data-name="Cascada">
  <div class="gridbg" aria-hidden="true"></div>
  <div class="inner">
    <div class="kick mono rv"><img src="${C("cascada-logo")}" alt="" width="30" height="36"><b class="ac" style="font-weight:500">Cascada by OA Tech</b><span>CPQ · Deal Desk · Revenue Management con IA</span></div>
    <h1 class="disp rv d1">Del precio de lista<span class="l2">al margen real.</span></h1>
    <div class="row">
      <p class="lead rv d2">Cascada es la plataforma para empresas B2B que negocian con descuentos, bonificaciones y rebates. Valida cada oferta antes de que llegue a un comité, muestra la cascada completa del precio hasta el margen real y la aprueba por línea de negocio en paralelo, conectada a tu ERP.</p>
      <div class="ctas rv d3" style="display:flex;gap:12px;flex-wrap:wrap">
        <a class="btn" href="/cascada/demo" target="_blank" rel="noopener">Probar la demo ↗</a>
        <a class="btn ghost" href="#contacto">Agendar una demostración</a>
      </div>
    </div>
  </div>
</section>

<section class="ch" id="cascada" data-ch="01" data-name="La cascada">
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">01</div>
      <div>
        <div class="ch-label mono rv">El problema</div>
        <h2 class="disp rv d1">De cada $100 de lista,<br><span class="ac">¿cuánto llega a margen?</span></h2>
        <p class="intro rv d2">Descuento en factura, producto bonificado, rebates por volumen, días de plazo, fletes especiales. Cada eslabón es una decisión comercial razonable por sí sola, pero juntos se comen el margen. Y casi siempre se descubre al cierre del trimestre, cuando ya no hay nada que hacer.</p>
      </div>
    </div>
    <div class="split">
      <div class="wfall rv" role="img" aria-label="Ejemplo de cascada de precio: de 100 de lista quedan 66 de ingreso de bolsillo y 27 de margen neto">
        <div class="mono cap">Cascada de precio · ejemplo con datos simulados</div>
        ${wfRows}
      </div>
      <div class="rv d1">
        <p class="mani" style="font-size:clamp(30px,3.4vw,50px)">Cascada pone<br>cada eslabón<br><span class="o">a la vista.</span></p>
        <p class="intro" style="margin-top:22px">El vendedor ve el efecto de cada descuento mientras arma la oferta. El gerente aprueba solo lo de su línea. Finanzas ve el Gross-to-Net completo, con el costo del plazo y de la logística, antes de firmar y no después de facturar.</p>
      </div>
    </div>
    <div class="shot rv" style="margin-top:70px"><img src="${C("cascada-tablero")}" alt="Tablero ejecutivo de Cascada con la cascada de precio consolidada y el margen por cliente" loading="lazy"><span class="corner mono">Tablero ejecutivo · demo con datos simulados</span></div>
  </div>
</section>

<section class="ch" id="modulos" data-ch="02" data-name="Qué hace">
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">02</div>
      <div>
        <div class="ch-label mono rv">Qué hace</div>
        <h2 class="disp rv d1">Agilidad para vender,<br>disciplina para ganar.</h2>
        <p class="intro rv d2">Un solo lugar para cotizar, validar, aprobar y hacer seguimiento a los acuerdos comerciales, sin elegir entre cerrar rápido y cuidar el margen.</p>
      </div>
    </div>
    <div class="grid3">
      <div class="card rv"><div class="k mono"><span>01</span><span>Pre-filtro</span></div><h3>Reglas antes que comités</h3><p>Cantidades mínimas, múltiplos de empaque, descuentos máximos, productos incompatibles y cupo de crédito se validan mientras se escribe. Lo que viola una regla dura no llega a aprobación, y el sistema sugiere la corrección.</p></div>
      <div class="card rv d1"><div class="k mono"><span>02</span><span>Gross-to-Net</span></div><h3>La cascada completa</h3><p>Margen base y margen real: bonificaciones, rebates, costo financiero del plazo, logística y campañas, con fórmulas que Finanzas configura por canal y versiona.</p></div>
      <div class="card rv d2"><div class="k mono"><span>03</span><span>Copiloto IA</span></div><h3>Acuerdos que se pagan en el tiempo</h3><p>Con el histórico del cliente estima la probabilidad de cumplir el volumen y el VPN del margen del acuerdo. Si el riesgo es alto, propone contraofertas, como pasar parte de la bonificación a un rebate condicionado.</p></div>
      <div class="card rv"><div class="k mono"><span>04</span><span>Aprobaciones</span></div><h3>Cada división decide en paralelo</h3><p>Una oferta con productos de tres líneas de negocio se divide sola: cada gerente aprueba lo suyo, con tiempos de respuesta y escalamiento. Se puede emitir parcial o consolidada.</p></div>
      <div class="card rv d1"><div class="k mono"><span>05</span><span>Contratos</span></div><h3>Rebates y clawback</h3><p>Seguimiento del consumo de los acuerdos marco, conciliación de rebates contra la facturación real y cláusulas de recuperación si el volumen pactado no se cumple.</p></div>
      <div class="card rv d2"><div class="k mono"><span>06</span><span>Integración</span></div><h3>Convive con tu ERP y tu CRM</h3><p>Conectores para SAP y Oracle sin pedidos duplicados, y extensión para cotizar sin salir de Salesforce, Dynamics 365 o HubSpot. Portal de autoservicio para clientes B2B.</p></div>
    </div>
    <div class="shots3">
      <div class="shot rv"><img src="${C("cascada-workspace")}" alt="Workspace comercial de Cascada con la oferta y su resumen de margen" loading="lazy"><span class="corner mono">Workspace comercial</span></div>
      <div class="shot rv d1"><img src="${C("cascada-copiloto")}" alt="Copiloto IA de Cascada con el score de confianza y el margen mes a mes" loading="lazy"><span class="corner mono">Copiloto IA</span></div>
      <div class="shot rv d2"><img src="${C("cascada-aprob")}" alt="Aprobaciones por línea de negocio en paralelo en Cascada" loading="lazy"><span class="corner mono">Aprobación por línea de negocio</span></div>
    </div>
  </div>
</section>

<section class="ch" id="industrias" data-ch="03" data-name="Industrias">
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">03</div>
      <div>
        <div class="ch-label mono rv">Industrias</div>
        <h2 class="disp rv d1">Nació en farma.<br>Sirve donde se negocia.</h2>
        <p class="intro rv d2">Cascada nace de la complejidad comercial de la industria farmacéutica: canal institucional, muestras y bonificaciones, rebates por volumen y auditorías estrictas. Su lógica es configurable, así que se adapta a cualquier empresa B2B con descuentos y acuerdos por volumen.</p>
      </div>
    </div>
    <div class="grid3">
      <div class="card rv"><div class="k mono"><span>Origen</span></div><h3>Farma y ciencias de la vida</h3><p>Canal hospitalario, institucional y retail; bonificaciones en producto; rebates retrospectivos; trazabilidad para auditorías.</p></div>
      <div class="card rv d1"><div class="k mono"><span>FMCG</span></div><h3>Consumo masivo</h3><p>Trade spend, promociones cruzadas, acuerdos por canal mayorista y bonificaciones por exhibición.</p></div>
      <div class="card rv d2"><div class="k mono"><span>Industria</span></div><h3>Manufactura y empaque</h3><p>Contratos marco con escalas de precio por volumen y ajustes por costo de materia prima.</p></div>
      <div class="card rv"><div class="k mono"><span>Canal</span></div><h3>Distribución mayorista</h3><p>Miles de referencias con márgenes estrechos, fletes por zona y recargos por empaque.</p></div>
      <div class="card rv d1"><div class="k mono"><span>Salud</span></div><h3>Dispositivos médicos</h3><p>Consumibles, comodato de equipos y servicio posventa en un mismo acuerdo plurianual.</p></div>
      <div class="card rv d2"><div class="k mono"><span>B2B</span></div><h3>Tecnología y servicios</h3><p>Licencias recurrentes, horas profesionales y compromisos mínimos de consumo.</p></div>
    </div>
  </div>
</section>

<section class="ch" id="implementacion" data-ch="04" data-name="Implementación">
  <div class="wrap">
    <div class="ch-head">
      <div class="ch-num rv">04</div>
      <div>
        <div class="ch-label mono rv">Implementación</div>
        <h2 class="disp rv d1">En semanas,<br>no en años.</h2>
        <p class="intro rv d2">Arquitectura en la nube, modular y por etapas. Arrancamos con tu catálogo y tus reglas, y sumamos el Gross-to-Net, la integración con el ERP y la IA a medida que tu equipo la adopta.</p>
      </div>
    </div>
    <div class="steps4 rv">
      <div><span class="disp">01</span><b>Catálogo y margen base</b><p>Empresas, líneas de negocio, productos, listas de precio por canal y workspace comercial.</p><span class="mono t">Semanas 1 a 3</span></div>
      <div><span class="disp">02</span><b>Reglas y aprobaciones</b><p>Pre-filtro automático, aprobación en paralelo por línea de negocio y bitácora de auditoría.</p><span class="mono t">Semanas 4 a 6</span></div>
      <div><span class="disp">03</span><b>Gross-to-Net y ERP</b><p>Fórmulas de la cascada, campañas, propuesta en PDF y primer conector con el ERP.</p><span class="mono t">Semanas 7 a 9</span></div>
      <div><span class="disp">04</span><b>IA y contratos</b><p>Copiloto de acuerdos plurimensuales, contraofertas, conciliación de rebates y tablero de fugas.</p><span class="mono t">Semanas 10 a 12</span></div>
    </div>
    <div class="goals">
      <div class="rv"><div class="big">Horas</div><p>de ciclo de aprobación, en lugar de días de correos.</p></div>
      <div class="rv d1"><div class="big">&gt;65 %</div><p>de las ofertas validadas sin pasar por comité.</p></div>
      <div class="rv d2"><div class="big">+1,5 a 3 pts</div><p>de margen Gross-to-Net en los primeros 12 meses.</p></div>
      <div class="rv d3"><div class="big">0</div><p>pedidos duplicados o perdidos entre Cascada y el ERP.</p></div>
    </div>
    <p class="note">Objetivos de implementación: los medimos con tus datos desde el primer mes, frente a la línea base de tu operación.</p>
    <div class="chips rv">
      <span class="chip">SSO corporativo (SAML / OIDC) y doble factor</span><span class="chip">Aislamiento por empresa en la base de datos</span><span class="chip">Cifrado AES-256 y TLS 1.3</span><span class="chip">Bitácora de auditoría inmutable</span><span class="chip">Permisos por rol</span><span class="chip">Ley 1581 de 2012</span>
    </div>
    <div class="band rv" style="margin-top:70px">
      <div><h3>Pruébala tú mismo.</h3><p>La demo interactiva tiene 11 módulos y 8 roles: vendedor, gerentes de línea, Finanzas, cliente B2B, auditor y administrador. Todos los datos son simulados.</p></div>
      <a class="btn" href="/cascada/demo" target="_blank" rel="noopener">Abrir la demo ↗</a>
    </div>
  </div>
</section>
${contactBlock(
  `<option>Demostración de Cascada</option><option>Implementar Cascada en mi empresa</option><option>Integración de Cascada con SAP u Oracle</option><option>Otro</option>`,
  "Agenda una<br>demostración.",
  "45 minutos con tus casos reales: cómo se vería tu cascada de precio, qué reglas validaríamos y cómo sería la implementación en tu empresa.",
  "05"
)}
<div class="bigword" aria-hidden="true">Cascada</div>
<footer>
  <div class="wrap">
    <div>© 2026 OA Tech · Cascada by OA Tech · <a href="/">Inicio</a> · <a href="/cascada/demo">Demo</a></div>
    <div>Salesforce, Dynamics 365, HubSpot, SAP y Oracle son marcas de sus respectivos dueños. OA Tech no está afiliada a ellos.</div>
  </div>
</footer>`;

const CASCADA = shell({
  title: "Cascada by OA Tech · CPQ, Deal Desk y Revenue Management con IA",
  desc: "Cascada valida cada oferta antes del comité, muestra la cascada completa del precio de lista al margen real (Gross-to-Net) y aprueba por línea de negocio en paralelo, conectada a SAP y Oracle. Pruébala con la demo interactiva.",
  nav: CASCADA_NAV,
  body: CASCADA_BODY,
  path: "/cascada",
  image: `${CDN}/fotos/cascada-og.jpg`,
});

/* Demo interactiva de Cascada: se sirve desde el repositorio (jsDelivr, fijado a commit) con una franja de regreso. */
let demoCache: string | null = null;
async function cascadaDemo(): Promise<string | null> {
  if (demoCache) return demoCache;
  try {
    const r = await fetch(`${CDN}/cascada/demo.html`, { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const src = await r.text();
    const bar = `<div style="background:#3cc6ea;color:#04131a;font:600 13px/1.4 system-ui,sans-serif;padding:7px 14px;display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap"><span>Demo de Cascada by OA Tech · todos los datos son simulados</span><a href="/cascada" style="color:#04131a">← Volver a Cascada</a></div>`;
    demoCache = src.replace("<body>", "<body>" + bar);
    return demoCache;
  } catch (e) {
    console.error("No se pudo cargar la demo de Cascada:", e);
    return null;
  }
}

/* Prototipo de DVQ-Cumple: se sirve desde el repositorio (jsDelivr, fijado a commit) con una franja de regreso. */
const DVQ_CDN = "https://cdn.jsdelivr.net/gh/OsvaldoAguilar2024/oatech-web@4276b11aa5b063aec23045166dbdedbec031361c";
let dvqCache: string | null = null;
async function dvqDemo(): Promise<string | null> {
  if (dvqCache) return dvqCache;
  try {
    const r = await fetch(`${DVQ_CDN}/dvq-cumple/demo.html`, { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const src = await r.text();
    const bar = `<div style="background:#0D2235;color:#fff;font:600 13px/1.4 system-ui,sans-serif;padding:7px 14px;display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap"><span>Prototipo de DVQ-Cumple · todos los datos son simulados</span><a href="/" style="color:#10B981">← OA Tech</a></div>`;
    dvqCache = src.replace("<body>", "<body>" + bar);
    return dvqCache;
  } catch (e) {
    console.error("No se pudo cargar el prototipo de DVQ-Cumple:", e);
    return null;
  }
}

/* ───────────────────────── Servidor ───────────────────────── */
const NOTIFY_TO = Bun.env.NOTIFY_EMAIL || "osvaldo.aguilar@oatech.com.co";
const escHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
// Aviso por correo (Resend). Si falla, el registro ya quedó guardado en Postgres.
async function notify(subject: string, fields: Record<string, unknown>, replyTo?: string) {
 const key = Bun.env.RESEND_API_KEY;
 if (!key) { console.warn("RESEND_API_KEY no configurada: no se envió el aviso por correo"); return; }
 const rows = Object.entries(fields).map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#56616d;vertical-align:top"><b>${escHtml(k)}</b></td><td style="padding:6px 0">${escHtml(String(v ?? "")).replace(/\n/g, "<br>")}</td></tr>`).join("");
 try {
 const r = await fetch("https://api.resend.com/emails", {
 method: "POST",
 headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
 body: JSON.stringify({ from: Bun.env.EMAIL_FROM || "OA Tech <onboarding@resend.dev>", to: [NOTIFY_TO], reply_to: replyTo || undefined, subject, html: `<div style="font-family:Arial,sans-serif;font-size:15px"><h2 style="color:#0b2540">${escHtml(subject)}</h2><table>${rows}</table></div>` }),
 signal: AbortSignal.timeout(8000),
 });
 if (!r.ok) console.error("Error enviando aviso por correo:", r.status, await r.text());
 } catch (e) { console.error("Error enviando aviso por correo:", e); }
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body, null, 2), { status, headers: { "Content-Type": "application/json" } });
const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
// Imágenes de la firma de correo: guardadas en Postgres (tabla oatech_firma), con caché en memoria.
const firmaCache = new Map<string, { mime: string; datos: Uint8Array }>();
const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const html = (body: string) => new Response(body, { headers: { "Content-Type": "text/html; charset=utf-8" } });

Bun.serve({
  port: Number(Bun.env.PORT || 3000),
  async fetch(req) {
    const url = new URL(req.url);
    const admin = () => ADMIN_KEY && url.searchParams.get("key") === ADMIN_KEY;

    if (url.pathname === "/api/contacto" && req.method === "POST") {
      try {
        const b = (await req.json()) as Record<string, unknown>;
        const nombre = String(b.nombre ?? "").slice(0, 120);
        const empresa = String(b.empresa ?? "").slice(0, 160);
        const email = String(b.email ?? "").slice(0, 200);
        const servicio = String(b.servicio ?? "").slice(0, 80);
        const mensaje = String(b.mensaje ?? "").slice(0, 3000);
        if (!nombre || !validEmail(email)) return json({ ok: false }, 400);
        const sql = await getDb();
        await sql.unsafe(`INSERT INTO oatech_contactos (nombre, empresa, email, servicio, mensaje) VALUES ($1, $2, $3, $4, $5)`, [nombre, empresa, email, servicio, mensaje]);
        console.log("Nuevo contacto OA Tech:", email, servicio);
 await notify(`Nuevo contacto OA Tech: ${nombre}${servicio ? " · " + servicio : ""}`, { Nombre: nombre, Empresa: empresa, Correo: email, Servicio: servicio, Mensaje: mensaje }, email);
        return json({ ok: true }, 201);
      } catch (e) {
        console.error("Error guardando contacto:", e);
        return json({ ok: false }, 500);
      }
    }

    if (url.pathname === "/api/diagnostico" && req.method === "POST") {
      try {
        const b = (await req.json()) as Record<string, unknown>;
        const nombre = String(b.nombre ?? "").slice(0, 120);
        const empresa = String(b.empresa ?? "").slice(0, 160);
        const email = String(b.email ?? "").slice(0, 200);
        const puntaje = Math.max(0, Math.min(12, Number(b.puntaje) || 0));
        const nivel = String(b.nivel ?? "").slice(0, 60);
        const respuestas = String(b.respuestas ?? "").slice(0, 1000);
        if (!nombre || !validEmail(email)) return json({ ok: false }, 400);
        const sql = await getDb();
        await sql.unsafe(`INSERT INTO oatech_diagnosticos (nombre, empresa, email, puntaje, nivel, respuestas) VALUES ($1, $2, $3, $4, $5, $6)`, [nombre, empresa, email, puntaje, nivel, respuestas]);
        console.log("Nuevo diagnóstico OA Tech:", email, puntaje, nivel);
 await notify(`Nuevo diagnóstico OA Tech: ${nombre} · ${nivel}`, { Nombre: nombre, Empresa: empresa, Correo: email, Puntaje: puntaje, Nivel: nivel, Respuestas: respuestas }, email);
        return json({ ok: true }, 201);
      } catch (e) {
        console.error("Error guardando diagnóstico:", e);
        return json({ ok: false }, 500);
      }
    }

    if (url.pathname === "/api/contacto" && req.method === "GET") {
      if (!admin()) return new Response("No autorizado", { status: 401 });
      const sql = await getDb();
      const rows: any[] = await sql.unsafe(`SELECT nombre, empresa, email, servicio, mensaje, fecha FROM oatech_contactos ORDER BY fecha DESC`);
      if (url.searchParams.get("format") === "csv") {
        const csv = "nombre,empresa,email,servicio,mensaje,fecha\n" + rows.map((r) => [r.nombre, r.empresa, r.email, r.servicio, r.mensaje, new Date(r.fecha).toISOString()].map(esc).join(",")).join("\n");
        return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8" } });
      }
      return json(rows);
    }

    if (url.pathname === "/api/diagnostico" && req.method === "GET") {
      if (!admin()) return new Response("No autorizado", { status: 401 });
      const sql = await getDb();
      const rows: any[] = await sql.unsafe(`SELECT nombre, empresa, email, puntaje, nivel, respuestas, fecha FROM oatech_diagnosticos ORDER BY fecha DESC`);
      if (url.searchParams.get("format") === "csv") {
        const csv = "nombre,empresa,email,puntaje,nivel,respuestas,fecha\n" + rows.map((r) => [r.nombre, r.empresa, r.email, r.puntaje, r.nivel, r.respuestas, new Date(r.fecha).toISOString()].map(esc).join(",")).join("\n");
        return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8" } });
      }
      return json(rows);
    }

    if (url.pathname === "/firma/logo.png" || url.pathname === "/firma/foto.jpg") {
      const nombre = url.pathname.slice("/firma/".length);
      try {
        let f = firmaCache.get(nombre);
        if (!f) {
          const sql = await getDb();
          const [r]: any[] = await sql`SELECT mime, datos FROM oatech_firma WHERE nombre = ${nombre}`;
          if (!r) return new Response("No encontrado", { status: 404 });
          f = { mime: r.mime, datos: new Uint8Array(r.datos) };
          firmaCache.set(nombre, f);
        }
        return new Response(f.datos, { headers: { "Content-Type": f.mime, "Cache-Control": "public, max-age=604800" } });
      } catch {
        return new Response("No disponible", { status: 503 });
      }
    }

    if (url.pathname === "/health") return new Response("ok");

    if (url.pathname === "/farma" || url.pathname === "/farma/" || url.pathname === "/salud") return html(FARMA);

    if (url.pathname === "/cascada" || url.pathname === "/cascada/") return html(CASCADA);
    if (url.pathname === "/cascada/demo" || url.pathname === "/cascada/demo/") {
      const d = await cascadaDemo();
      if (d) return new Response(d, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" } });
      return new Response(`<!doctype html><meta charset="utf-8"><title>Demo de Cascada</title><body style="font-family:system-ui;background:#07090c;color:#eef2f5;padding:40px">La demo no está disponible en este momento. <a style="color:#3cc6ea" href="/cascada">Volver a Cascada</a></body>`, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
    }

    if (url.pathname === "/dvq-cumple" || url.pathname === "/dvq-cumple/") {
      const d = await dvqDemo();
      if (d) return new Response(d, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" } });
      return new Response(`<!doctype html><meta charset="utf-8"><title>DVQ-Cumple</title><body style="font-family:system-ui;background:#0D2235;color:#fff;padding:40px">El prototipo no está disponible en este momento. <a style="color:#10B981" href="/">Volver a OA Tech</a></body>`, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
    }

    return html(HOME);
  },
});

console.log("Escuchando: oatech-web", Bun.env.PORT || 3000);
