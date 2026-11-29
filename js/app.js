const CATS=["Alpha Zone","Core Zone","Prime Zone","General"],PTS=[5,3,1];
const SEED={date:"2026-10-10T09:00",houses:[],comps:[],gallery:[]};
const stEl=document.getElementById("st");let S0=null;try{S0=JSON.parse((stEl&&stEl.textContent)||"null")}catch(e){}const REMOTE=true;let S=Object.assign(JSON.parse(JSON.stringify(SEED)),S0||{});delete S.pass;S.houses=S.houses||[];S.comps=S.comps||[];S.gallery=S.gallery||[];S.parts=S.parts||[];S.gparts=S.gparts||[];S.tpl=S.tpl||1;S.tplOn=S.tplOn||[true,true,true];S.tplBg=S.tplBg||[null,null,null];const OLD={name:"EVENT EUPHORIA '26",hero:"Euphoria",tag:"7TH ANNUAL ARTS & CULTURAL FESTIVAL",desc:"Sirajul Irfan Da'wa Dars flagship cultural & academic competition. Celebrating talent, literary perfection, and academic excellence.",venue:"Sirajul Irfan Off Campus",footer:"©© 2026 Sirajul Irfan Da'wa Dars • Event Euphoria Festival Portal",posterNote:"Sirajul Irfan Da'wa Dars",logo:""};const DEF={name:"FINE ARTS 2026",hero:"FINE ARTS 2026",tag:"BLOSSOM ARTS & CULTURAL FESTIVAL",desc:"Celebrating talent, literary perfection, and academic excellence of blossom college",venue:"Blossom College",footer:"© Students Union 2026-27",posterNote:"@blossom Students union",logo:"",drive:"",slideOn:true,ov:0};S.set={...DEF,...(S.set||{})};Object.keys(OLD).forEach(k=>{if(S.set[k]===OLD[k])S.set[k]=DEF[k]});S.pts=S.pts||[5,3,1];

let pt;
let DIRTY=false,OWNER=true,LOADED=false,PD=[];const save=()=>{if(REMOTE){DIRTY=true;bar();return}try{localStorage.setItem("euph",JSON.stringify(S))}catch(e){alert("Storage full – remove some photos")}};

const UP={};
const AH=()=>{let p="";try{p=sessionStorage.getItem("apw")||""}catch(e){}return{"x-admin-password":p,"Content-Type":"application/json"}};
function norm(){S.houses=S.houses||[];S.comps=S.comps||[];S.gallery=S.gallery||[];S.parts=S.parts||[];S.gparts=S.gparts||[];S.tpl=S.tpl||1;S.tplOn=S.tplOn||[true,true,true];S.tplBg=S.tplBg||[null,null,null];S.set={...DEF,...(S.set||{})};Object.keys(OLD).forEach(k=>{if(S.set[k]===OLD[k])S.set[k]=DEF[k]});S.pts=S.pts||[5,3,1];delete S.pass;delete S.ph;S.news=Array.isArray(S.news)?S.news:[];S.slides=Array.isArray(S.slides)?S.slides:[];S.sched=Array.isArray(S.sched)?S.sched:[];S.onsched=Array.isArray(S.onsched)?S.onsched:[]}
const imgPath=u=>{u=String(u||"");return u.startsWith("data:")?UP[u]:(u.startsWith("/api/img?id=")?u:null)};
async function dataOut(){const o=JSON.parse(JSON.stringify(S));delete o.pass;delete o.ph;o.v=1;const jobs=[],fix=(v,set)=>{if(v&&String(v).startsWith("data:"))jobs.push([v,set])};o.gallery.forEach((v,i)=>fix(v,n=>o.gallery[i]=n));o.tplBg.forEach((v,i)=>fix(v,n=>o.tplBg[i]=n));fix(o.set.logo,n=>o.set.logo=n);(o.slides||[]).forEach((v,i)=>fix(v,n=>o.slides[i]=n));o.comps.forEach(cp=>fix(cp.poster,n=>cp.poster=n));(o.parts||[]).forEach(p=>fix(p.img,n=>p.img=n));let k=0;for(const[v,set]of jobs){if(UP[v]){set(UP[v]);continue}toast("Uploading image "+(++k)+"…");const r=await fetch("/api/img",{method:"POST",headers:AH(),body:JSON.stringify({dataUrl:v})});if(r.status===401)throw new Error("wrong password — log in again");if(!r.ok)throw new Error("image upload failed ("+r.status+")");const j=await r.json();UP[v]=j.path;set(j.path)}return o}
async function pubNow(){applyAll();toast("Updating…");try{const o=await dataOut();const r=await fetch("/api/data",{method:"POST",headers:AH(),body:JSON.stringify(o)});if(r.status===401){lock();return toast("Session expired — log in again")}if(!r.ok)throw new Error("server error "+r.status);const j=await r.json();S.upd=j.upd;DIRTY=false;bar();for(const p of PD.splice(0)){try{await fetch(p,{method:"DELETE",headers:AH()})}catch(e){}}toast("Updated — visible on every phone in a few seconds")}catch(e){toast("Could not update: "+((e&&e.message)||e))}}
async function loadData(first){if(!first&&(admin||DIRTY))return;try{const ac=new AbortController(),tt=setTimeout(()=>ac.abort(),10000);const r=await fetch("/api/data"+(first?"":"?since="+(S.upd||0)),{cache:"no-store",signal:ac.signal});clearTimeout(tt);if(!r.ok)throw new Error("x");const d=await r.json();if(!d.unchanged){S=Object.assign(JSON.parse(JSON.stringify(SEED)),d);norm();[0,1,2].forEach(loadBg);loadLogo();LOADED=true;render()}}catch(e){}if(!LOADED){LOADED=true;render()}}
const $=s=>document.querySelector(s),esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let admin=(()=>{try{return sessionStorage.getItem("adm")==="1"}catch(e){return false}})(),tmr;
function earnedPoints(h){let p=0;S.comps.forEach(c=>(c.res||[]).forEach(r=>{if(r.h===h.n)p+=(c.pts||S.pts)[r.pos-1]||0}));return p}
function standings(){return S.houses.map(h=>({n:h.n,p:(+h.b||0)+earnedPoints(h)})).sort((a,b)=>b.p-a.p)}
const lbMode=()=>S.lb||{mode:"after",n:0};
function lbVisible(){const m=lbMode();if(m.mode==="no")return false;const top=Math.max(0,...standings().map(x=>x.p));return top>=(+m.n||0)}
function lbTable(st){const md=["🥇","🥈","🥉"];return st.map((h,i)=>`<div class="ash-lb${i<3?" t"+(i+1):""}"><span class="ash-rk"${i<3?' style="background:none;border:0;font-size:18px;width:auto;height:auto"':""}>${i<3?md[i]:i+1}</span><span class="ash-ln">${esc(h.n)}</span><b>${h.p} <small>pts</small></b></div>`).join("")||'<div class="mu" style="font-size:13px">No teams yet.</div>'}
let pointsNeedConfirm=false;
document.addEventListener("input",e=>{if(e.target&&e.target.matches('#app input[data-a="hc"]'))pointsNeedConfirm=true});
function nav(r){$("#nav").innerHTML='<a href="#home" class="hb" title="Home" onclick="tap5(event)" style="margin-right:auto;padding:0;background:none">'+(S.set.logo?'<img src="'+S.set.logo+'" alt="" style="height:30px;vertical-align:middle;margin-right:8px">':'')+'<b>'+esc(S.set.name)+'</b></a>'+[["home","Home"],["result","Results"],["gallery","Gallery"],["about","About"],["schedule","Schedule"]].map(([h,t])=>`<a href="#${h}" class="${h==="home"?"":"nl "}${r===h?"on":""}">${t}</a>`).join("")+'<button class="nav-dots" type="button" aria-label="Menu" aria-expanded="false" onclick="navDots(event)"><svg viewBox="0 0 1200 1200" aria-hidden="true"><circle cx="600" cy="600" r="405" fill="none" stroke="currentColor" stroke-width="50"/><circle cx="375" cy="458" r="58" fill="currentColor"/><circle cx="375" cy="600" r="58" fill="currentColor"/><circle cx="375" cy="745" r="58" fill="currentColor"/><rect x="452" y="413" width="431" height="90" rx="45" fill="currentColor"/><rect x="452" y="555" width="431" height="90" rx="45" fill="currentColor"/><rect x="452" y="700" width="431" height="90" rx="45" fill="currentColor"/></svg></button>';syncNavm()}
const NAV_CSS=`.nav-dots{display:none;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:transparent;border:0;color:var(--ac);cursor:pointer;flex:none;margin-left:4px;padding:0}
.nav-dots svg{width:34px;height:34px}
.nav-dots:hover,.nav-dots[aria-expanded="true"]{background:rgba(248,158,31,.35)}
#navm{position:fixed;right:10px;min-width:200px;background:var(--bg);border:3px solid var(--am);border-radius:18px;box-shadow:5px 5px 0 var(--bd);padding:8px;z-index:50;display:none;flex-direction:column;gap:4px}
#navm.open{display:flex}
#navm a{display:block;padding:12px 16px;border-radius:12px;font-weight:700;color:var(--ink);text-decoration:none}
#navm a:hover{background:rgba(248,158,31,.45)}
#navm a.on{background:var(--ac);color:#fff}
@media (max-width:820px){body:not(.adm) nav .nl{display:none!important}body:not(.adm) .nav-dots{display:inline-flex;width:48px;height:48px}body:not(.adm) .nav-dots svg{width:40px;height:40px}body:not(.adm) nav{height:48px;min-height:48px;padding:0 10px;box-sizing:border-box}body:not(.adm) nav img{height:48px!important;width:auto;max-width:40vw!important}}`;
function injectNavCss(){if(document.getElementById("navcss"))return;const st=document.createElement("style");st.id="navcss";st.textContent=NAV_CSS;document.head.appendChild(st)}
let NAVO=false;
function navDots(e){e.stopPropagation();NAVO=!NAVO;syncNavm()}
function navClose(){NAVO=false;syncNavm()}
function syncNavm(){injectNavCss();let p=document.getElementById("navm");if(!p){p=document.createElement("div");p.id="navm";document.body.appendChild(p)}const cur=(location.hash.slice(1)||"home").split("?")[0];p.innerHTML=[["result","Results"],["gallery","Gallery"],["about","About"],["schedule","Schedule"]].map(([h,t])=>`<a href="#${h}" class="${cur===h?"on":""}" onclick="navClose()">${t}</a>`).join("");const nav=document.getElementById("nav");if(nav){const r=nav.getBoundingClientRect();p.style.top=(r.bottom+6)+"px"}p.classList.toggle("open",NAVO);const b=document.querySelector(".nav-dots");if(b)b.setAttribute("aria-expanded",String(NAVO))}
document.addEventListener("click",e=>{if(NAVO&&!e.target.closest("#navm,.nav-dots"))navClose()});
function houseList(){const s=standings().filter(x=>x.p>=1);if(!s.length)return'<div class="card mu">No team points yet.</div>';const m=Math.max(1,...s.map(x=>x.p));return s.map((h,i)=>`<div class="card"><div class="house"><div class="r">${i+1}</div><div class="n">${esc(h.n)}<div class="mu" style="font-size:12px;font-weight:400">${i?"":"Current Lead"}</div></div><div class="p">${h.p} PTS</div></div><div class="bar"><i style="width:${h.p/m*100}%"></i></div></div>`).join("")}
function tick(){const e=$("#cd");if(!e)return clearInterval(tmr);let d=Math.max(0,new Date(S.date)-Date.now())/1000|0;const v=[d/86400|0,d%86400/3600|0,d%3600/60|0,d%60];e.innerHTML=["Days","Hours","Mins","Secs"].map((l,i)=>`<div><b>${String(v[i]).padStart(2,"0")}</b><span>${l}</span></div>`).join("")}
function home(){const d=new Date(S.date);return `<div class="hero"><div class="stage" aria-hidden="true"><i class="ly water water1"></i><i class="ly water water2"></i><i class="ly sunglow"></i><i class="ly palm palm1"></i><i class="ly palm palm2"></i><i class="ly palm palm3"></i><i class="ly flk flkA"></i><i class="ly flk flkB1"></i><i class="ly flk flkB2"></i><i class="ly flk flkC"></i><i class="ly hand hand1"></i><i class="ly hand hand2"></i><i class="ly hand hand3"></i><i class="ly hand hand4"></i><i class="ly eye eyeG1"></i><i class="ly eye eyeG2"></i><i class="ly eye eyeM1"></i><i class="ly eye eyeM2"></i><i class="ly glance eyeK"></i>${S.set.logo?`<img class="logo-d" src="${S.set.logo}" alt="Logo">`:""}${slideStrip("sl-d")}</div>${S.set.logo?`<img src="${S.set.logo}" alt="Logo" style="height:110px;max-width:70%;object-fit:contain;display:block;margin:0 auto 14px">`:""}<small>${esc(S.set.tag)}</small>${S.set.titleImg?`<h1 class="himg" role="img" aria-label="${esc(S.set.hero)}" style="--timg:url(${S.set.titleImg});aspect-ratio:${S.set.titleAr||4}"></h1>`:`<h1>${esc(S.set.hero)}</h1>`}<p>${esc(S.set.desc)}</p>
<div class="meta"><span>📍 ${esc(S.set.venue)}</span></div><a class="btn" href="#result">VIEW RESULTS →</a></div><div class="cta-m"><div class="meta"><span>📍 ${esc(S.set.venue)}</span></div><a class="btn" href="#result">VIEW RESULTS →</a></div>

${lbVisible()&&standings().some(x=>x.p>=1)?`<h2>Who's Leading? <span class="tag">LIVE</span></h2>${houseList()}<a class="btn s" href="#result">See all houses & full standings →</a>`:""}
${starsBlock()}
<h2>Find a Result</h2><div class="card"><div class="row"><select id="fp"></select></div><br><button class="btn" onclick="location.hash='result?'+($('#fp').value||'')">GET RESULT →</button></div>
${slideStrip("sl-m")}
<h2>In Pictures</h2>${gal(8)}<p><a class="btn s" href="#gallery">Open full gallery</a> ${morePhotos()}</p>`}
function fill(){$("#fp").innerHTML='<option value="">All competitions</option>'+S.comps.filter(x=>(x.res&&x.res.length)||x.poster).map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join("")}
// ===== Moving PNG strip (side-scrolling PNGs in the poster / on mobile) =====
function slideStrip(c){const a=(S.slides||[]).filter(Boolean);if(S.set.slideOn===false||!a.length)return"";let g=[];while(g.length<4)g=g.concat(a);const h=g.map(u=>`<img src="${esc(u)}" alt="" draggable="false">`).join("");return `<div class="${c}"><div class="sl-t" style="--d:${Math.max(14,g.length*5)}s">${h}${h}</div></div>`}
function upSlide(fs){const L=[...(fs||[])];if(!L.length)return;let n=0;L.forEach(f=>{if(f.type!=="image/png"){n++;if(n===L.length)done();return toast("Please choose PNG files only")}const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,600/im.height,1600/im.width),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);S.slides.push(c.toDataURL("image/png"));n++;if(n===L.length)done()};im.src=r.result};r.readAsDataURL(f)});function done(){save();render()}}
function delSlide(i){const u=S.slides[i];S.slides.splice(i,1);{const pth=imgPath(u);if(pth)PD.push(pth)}save();render()}
function slideCard(){const a=S.slides||[];return `<div class="card"><b>Moving PNG strip</b> <span class="mu" style="font-size:13px">(slides sideways inside the poster on desktop, and between "Find a Result" and "In Pictures" on mobile)</span><div style="margin:10px 0"><label><input type="checkbox" ${S.set.slideOn!==false?"checked":""} onchange="S.set.slideOn=this.checked;save();render()" style="width:auto;margin-right:8px">Show on the home page</label></div><div class="mu" style="font-size:13px;margin-bottom:8px">PNG size: <b>height 600 px</b>, width 400–1200 px. Best shape 16:9 → <b>1066 × 600 px</b>. Transparent background is fine. Add 2 or more.</div><input type="file" accept="image/png" multiple onchange="upSlide(this.files);this.value=''">${a.length?`<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">${a.map((u,i)=>`<div style="position:relative"><img src="${esc(u)}" alt="" style="height:70px;background:#444;border-radius:8px;display:block"><button class="btn d" style="position:absolute;top:2px;right:2px;padding:0 8px" onclick="delSlide(${i})">×</button></div>`).join("")}</div>`:`<div class="mu" style="font-size:13px;margin-top:8px">No PNGs yet — the strip stays hidden.</div>`}</div>`}
// ===== end Moving PNG strip =====
function morePhotos(){const u=String((S.set&&S.set.drive)||"").trim();return /^https?:\/\//i.test(u)?`<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">More Photos</a>`:""}
function gal(n){const g=n?S.gallery.slice(0,n):S.gallery;return g.length?`<div class="grid">${g.map((s,i)=>`<div style="position:relative"><img src="${s}" alt="Festival photo" onclick="lb(${i})"></div>`).join("")}</div>`:'<div class="card mu">No photos yet. Admins can upload from the admin panel.</div>'}
function showImg(s){$("#lbi").src=s;$("#lbd").href=s;$("#lbd").download="finearts-result{no}.png";$("#lb").style.display="flex"}
function lb(i){showImg(S.gallery[i]);$("#lbd").download="Finearts.jpg"}
async function shareImg(e){e.stopPropagation();try{await navigator.share({title:"Euphoria '26",url:location.href})}catch(x){navigator.clipboard&&navigator.clipboard.writeText(location.href);alert("Link copied")}}
const ABOUT_DEF="Welcome to Fine Arts 2026, the annual arts and cultural festival of Blossom Arts and Science College, celebrating creativity, talent, and artistic expression. The festival provides a vibrant platform for students to showcase their abilities through literature, music, dance, painting, theatre, photography, and various other art forms. It encourages every student to discover their talents, express their individuality, and explore the limitless possibilities of creativity.\n\nFine Arts 2026 celebrates unity, friendship, healthy competition, and cultural harmony while nurturing confidence, teamwork, and leadership among students. Through exciting competitions and memorable performances, the festival brings together diverse talents and creates opportunities to learn, grow, and inspire. Let us celebrate the spirit of art and culture, honour our students' talents, and make this festival a truly unforgettable experience.";
function aboutParas(){return ((S.set.about||ABOUT_DEF).split(/\n\s*\n/).map(t=>t.trim()).filter(Boolean).map(t=>`<p>${esc(t)}</p>`).join(""))}
function about(){return `<h2>About Fine Arts 2026</h2>
<div class="card">
${aboutParas()}
<h3>Festival Resources</h3>
<p class="mu">Explore the festival brochure and programme schedule below.</p>
<div class="row" style="flex-wrap:wrap;gap:10px">
<a class="btn" href="#brochure">View Brochure →</a>
<a class="btn s" href="#schedule">View Schedule →</a>
</div>
</div>`}
function result(q){const id=+q,cs=S.comps.filter(c=>!id||c.id===id);return `<h2>Published Results</h2>${houseList()}<h2>Competition Results</h2>
<div class="card"><input id="sq" placeholder="Search candidate or competition…" oninput="srch()"></div><div id="rl">${rlist(cs,"")}</div>`}
const SEL={},PV={},COL={},TPL=[{bg:["#333333","#333333"],ac:"#f89e1f",tx:"#FFFFFF"},{bg:["#e33126","#e33126"],ac:"#f89e1f",tx:"#FFFFFF"},{bg:["#FFFFFF","#f89e1f"],ac:"#e33126",tx:"#333333"}];
const BGI={};
function loadBg(i){const d=S.tplBg[i];if(d){const im=new Image();im.onload=()=>{BGI[i]=im;render()};im.src=d}else delete BGI[i]}
async function setBg(i,d){if(d&&String(d).includes("/api/img?id=")){try{d=await asData(d,1080)}catch(e){return toast("Could not use that photo, upload it directly instead")}}S.tplBg[i]=d||null;save();loadBg(i);render()}
function upBg(i,f){if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1080/im.width),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);setBg(i,c.toDataURL("image/jpeg",.8))};im.src=r.result};r.readAsDataURL(f)}
function adj(i,d){S.houses[i].b=(S.houses[i].b||0)+d;save();render()}
const partK=n=>{const p=(S.parts||[]).find(x=>x.n.toLowerCase()===String(n||"").trim().toLowerCase());return(p&&p.k)||""},resK=r=>r.k||partK(r.name);
const hsel=v=>S.houses.map(h=>`<option ${h.n===v?"selected":""}>${esc(h.n)}</option>`).join("");
function renP(i,v){v=v.trim();if(!v)return render();const o=S.parts[i].n;S.parts[i].n=v;S.comps.forEach(c=>c.res.forEach(r=>{if(r.name===o)r.name=v}));save();render()}
async function gdl(i) {
  const u = S.gallery[i];

  if (!u) {
    toast("Photo not found");
    return;
  }

  try {
    toast("Downloading photo...");

    const response = await fetch(u);

    if (!response.ok) {
      throw new Error("Download failed");
    }

    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = blobUrl;

    const type = blob.type;
    const ext = type.includes("png") ? "png" :
                type.includes("webp") ? "webp" :
                type.includes("jpeg") ? "jpg" : "jpg";

    a.download = "Finearts-photo-" + (i + 1) + "." + ext;

    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);

    toast("Photo downloaded successfully!");

  } catch (error) {
    console.error(error);
    toast("Download failed. Check image hosting CORS settings.");
  }
}
function impRows(rows){let nw=0,nt=0,nc=0,first=true,old=false,uid=Date.now();rows.forEach(a=>{a=a.map(x=>String(x==null?"":x).trim());const hd=first&&/^(name|participant|student)/i.test(a[0]||"");first=false;if(hd)old=/^(team|house)/i.test(a[1]||"");if(hd||!a[0])return;const kl=old?"":(a[1]||""),tm=old?(a[1]||""):(a[2]||""),cs=a.slice(old?2:3).join("|").split(/[|;,\/]/).map(x=>x.trim()).filter(Boolean);let h=S.houses.find(x=>x.n.toLowerCase()===tm.toLowerCase());if(!h&&tm){h={n:tm,b:0};S.houses.push(h);nt++}let p=S.parts.find(x=>x.n.toLowerCase()===a[0].toLowerCase());if(!p){p={n:a[0],k:kl,h:h?h.n:(S.houses[0]||{}).n||"",comps:[],u:Date.now()};S.parts.push(p);nw++}else{if(h)p.h=h.n;if(kl)p.k=kl}cs.forEach(cn=>{let c=S.comps.find(x=>x.name.toLowerCase()===cn.toLowerCase());if(!c){c={id:++uid,cat:"General",type:"Individual",name:cn,res:[]};S.comps.push(c);nc++}if(!p.comps.includes(c.id))p.comps.push(c.id)})});ppClose();save();render();toast(nw+" new participants, "+nt+" new teams, "+nc+" new competitions")}
function bulk(){const rows=$("#bk").value.split(/\r?\n/).filter(l=>l.trim()).map(l=>l.includes("\t")?l.split("\t"):l.split(","));if(!rows.length)return toast("Paste some rows first");impRows(rows)}
function bulkFile(f){if(!f)return;if(!window.XLSX)return toast("Spreadsheet reader not loaded (needs internet)");const r=new FileReader();r.onload=()=>{try{const wb=XLSX.read(r.result,{type:"array"});impRows(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:""}))}catch(e){toast("Could not read that file")}};r.readAsArrayBuffer(f)}
function sampleRows(){const A=S.houses[0]?S.houses[0].n:"Team A",B=S.houses[1]?S.houses[1].n:"Team B";return[["Ansif P","BCA 2",A,"Qiraath"],["Ansif P","BCA 2",A,"Speech"],["Riyas K","BA 1",B,"Qiraath, Poetry"],["Shafi M","BCom 3",A,"Quiz"]]}
function useSample(){$("#bk").value=[["Name","Class","Team","Competition"],...sampleRows()].map(r=>r.join("\t")).join("\n")}
let LG=null;
function upTitle(f){if(!f)return;if(f.type!=="image/png")return toast("Please choose a PNG file");const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1200/im.width),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);S.set.titleImg=c.toDataURL("image/png");S.set.titleAr=+(c.width/c.height).toFixed(3);save();render()};im.src=r.result};r.readAsDataURL(f)}
function loadLogo(){if(S.set.logo){const im=new Image();im.onload=()=>{LG=im;render()};im.src=S.set.logo}else LG=null}
function upLogo(f){if(!f)return;if(f.type!=="image/png")return toast("Please choose a PNG file");const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,400/im.width),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);S.set.logo=c.toDataURL("image/png");save();loadLogo();render()};im.src=r.result};r.readAsDataURL(f)}
const pk=c=>c.pub||c.id,pubList=()=>S.comps.filter(c=>c.res.length||c.poster).sort((a,b)=>pk(a)-pk(b));
function fx(){const rm=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;if(rm)return;const y=window.scrollY||0,h=document.querySelector(".hero h1"),b=document.querySelector("#nav a b");if(h){h.style.transform="translateY("+y*.3+"px) scale("+Math.max(.55,1-y/800)+")";h.style.opacity=Math.max(0,1-y/420)}if(b){b.style.display="inline-block";b.style.letterSpacing=(2+Math.min(y/50,6))+"px";b.style.transition="letter-spacing .2s"}}
addEventListener("scroll",fx,{passive:true});
const cmp=id=>S.comps.find(x=>x.id==id),parseM=v=>String(v).split(/[,\s]+/).filter(x=>x!=="").map(Number).filter(x=>!isNaN(x));
const AP={gn:(i,j,v)=>{const g=(S.gparts||[])[i];if(g&&v.trim())g.n=v.trim()},gh:(i,j,v)=>{const g=(S.gparts||[])[i];if(g)g.h=v},gc:(i,j,v)=>{const g=(S.gparts||[])[i];if(g)g.c=+v},nws:(i,j,v)=>{if(S.news&&S.news[i]!==undefined)S.news[i]=v},sset:(i,j,v)=>{S.set[i]=v},hn:(i,j,v)=>{v=v.trim();if(v&&v!==S.houses[i].n)ren(i,v)},hb:(i,j,v)=>{S.houses[i].b=+v||0},hc:(i,j,v)=>{const h=S.houses[+i];if(h)h.b=(+v||0)-earnedPoints(h)},
pn:(i,j,v)=>{v=v.trim();const q=S.parts[i];if(!v||v===q.n)return;const o=q.n;q.n=v;S.comps.forEach(c=>c.res.forEach(r=>{if(r.name===o)r.name=v}))},ph:(i,j,v)=>{S.parts[i].h=v},pk:(i,j,v)=>{S.parts[i].k=v.trim()},
rn:(i,j,v)=>{cmp(i).res[j].name=v},rh:(i,j,v)=>{cmp(i).res[j].h=v},rk:(i,j,v)=>{cmp(i).res[j].k=v.trim()},ct:(i,j,v)=>{cmp(i).type=v==="Group"?"Group":"Individual"},cn:(i,j,v)=>{if(v.trim())cmp(i).name=v.trim()},cp:(i,j,v)=>{const a=parseM(v);cmp(i).pts=a.length?a:null},
pm:(i,j,v)=>{const a=parseM(v);if(a.length)S.pts=a},tpn:(i,j,v)=>{S.set.posterNote=v},ton:(i,j,v)=>{S.tplOn[i]=v},tdf:(i,j,v)=>{S.tpl=+v},tov:(i,j,v)=>{S.set.ov=(+v)/100},sdt:(i,j,v)=>{S.sched[i].d=v.trim()},sit:(i,j,v)=>{S.sched[i].r[j].i=v},stm:(i,j,v)=>{S.sched[i].r[j].t=v},spl:(i,j,v)=>{S.sched[i].r[j].p=v},ond:(i,j,v)=>{S.onsched[i].d=v.trim()},stg:(i,j,v)=>{const x=S.onsched[i];const old=onKey(x.r[j]);const nv=v.trim();if(!nv||nv===old||x.r.some(q=>onKey(q)===nv))return;x.r.forEach(q=>{if(onKey(q)===old)q.s=nv})},oni:(i,j,v)=>{S.onsched[i].r[j].i=v},ont:(i,j,v)=>{S.onsched[i].r[j].t=v}};
function applyAll(){const els=[...document.querySelectorAll("#app input[data-a],#app select[data-a],#app textarea[data-a]")].sort((a,b)=>(a.dataset.a==="hc")-(b.dataset.a==="hc"));els.forEach(el=>{try{if(el.dataset.a==="hc"&&el.dataset.orig!==undefined&&el.value===el.dataset.orig)return;const t=el.type,v=t==="checkbox"?el.checked:t==="radio"?(el.checked?el.value:null):el.value;if(v===null)return;AP[el.dataset.a](el.dataset.i,el.dataset.j,v)}catch(e){}})}
function confirmPoints(){const rows=document.querySelectorAll('#app input[data-a="hc"]');rows.forEach(el=>{const i=+el.dataset.i;AP.hn(i,null,document.querySelector(`#app input[data-a="hn"][data-i="${i}"]`)?.value||S.houses[i]?.n||"");if(el.value!==el.dataset.orig)AP.hc(i,null,el.value)});pointsNeedConfirm=false;save();render();toast("Team points confirmed. Press Update site to publish.")}
async function upd(btn){if(pointsNeedConfirm){toast("Please confirm the edited team points before publishing.");return}applyAll();save();render();if(REMOTE)await pubNow();else toast("Updated")}
function bump(b,d){const i=b.parentElement.querySelector("input");i.value=(+i.value||0)+d}
function markCard(){return `<div class="card"><b>Mark format</b> <span class="mu">(custom marks per position, comma separated)</span><br><br><input value="${S.pts.join(",")}" data-a="pm" placeholder="e.g. 10,7,5,3,1"><div class="mu" style="font-size:12px;margin:6px 0 10px">Position 1 gets the first number, position 2 the second, and so on. Positions beyond the list get 0. A single competition can use its own marks in "Competitions & results".</div></div>`}
const setS=(k,v)=>{S.set[k]=v;save();nav("admin")};
function settCard(){const f=[["name","Festival name (menu, posters, page title)"],["hero","Home title"],["tag","Tagline"],["venue","Venue"],["footer","Footer text"],["drive","Google Drive link for the \"More Photos\" button (https://… leave empty to hide the button)"]];return `<div class="card"><b>Site settings</b><br><br>${f.map(([k,l])=>`<label class="mu" style="font-size:13px">${l}</label><input value="${esc(S.set[k])}" data-a="sset" data-i="${k}" style="margin:4px 0 10px">`).join("")}<label class="mu" style="font-size:13px">Logo (PNG, shown at the top of the site)</label><div style="margin:6px 0 12px">${S.set.logo?`<img src="${S.set.logo}" alt="Logo" style="height:70px;display:block;margin-bottom:8px">`:""}<input type="file" accept="image/png" onchange="upLogo(this.files[0])">${S.set.logo?`<button class="btn d" style="padding:3px 12px;margin-top:6px" onclick="S.set.logo='';save();loadLogo();render()">Remove logo</button>`:""}</div><label class="mu" style="font-size:13px">Home title image (PNG, replaces the text title, gradient is kept)</label><div style="margin:6px 0 12px">${S.set.titleImg?`<img src="${S.set.titleImg}" alt="Title" style="height:60px;display:block;margin-bottom:8px;background:#444">`:""}<input type="file" accept="image/png" onchange="upTitle(this.files[0])">${S.set.titleImg?`<button class="btn d" style="padding:3px 12px;margin-top:6px" onclick="S.set.titleImg='';save();render()">Remove title image</button>`:""}</div><label class="mu" style="font-size:13px">Description</label><textarea rows="3" data-a="sset" data-i="desc" style="margin:4px 0 10px">${esc(S.set.desc)}</textarea><label class="mu" style="font-size:13px">About page text (leave a blank line between paragraphs; empty = default text)</label><textarea rows="8" data-a="sset" data-i="about" style="margin:4px 0 10px">${esc(S.set.about!=null?S.set.about:ABOUT_DEF)}</textarea><button class="btn s" onclick="S.set={...DEF};save();render()">Restore defaults</button></div>`}
function poster(c,t){
const bi=BGI[t-1],B=TPL[t-1],T=bi?{...B,ac:t===3?"#f89e1f":B.ac,tx:"#FFFFFF"}:B,
cv=document.createElement("canvas");cv.width=1080;cv.height=1350;
const x=cv.getContext("2d"),g=x.createLinearGradient(0,0,1080,1350);
g.addColorStop(0,T.bg[0]);g.addColorStop(1,T.bg[1]);x.fillStyle=g;x.fillRect(0,0,1080,1350);
if(bi){
  const k=Math.max(1080/bi.width,1350/bi.height),bw=bi.width*k,bh=bi.height*k;
  x.drawImage(bi,(1080-bw)/2,(1350-bh)/2,bw,bh);
  const ov=Math.max(0,Math.min(.8,+S.set.ov||0));
  if(ov>0){x.fillStyle="rgba(0,0,0,"+ov+")";x.fillRect(0,0,1080,1350)}
}
const T3=t===3,NM=T3?"#e33126":T.ac,OT=T3?"#333333":T.ac,RT=T3?"#333333":T.tx,
F="Sora,system-ui,sans-serif",L=140,
fo=(w,z)=>{x.font=w+" "+z+"px "+F;if("letterSpacing" in x)x.letterSpacing=(-.05*z)+"px"};

const no=pubList().indexOf(c)+1||1,NO=String(no).padStart(2,"0"),R=948;
x.textAlign="right";x.fillStyle=OT;
fo(700,36);x.fillText(NO,R,155);const nw=x.measureText(NO).width;
fo(400,28);x.fillText("Result No ",R-nw,155);

x.textAlign="left";
x.fillStyle=NM;fo(700,50);
let ln=[],cur="";
c.name.split(" ").forEach(w=>{const tt=cur?cur+" "+w:w;if(x.measureText(tt).width>800&&cur){ln.push(cur);cur=w}else cur=tt});
ln.push(cur);ln=ln.slice(0,2);
ln.forEach((q,i)=>x.fillText(q,L,381+i*62,800));

const rs=c.res.slice().sort((a,b)=>a.pos-b.pos).slice(0,10),
b0=477+(ln.length-1)*62,
nr=Math.max(rs.length,1),
pt=Math.min(100.5,nr>1?(1120-b0)/(nr-1):100.5),s=Math.min(1,pt/100.5);
rs.forEach((r,i)=>{
  const by=b0+i*pt;
  x.fillStyle=RT;
  fo(700,28*s);x.fillText(["1st","2nd","3rd"][r.pos-1]||r.pos+"th",L,by+10*s);
  fo(700,36*s);x.fillText(r.name,224,by,740);
  fo(300,24*s);x.fillText([resK(r),r.h].filter(Boolean).join(" • "),224,by+30*s,740);
});

x.fillStyle=OT;fo(400,24);x.fillText(S.set.posterNote,L,1208);
return cv}
function toast(m){let e=$("#ts");if(!e){e=document.createElement("div");e.id="ts";e.style.cssText="position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--am);color:#333;border:2px solid #333;padding:10px 18px;border-radius:20px;font-weight:700;z-index:1200;max-width:90%;text-align:center";document.body.appendChild(e)}e.textContent=m;e.style.bottom="28px";e.style.display="block";clearTimeout(e.t);e.t=setTimeout(()=>e.style.display="none",3000)}
window.alert=toast;
// ===== Breaking News (scrolling bar + admin box) =====
function bnRender(){const el=$("#bn");if(!el)return;const m=(S.news||[]).map(x=>String(x||"").trim()).filter(Boolean);if(!m.length){el.className="";el.innerHTML="";return}const d=Math.max(20,Math.round(m.join(" ").length*.2+12));el.className="on";el.innerHTML='<div class="lb"><i></i>UPDATES</div><div class="vp"><div class="tk" style="--d:'+d+'s">'+m.map(esc).join('<span style="margin:0 28px;opacity:.7">→</span>')+'</div></div>'}
function newsCard(){const n=S.news||[];return `<div class="card"><b>Updates</b> <span class="mu" style="font-size:13px">(scrolls from right to left under the menu on every page)</span><div class="row" style="margin:10px 0"><input id="nw" placeholder="Message…" maxlength="200" onkeydown="if(event.key==='Enter')addN()"><button class="btn" onclick="addN()">Add</button></div>${n.length?n.map((t,i)=>`<div class="house" style="margin-bottom:6px"><input value="${esc(t)}" data-a="nws" data-i="${i}" maxlength="200" style="flex:1"><button class="btn d" onclick="delN(${i})">×</button></div>`).join(""):'<div class="mu" style="font-size:13px">No messages yet — the news bar stays hidden.</div>'}</div>`}
function addN(){const v=$("#nw").value.trim();if(!v)return toast("Type a message first");(S.news=S.news||[]).push(v);save();render()}
function delN(i){S.news.splice(i,1);save();render()}
// ===== end Breaking News =====
// ===== Stars of Fine Arts (individual participants ranking) =====
function starsData(){const m={};const ord=n=>["1st","2nd","3rd"][n-1]||n+"th";
 S.parts.forEach(p=>{m[p.n]=m[p.n]||{n:p.n,k:p.k||"",h:p.h,p:0,pr:[]}});
 S.comps.filter(c=>(c.type||"Individual")==="Individual").forEach(c=>(c.res||[]).forEach(r=>{const pt=(c.pts||S.pts)[r.pos-1]||0;const e=m[r.name]=m[r.name]||{n:r.name,k:resK(r),h:r.h,p:0,pr:[]};if(!e.k)e.k=resK(r);e.p+=pt;e.pr.push({c:c.name,pos:ord(r.pos),pt:pt})}));
 return Object.values(m).sort((a,b)=>b.p-a.p||a.n.localeCompare(b.n))}
function prizeTxt(e){return e.pr.length?e.pr.map(x=>esc(x.c)+" — "+x.pos+" prize").join("<br>"):'<span class="mu">No prize yet</span>'}
function starsCard(){const l=starsData(),on=!!S.stars;return `<div class="card"><b>Stars of Fine Arts</b> <span class="mu" style="font-size:13px">(all individual participants, their points and prizes)</span><div style="margin:10px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn" onclick="setStars(true)">Show to Public</button><button class="btn d" onclick="setStars(false)">Not show to Public</button><span style="font-size:13px;font-weight:700;color:${on?"var(--am)":"var(--mu)"}">${on?"● Visible to public (top 5 only)":"○ Hidden from public"}</span></div><div class="mu" style="font-size:12px;margin-bottom:8px">Public sees only the top 5 by points, on the home page between “Who’s Leading?” and “Find a Result”. Press “Update site” after changing.</div><div class="tbl"><table><tr><th>#</th><th>NAME</th><th>CLASS</th><th>TEAM</th><th>POINTS</th><th>COMPETITION (PRIZE)</th></tr>${l.length?l.map((e,i)=>`<tr${on&&i<5&&e.p>0?' style="background:rgba(245,185,66,.12)"':""}><td>${i+1}</td><td>${esc(e.n)}</td><td>${esc(e.k||"")}</td><td>${esc(e.h||"")}</td><td><b>${e.p}</b></td><td style="font-size:13px">${prizeTxt(e)}</td></tr>`).join(""):'<tr><td colspan="6" class="mu">No participants yet.</td></tr>'}</table></div></div>`}
function setStars(v){S.stars=!!v;save();render();toast(v?"Stars page will be public after Update site":"Stars page hidden after Update site")}
function starsBlock(){if(!S.stars)return"";const t=starsData().filter(e=>e.p>0).slice(0,5);if(!t.length)return"";return `<h2>Stars of Fine Arts</h2>${t.map((e,i)=>`<div class="card"><div class="house"><div class="r">${i+1}</div><div class="n">${esc(e.n)}<div class="mu" style="font-size:12px;font-weight:400">${esc([e.k,e.h].filter(Boolean).join(" • "))}</div></div><div class="p">${e.p} PTS</div></div><div class="mu" style="font-size:13px;margin-top:8px">${prizeTxt(e)}</div></div>`).join("")}`}
// ===== end Stars =====

function bar(){const b=$("#ub");if(b)b.textContent=DIRTY?"→ Update site":"Update site"}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button");if(b&&admin&&b.closest("#app"))applyAll()},true);
["input","change"].forEach(ev=>document.addEventListener(ev,e=>{if(admin&&REMOTE&&e.target.dataset&&e.target.dataset.a&&e.target.tagName!=="BUTTON"){DIRTY=true;bar()}}));
addEventListener("beforeunload",e=>{if(REMOTE&&OWNER&&DIRTY){e.preventDefault();e.returnValue=""}});
function cf(el,fn){if(el.dataset.a){fn();return}el.dataset.a=1;el.dataset.t=el.textContent;el.textContent="Tap again to confirm";setTimeout(()=>{if(el.isConnected){delete el.dataset.a;el.textContent=el.dataset.t}},3000)}
function fresh(){S=JSON.parse(JSON.stringify(SEED));S.parts=[];S.tpl=1;S.tplOn=[true,true,true];S.tplBg=[null,null,null];S.set={...DEF};S.sched=[]}
const curT=c=>{const on=[1,2,3].filter(i=>S.tplOn[i-1]);return on.includes(SEL[c.id])?SEL[c.id]:(on.includes(S.tpl)?S.tpl:on[0]||1)};
function tp(id,t){SEL[id]=t;PV[id]=1;srch()}
function tg(id){COL[id]=!COL[id];srch()}
function pcv(id){const c=S.comps.find(x=>x.id===id);return[c,poster(c,curT(c))]}
function dl(id){const[c,cv]=pcv(id),u=cv.toDataURL("image/png"),a=document.createElement("a");a.href=u;a.download=c.name+"-result.png";try{a.click()}catch(e){}showImg(u);toast("Press and hold (or right-click) the poster to save")}
function sh(id){const[c,cv]=pcv(id);cv.toBlob(async b=>{const f=new File([b],c.name+".png",{type:"image/png"});try{if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:c.name+" Result"});else if(navigator.share)await navigator.share({title:c.name+" Result",url:location.href});else{navigator.clipboard.writeText(location.href);alert("Link copied")}}catch(e){}})}
function rlist(cs,q){q=q.toLowerCase();const o=cs.filter(c=>(c.res.length||c.poster)&&(!q||c.name.toLowerCase().includes(q)||c.res.some(r=>r.name.toLowerCase().includes(q))));return o.sort((a,b)=>pk(a)-pk(b)).map(c=>{const n=pubList().indexOf(c)+1,t=curT(c),rs=c.res.slice().sort((a,b)=>a.pos-b.pos),on=[1,2,3].filter(i=>S.tplOn[i-1]),hk=rs.some(r=>resK(r));
return `<div class="rc"><div class="rh" onclick="tg(${c.id})"><div class="no">#${String(n).padStart(2,"0")}</div><div><span class="mu" style="font-size:12px">→ ${c.type||"Individual"}</span><div style="font-size:20px;font-weight:800">${esc(c.name)}</div></div><span class="pb">→ Published</span><span class="mu">${COL[c.id]?"▾":"✓"}</span></div>${COL[c.id]?"":`<div class="tbl" style="padding:8px 20px"><table class="rt"><tr><th>RANK</th><th>PARTICIPANT</th>${hk?"<th>CLASS</th>":""}<th>TEAM</th>${admin?"<th>MARK</th>":""}</tr>${rs.map(r=>`<tr><td><span class="rk" style="background:${["#f89e1f","#FFFFFF","#8ec33f"][r.pos-1]||"var(--bd)"};${r.pos>2?"color:#FFFFFF":""}">${r.pos}</span></td><td><b>${esc(r.name.toUpperCase())}</b></td>${hk?`<td>${esc(resK(r))}</td>`:""}<td>${esc(r.h)}</td>${admin?`<td>${(c.pts||S.pts)[r.pos-1]||0}</td>`:""}</tr>`).join("")}</table>${c.poster?`<img src="${c.poster}" alt="Result poster" style="width:100%;border-radius:10px;margin-top:10px;cursor:pointer" onclick="showImg(this.src)">`:""}${PV[c.id]?`<img src="${poster(c,t).toDataURL("image/jpeg",.8)}" alt="Poster preview" style="width:100%;max-width:420px;display:block;margin:12px auto;border-radius:10px">`:""}</div><div class="rf"><span class="mu" style="font-size:13px">✔ Official Verified Result</span><div class="tabs">${on.map(i=>`<button class="${i===t?"on":""}" onclick="tp(${c.id},${i})">Poster ${i}</button>`).join("")}</div><button class="btn s" style="color:var(--ac);border-color:var(--ac)" onclick="dl(${c.id})">↓ DOWNLOAD</button><button class="btn s" onclick="sh(${c.id})">SHARE</button></div>`}</div>`}).join("")||'<div class="card mu">No published results found.</div>'}
function tplCard(){const A=S.houses[0]?S.houses[0].n:"Team A",B=S.houses[1]?S.houses[1].n:"Team B",sm={name:"Sample Event",cat:"Prime Zone",type:"Individual",res:[{pos:1,name:"Participant One",k:"BCA 2",h:A,g:"A+"},{pos:2,name:"Participant Two",k:"BA 1",h:B,g:"A"},{pos:3,name:"Participant Three",k:"BCom 3",h:A,g:"B"}]};return `<div class="card"><b>Poster templates</b> <span class="mu">(visitors see these as Poster 1–3 on Results)</span><div style="margin:12px 0"><label class="mu" style="font-size:13px">Poster bottom small text (bottom-left of every poster)</label><input value="${esc(S.set.posterNote)}" data-a="tpn" style="margin:4px 0 8px"><button class="btn s" style="padding:4px 12px" onclick="this.previousElementSibling.value=DEF.posterNote">Use: ${esc(DEF.posterNote)}</button></div><div style="margin:12px 0"><label class="mu" style="font-size:13px">Background darkness on custom photos (0 = none)</label><input type="range" min="0" max="80" value="${Math.round((S.set.ov||0)*100)}" data-a="tov" style="margin:6px 0"></div><div class="grid" style="margin-top:12px">${[1,2,3].map(i=>`<div><img src="${poster(sm,i).toDataURL("image/jpeg",.5)}" style="cursor:default;aspect-ratio:4/5"><label style="display:block;margin-top:6px"><input type="checkbox" style="width:auto" ${S.tplOn[i-1]?"checked":""} data-a="ton" data-i="${i-1}"> Poster ${i} enabled</label><label style="display:block"><input type="radio" name="dt" style="width:auto" ${S.tpl===i?"checked":""} data-a="tdf" value="${i}"> Default</label><div class="mu" style="font-size:12px;margin:8px 0 4px">Custom background ${S.tplBg[i-1]?"(active)":"(none)"}</div>${S.gallery.length?`<div style="display:flex;gap:4px;overflow-x:auto;padding-bottom:4px">${S.gallery.map((g,k)=>`<img src="${g}" style="width:48px;height:48px;aspect-ratio:1;border-radius:6px;cursor:pointer;flex:none" title="Use gallery photo ${k+1}" onclick="setBg(${i-1},S.gallery[${k}])">`).join("")}</div>`:`<div class="mu" style="font-size:12px">Add gallery photos below, or upload here.</div>`}<input type="file" accept="image/*" onchange="upBg(${i-1},this.files[0])" style="margin-top:6px">${S.tplBg[i-1]?`<button class="btn d" style="padding:3px 12px;margin-top:6px" onclick="setBg(${i-1},null)">Reset to default</button>`:""}</div>`).join("")}</div></div>`}
function srch(){const id=+(location.hash.split("?")[1]||0);$("#rl").innerHTML=rlist(S.comps.filter(c=>!id||c.id===id),$("#sq").value)}
const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},ssg=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},DEFH="240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9";
async function sha(t){try{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){return null}}
function login(){if(REMOTE&&OWNER===null)return`<h2>Admin</h2><div class="card mu">Checking access…</div>`;if(REMOTE&&!OWNER)return`<h2>Admin</h2><div class="card mu">The admin panel is private. Only the site owner can open it.</div>`;return `<h2>Admin Login</h2><div class="card"><input id="pw" type="password" placeholder="Admin password" onkeydown="if(event.key==='Enter')doLogin()"><br><br><button class="btn" onclick="doLogin()">Login</button></div>`}
async function doLogin(){const v=$("#pw").value;try{const r=await fetch("/api/data?login=1",{method:"POST",headers:{"x-admin-password":v}});if(r.ok){admin=true;try{sessionStorage.setItem("adm","1");sessionStorage.setItem("apw",v)}catch(e){}render()}else if(r.status===401)toast("Wrong password");else toast("Server not ready — check the database setup")}catch(e){toast("Cannot reach the server")}}
function lock(){ppClose();admin=false;try{sessionStorage.removeItem("adm");sessionStorage.removeItem("apw")}catch(e){}render()}

let TP=[];function tap5(e){const n=Date.now();TP=TP.filter(t=>n-t<3000);TP.push(n);if(TP.length>=5){TP=[];e.preventDefault();location.hash="admin"}}
// ===== ADMIN DASHBOARD LAYOUT (sidebar + top bar + one page per menu item) =====
// Replaces the old adminPanel(). All features / functions are kept; only the layout changed.
let ASEC="dash";let PEDIT=null;
const AICO={
dash:'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
teams:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
comp:'<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',
part:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 16 0v1"/>',
res:'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
sched:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
trophy:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
stars:'<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
gal:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
upd:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
tpl:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
site:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'
};
const ico=(k,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${AICO[k]||""}</svg>`;
const ASEC_MENU=[["dash","Dashboard"],["teams","Teams & Points"],["comp","Competitions"],["part","Participants"],["reg","Registration"],["res","Results"],["tpl","Templates"],["sched","Schedule"],["stars","Stars"],["gal","Gallery"],["site","Site Settings"],["upd","Site Updates"]];
function admSec(k){ppClose();ASEC=k;document.querySelectorAll(".ash-page").forEach(p=>p.hidden=p.dataset.p!==k);document.querySelectorAll(".ash-menu button").forEach(b=>b.classList.toggle("on",b.dataset.p===k));window.scrollTo(0,0)}
function admFilter(q){q=(q||"").trim().toLowerCase();document.querySelectorAll(".ash-menu button").forEach(b=>{b.hidden=!!q&&!b.dataset.l.toLowerCase().includes(q)})}
const admPg=(k,t,sub,h)=>`<section class="ash-page" data-p="${k}"${ASEC===k?"":" hidden"}><h2>${t}</h2><div class="mu ash-sub">${sub}</div>${h}</section>`;
function admStat(k,label,val,sub){return `<div class="ash-stat"><div class="ash-stat-h"><span>${label}</span><span class="ash-ic">${ico(k,16)}</span></div><b>${val}</b><small>${sub}</small></div>`}
function admBars(list){const m=Math.max(1,...list.map(x=>x.v));return list.length?list.map(x=>`<div class="ash-hb"><span>${esc(x.n)}</span><div><i style="width:${x.v/m*100}%"></i></div><b>${x.v}</b></div>`).join(""):'<div class="mu" style="font-size:13px">No data yet.</div>'}
function tlCard(){const lb=lbTable(standings());return `<div class="card"><div class="ash-card-h"><span style="display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:rgba(248,158,31,.12);border:1px solid rgba(248,158,31,.35)">${ico("trophy",18)}</span> Team Leaderboard</div><div class="mu" style="font-size:12px;margin-bottom:12px">Points from published results</div>${lb}</div>`}
let RLB=null;
const ordN=n=>["1st","2nd","3rd"][n-1]||n+"th";
function resRows(){const comps=pubList(),total=comps.length,n=RLB==null?total:Math.min(Math.max(0,RLB),total),used=comps.slice(0,n);const list=S.houses.map(h=>{let p=n>=total?(+h.b||0):0;used.forEach(c=>(c.res||[]).forEach(r=>{if(r.h===h.n)p+=(c.pts||S.pts)[r.pos-1]||0}));return {n:h.n,p}}).sort((a,b)=>b.p-a.p);let rank=0,prev=null;return list.map((h,i)=>{if(h.p!==prev){rank=i+1;prev=h.p}return {...h,rank}})}
function setRLB(v){RLB=Math.max(0,parseInt(v,10)||0);render()}
function resTable(rows){if(!rows.length)return '<div class="mu" style="font-size:13px">No teams yet.</div>';const md=["🥇","🥈","🥉"];return `<div style="max-height:380px;overflow-y:auto;border:1px solid var(--bd);border-radius:10px"><table style="width:100%;border-collapse:collapse"><thead><tr style="position:sticky;top:0;background:#111"><th style="text-align:left;padding:10px">Place</th><th style="text-align:left;padding:10px">Team</th><th style="text-align:right;padding:10px">Points</th></tr></thead><tbody>${rows.map(h=>`<tr style="border-top:1px solid var(--bd)"><td style="padding:10px;white-space:nowrap">${h.rank<=3?md[h.rank-1]+" ":""}<b>${ordN(h.rank)}</b></td><td style="padding:10px">${esc(h.n)}</td><td style="padding:10px;text-align:right;font-weight:700">${h.p}</td></tr>`).join("")}</tbody></table></div>`}
function resCard(){const rows=resRows(),total=pubList().length,n=RLB==null?total:Math.min(RLB,total);return `<div class="card"><div class="ash-card-h"><span style="display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:rgba(248,158,31,.12);border:1px solid rgba(248,158,31,.35)">${ico("trophy",18)}</span> Team Leaderboard</div><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin:12px 0"><label style="display:flex;align-items:center;gap:8px;border:1px solid #333;border-radius:10px;padding:6px 10px;font-size:14px">After <input type="number" min="0" max="${total}" step="1" value="${n}" style="width:70px;margin:0" aria-label="Number of published results" onchange="setRLB(this.value)"></label><div style="display:flex;gap:8px"><button class="btn s" onclick="lbPdf()">PDF</button><button class="btn s" onclick="lbCsv()">CSV</button></div></div><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:12px"><select style="width:auto"><option>Published Results</option></select><button class="btn" onclick="upd(this)">Publish Team Points</button></div>${resTable(rows)}</div>`}
function lbCsv(){const rows=[["Place","Team","Points"],...resRows().map(h=>[ordN(h.rank),h.n,h.p])];const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download="team-leaderboard.csv";a.click()}
function lbPdf(){const w=window.open("","_blank");if(!w){alert("Allow pop-ups to save the PDF");return}w.document.write(`<html><head><title>Team Leaderboard</title><style>body{font-family:sans-serif;padding:24px}table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #ccc;padding:8px;text-align:left}td.r,th.r{text-align:right}</style></head><body><h2>Team Leaderboard</h2><table><tr><th>Place</th><th>Team</th><th class="r">Points</th></tr>${resRows().map(h=>`<tr><td>${ordN(h.rank)}</td><td>${esc(h.n)}</td><td class="r">${h.p}</td></tr>`).join("")}</table></body></html>`);w.document.close();w.focus();w.print()}
function admDash(){
 const s=S,comps=s.comps||[],parts=s.parts||[],houses=s.houses||[],pub=comps.filter(c=>c.pub).length,pend=comps.length-pub,st=standings();
 const byTeam=houses.map(h=>({n:h.n,v:parts.filter(p=>p.h===h.n).length})).sort((a,b)=>b.v-a.v);
 const cm={};parts.forEach(p=>{const k=(p.k||"").trim()||"No class";cm[k]=(cm[k]||0)+1});
 const byCls=Object.entries(cm).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([n,v])=>({n,v}));
 const lb=lbTable(st);
 return `<div class="ash-dash"><div>
  <div class="ash-stats">${admStat("part","PARTICIPANTS",parts.length,"Registered")}${admStat("comp","COMPETITIONS",comps.length,pub+" published / "+pend+" pending")}${admStat("teams","TEAMS",houses.length,"Participating")}${admStat("res","RESULTS PUBLISHED",pub,"Official results")}${admStat("sched","SCHEDULE DAYS",(s.sched||[]).length,"Date headings")}${admStat("gal","GALLERY",(s.gallery||[]).length,"Photos")}</div>
  <div class="ash-charts"><div class="card"><div class="ash-card-h">${ico("teams",18)} Participants by Team</div>${admBars(byTeam)}</div><div class="card"><div class="ash-card-h">${ico("part",18)} Participants by Class</div>${admBars(byCls)}</div></div>
 </div>
 ${tlCard()}</div>
 <div class="card mu" style="font-size:13px">Every add, remove or edit is staged first. Press <b>Update site</b> at the top to publish everything. Visitors' phones refresh by themselves within a few seconds.</div>`;
}
function teamsCard(){const s=S;s.houses=s.houses||[];return `<div class="card"><b>Teams</b> <span class="mu">(manually edit the current total points for each team)</span><div class="tbl"><table><tr><th>TEAM</th><th>CURRENT POINTS</th><th></th></tr>${s.houses.map((h,i)=>`<tr><td><input value="${esc(h.n)}" data-a="hn" data-i="${i}"></td><td><input type="number" min="0" step="1" style="width:110px" value="${standings().find(x=>x.n===h.n)?.p||0}" data-orig="${standings().find(x=>x.n===h.n)?.p||0}" data-a="hc" data-i="${i}" aria-label="Current points for ${esc(h.n)}"></td><td><button class="btn d" onclick="S.houses.splice(${i},1);save();render()">×</button></td></tr>`).join("")}</table></div><div style="margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn" onclick="confirmPoints()">✓ Confirm Team Points</button><span class="mu" style="font-size:12px">Confirm the edited totals before publishing.</span></div><br><br>
<div class="row"><input id="hn" placeholder="New team name"><button class="btn" onclick="if($('#hn').value){S.houses.push({n:$('#hn').value,b:0});save();render()}">Add team</button></div></div>`}
/* ===== Bulk add competitions (Excel / CSV or paste): Competition | Type ===== */
function compBulkCard(){return `<div class="card" style="margin-top:12px"><b>Bulk add competitions</b> <span class="mu">(Excel / CSV or paste)</span><div class="mu" style="font-size:13px;margin:6px 0 10px">Columns: Competition | Type. Type must be Individual or Group. Paste rows from Excel, or upload an .xlsx / .csv file. Competitions whose name already exists are skipped.</div><textarea id="cbk" rows="4" placeholder="Qiraath	Individual"></textarea><br><br><div class="row" style="align-items:center"><button class="btn" onclick="cBulk()">Import pasted rows</button><input type="file" accept=".xlsx,.xls,.csv" onchange="cBulkFile(this.files[0]);this.value=''"></div></div>`}
function cImport(rows){
  rows=rows.map(a=>a.map(x=>String(x==null?"":x).trim())).filter(a=>a.some(Boolean));
  if(rows.length&&/^comp/i.test(rows[0][0]||""))rows.shift();
  let add=0,bad=0,dup=0,id=Date.now();
  rows.forEach(a=>{
    const name=a[0]||"",t=(a[1]||"").toLowerCase();
    if(!name)return;
    const type=t==="individual"?"Individual":t==="group"?"Group":"";
    if(!type){bad++;return}
    if(S.comps.some(c=>c.name.toLowerCase()===name.toLowerCase())){dup++;return}
    S.comps.push({id:id++,type,name,res:[]});add++;
  });
  if(!add&&!dup&&!bad)return toast("No competitions found");
  save();render();
  toast(add+" competitions added"+(dup?", "+dup+" already exist":"")+(bad?", "+bad+" skipped (Type must be Individual or Group)":"")+" — press Update site to publish");
}
function cBulk(){cImport(($("#cbk").value||"").split(/\r?\n/).filter(l=>l.trim()).map(l=>l.split(/\t|,/)))}
function cBulkFile(f){
  if(!f)return;
  if(!window.XLSX)return toast("Spreadsheet reader not loaded (needs internet)");
  const r=new FileReader();
  r.onload=()=>{try{const wb=XLSX.read(r.result,{type:"array"});cImport(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:"",raw:false}))}catch(e){toast("Could not read that file")}};
  r.readAsArrayBuffer(f);
}
function addCompCard(){return `<div class="card"><b>Add competition</b><br><br><div class="row"><select id="ct"><option>Individual</option><option>Group</option></select><input id="cn" placeholder="Competition name"><button class="btn" onclick="addC()">Add</button></div></div>`}

// ===== Competitions list (admin): Individual & Group sections, Edit + Delete =====
let CEDIT=null;
function compManageCard(){
  const comps=S.comps||[];
  const ind=comps.filter(c=>c.type!=="Group"), grp=comps.filter(c=>c.type==="Group");
  const sec=(title,list)=>`<div style="margin-top:18px"><b>${title}</b> <span class="mu">(${list.length})</span></div>`+(list.length?list.map(compRow).join(""):`<div class="mu" style="font-size:13px;margin:8px 0">No ${title.toLowerCase()} competitions yet.</div>`);
  return `<div class="card"><b>All competitions</b> <span class="mu">(${comps.length})</span>${sec("Individual",ind)}${sec("Group",grp)}</div>`;
}
function compRow(c){
  if(CEDIT===c.id){
    return `<div class="card" style="margin-top:10px;background:var(--bg)"><div class="row"><input value="${esc(c.name)}" placeholder="Competition name" data-a="cn" data-i="${c.id}" oninput="cSync(${c.id},'cn',this.value)" style="font-weight:700"><select style="width:auto" data-a="ct" data-i="${c.id}" onchange="cSync(${c.id},'ct',this.value)"><option ${c.type==="Group"?"":"selected"}>Individual</option><option ${c.type==="Group"?"selected":""}>Group</option></select></div><div class="row" style="margin-top:8px"><input value="${esc((c.pts||[]).join(","))}" placeholder="Marks (blank = default)" title="Custom marks for this competition, e.g. 10,7,5. Blank = default" data-a="cp" data-i="${c.id}" oninput="cSync(${c.id},'cp',this.value)"></div><div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn" onclick="CEDIT=null;render()">Done</button><button class="btn d" onclick="cf(this,()=>delComp(${c.id}))">Delete</button></div></div>`;
  }
  const st=c.pub?'<span class="pb">Published</span>':'<span class="mu" style="font-size:12px">Pending</span>';
  return `<div class="row" style="margin-top:10px;align-items:center;justify-content:space-between"><div><b>${esc(c.name)}</b> <span class="mu" style="font-size:12px">· Marks: ${(c.pts||S.pts).join(", ")}${c.pts?"":" (default)"} · ${(c.res||[]).length} result(s)</span> ${st}</div><div style="display:flex;gap:8px"><button class="btn s" style="padding:4px 14px" onclick="CEDIT=${c.id};render()">Edit</button><button class="btn d" style="padding:4px 14px" onclick="cf(this,()=>delComp(${c.id}))">Delete</button></div></div>`;
}
function cSync(id,key,v){
  AP[key](String(id),undefined,v);
  document.querySelectorAll(`#app [data-a="${key}"][data-i="${id}"]`).forEach(el=>{if(el.value!==String(v))el.value=v});
  save();
}
function delComp(id){
  const c=S.comps.find(x=>x.id===id);if(!c)return;
  S.comps=S.comps.filter(x=>x.id!==id);
  S.parts.forEach(p=>{p.comps=(p.comps||[]).filter(x=>x!==id)});S.gparts=(S.gparts||[]).filter(x=>x.c!==id);
  {const pth=imgPath(c.poster);if(pth)PD.push(pth)}
  if(CEDIT===id)CEDIT=null;
  save();render();toast("Competition deleted — press Update site to publish");
}
// ===== end Competitions list =====
function compListCard(){const s=S;s.comps=s.comps||[];return `<div class="card"><b>Competitions & results</b>${s.comps.map(c=>`<div style="margin-top:12px"><input style="width:200px;font-weight:700" value="${esc(c.name)}" data-a="cn" data-i="${c.id}"> <input style="width:130px" value="${(c.pts||[]).join(",")}" placeholder="Marks (default)" title="Custom marks for this competition, e.g. 10,7,5. Blank = default" data-a="cp" data-i="${c.id}"> <select style="width:auto" title="Group competitions are not counted in Stars of Fine Arts" data-a="ct" data-i="${c.id}" onchange="applyAll();save();render()"><option ${c.type==="Group"?"":"selected"}>Individual</option><option ${c.type==="Group"?"selected":""}>Group</option></select> <button class="btn d" style="padding:2px 10px" onclick="cf(this,()=>{S.comps=S.comps.filter(x=>x.id!==${c.id});save();render()})">Delete</button>${c.poster?` <button class="btn s" style="padding:2px 10px" onclick="delete S.comps.find(x=>x.id===${c.id}).poster;save();render()">remove poster</button>`:""}${c.res.map((r,i)=>`<div style="margin-top:6px">${r.pos}. <input style="width:180px" value="${esc(r.name)}" data-a="rn" data-i="${c.id}" data-j="${i}"> • <input style="width:100px" placeholder="Class" value="${esc(resK(r))}" data-a="rk" data-i="${c.id}" data-j="${i}"> • <select style="width:auto" data-a="rh" data-i="${c.id}" data-j="${i}">${hsel(r.h)}</select> <button class="btn d" style="padding:2px 10px" onclick="S.comps.find(x=>x.id===${c.id}).res.splice(${i},1);save();render()">remove</button></div>`).join("")}</div>`).join("")}</div>`}
function galCard(){const s=S;s.gallery=s.gallery||[];return `<div class="card"><b>Gallery upload</b><br><br><input type="file" accept="image/*" multiple onchange="up(this.files)">${s.gallery.length?`<div class="grid" style="margin-top:12px">${s.gallery.map((g,i)=>`<div><img src="${g}"><button class="btn d" style="width:100%;margin-top:4px" onclick="delG(${i})">Delete</button></div>`).join("")}</div>`:""}</div>`}
function resetCard(){return `<div class="card"><button class="btn d" onclick="cf(this,()=>{fresh();save();[0,1,2].forEach(loadBg);loadLogo();render()})">Reset all data</button></div>`}
/* ===== Registration page: register participants to competitions (Individual / Group) ===== */
let RG={sub:"ind",comp:"",rows:[""],teams:[""]};
Object.assign(AICO,{reg:'<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'});
const rgFindP=n=>{const v=String(n||"").trim().toLowerCase();return v?S.parts.find(p=>p.n.toLowerCase()===v):null};
function rgSub(v){RG={sub:v,comp:"",rows:[""],teams:[""]};render()}
function rgInfoHtml(p,name){
  if(p)return `<span class="pp-chp">${esc(p.k||"—")}</span><span class="pp-chp">${esc(p.h||"—")}</span>`;
  return String(name||"").trim()?`<span class="mu" style="font-size:13px">Not in Participants</span>`:`<span class="mu" style="font-size:13px">Class &amp; team fill in automatically</span>`;
}
function rgRowHtml(i){
  const g=RG.sub==="grp",v=RG.rows[i]||"",p=g?rgFindP(v):null;
  const name=`<input ${g?"":'list="rg-dl"'} class="rg-name" value="${esc(v)}" placeholder="${g?"Type participant name":"Choose participant name"}" oninput="rgName(${i},this.value)" aria-label="Participant name">`;
  const teamSel=`<select class="rg-team" aria-label="Team" onchange="RG.teams[${i}]=this.value" ${p?"disabled":""}><option value="">Select Team</option>${S.houses.map(h=>{const sel=(p?p.h:RG.teams[i])===h.n;return `<option value="${esc(h.n)}"${sel?" selected":""}>${esc(h.n)}</option>`}).join("")}</select>`;
  const mid=g?teamSel:`<div class="rg-info">${rgInfoHtml(p,v)}</div>`;
  return `<div class="rg-row" data-rg="${i}">${name}${mid}<button type="button" class="btn d rg-rm" onclick="rgDel(${i})" aria-label="Remove row">×</button></div>`;
}
function rgName(i,v){
  RG.rows[i]=v;
  const row=document.querySelector(`.rg-row[data-rg="${i}"]`);if(!row)return;
  const p=rgFindP(v);
  if(RG.sub==="grp"){const sel=row.querySelector(".rg-team");if(p){sel.value=p.h||"";sel.disabled=true}else{sel.disabled=false;sel.value=RG.teams[i]||""}}
  else{const info=row.querySelector(".rg-info");if(info)info.innerHTML=rgInfoHtml(p,v)}
}
function rgAdd(){RG.rows.push("");RG.teams.push("");render()}
function rgDel(i){
  if(RG.rows.length<=1){RG.rows=[""];RG.teams=[""]}else{RG.rows.splice(i,1);RG.teams.splice(i,1)}
  render();
}
function regSection(){
  const g=RG.sub==="grp",list=g?grpComps():indComps();
  const tabs=`<div class="rg-tabs" role="tablist"><button type="button" class="${g?"":"on"}" onclick="rgSub('ind')">Individual</button><button type="button" class="${g?"on":""}" onclick="rgSub('grp')">Group</button></div>`;
  const comp=`<div class="card"><label class="pp-l" for="rg-c">Competition</label>${list.length
    ?`<select id="rg-c" onchange="RG.comp=this.value"><option value="">Choose Competition</option>${list.map(c=>`<option value="${c.id}"${String(c.id)===String(RG.comp)?" selected":""}>${esc(c.name)}</option>`).join("")}</select>`
    :`<div class="mu pp-hint">No ${g?"Group":"Individual"} competitions yet. Create one on the Competitions page.</div>`}</div>`;
  const body=`<div class="card" style="margin-top:12px"><div class="pp-l">${g?"Participants (team is chosen automatically)":"Participants (class and team are chosen automatically)"}</div><div class="rg-list">${RG.rows.map((_,i)=>rgRowHtml(i)).join("")}</div><div class="rg-acts"><button type="button" class="btn s" onclick="rgAdd()">${ico("plus",16)} Add another participant</button><button type="button" class="btn" onclick="rgSave()">Register</button></div></div>`;
  const dl=g?"":`<datalist id="rg-dl">${S.parts.map(p=>`<option value="${esc(p.n)}"></option>`).join("")}</datalist>`;
  return `<section class="ash-page" data-p="reg"${ASEC==="reg"?"":" hidden"}><h2>Registration</h2><div class="mu ash-sub">Register participants for competitions</div>${tabs}${comp}${body}${dl}</section>`;
}
function rgSave(){
  const g=RG.sub==="grp",cid=+RG.comp;
  const c=S.comps.find(x=>x.id===cid);
  if(!c)return toast("Choose a competition");
  if((c.type==="Group")!==g)return toast(g?"Choose a Group competition":"Choose an Individual competition");
  const seen=new Set(),items=[],errs=[];
  RG.rows.forEach((raw,i)=>{
    const n=String(raw||"").trim();if(!n)return;
    const key=n.toLowerCase();
    if(seen.has(key)){errs.push("“"+n+"” is listed twice");return}
    seen.add(key);
    const p=rgFindP(n);
    if(g){const h=p?p.h:RG.teams[i];if(!h)errs.push("Select a team for “"+n+"”");else items.push({n:p?p.n:n,h})}
    else{if(!p)errs.push("“"+n+"” is not in Participants yet");else items.push({p})}
  });
  if(errs.length)return toast(errs.join(" • "));
  if(!items.length)return toast("Add at least one participant");
  let added=0,skipped=0;
  if(g){
    S.gparts=S.gparts||[];
    items.forEach(it=>{
      if(S.gparts.some(x=>x.c===cid&&x.n.toLowerCase()===it.n.toLowerCase())){skipped++;return}
      S.gparts.push({n:it.n,c:cid,h:it.h});added++;
    });
  }else{
    items.forEach(({p})=>{
      p.comps=p.comps||[];
      if(p.comps.includes(cid)){skipped++;return}
      p.comps.push(cid);added++;
    });
  }
  RG.rows=[""];RG.teams=[""];
  save();render();
  toast(added+" registered to "+c.name+(skipped?", "+skipped+" already registered":"")+" — press Update site to publish");
}
function adminPanel(){const s=S;
 const menu=ASEC_MENU.map(([k,l])=>`<button type="button" data-p="${k}" data-l="${l}" class="${ASEC===k?"on":""}" onclick="admSec('${k}')">${ico(k)}<span>${l}</span></button>`).join("");
 return `<div class="ash-shell">
<aside class="ash-side"><div class="ash-brand">${s.set.logo?`<img src="${s.set.logo}" alt="">`:""}<b>${esc(s.set.name)}</b></div><div class="ash-lbl">MENU</div><div class="ash-menu">${menu}</div></aside>
<div class="ash-main">
<header class="ash-top"><input class="ash-search" type="search" placeholder="Search menu…" oninput="admFilter(this.value)" aria-label="Search menu"><button id="ub" class="btn" onclick="upd(this)">${DIRTY?"→ Update site":"Update site"}</button><div class="ash-user"><span>Admin</span><button class="btn s" onclick="lock()">Lock</button></div></header>
<div class="ash-body">
${admPg("dash","Dashboard","Real-time operations dashboard – manage teams, competitions, results and the site",admDash())}
${admPg("teams","Teams & Points","Edit each team's total points, add or remove teams",teamsCard())}
${admPg("comp","Competitions","Create, edit and delete competitions",addCompCard()+compBulkCard()+compManageCard())}
${partsSection()}
${regSection()}
${admPg("res","Results","Publish results and edit competition results",`<div class="ash-dash"><div>${pubCard()+compListCard()}</div><div>${resCard()}</div></div>`)}
${admPg("tpl","Templates","Set the poster templates shown to visitors on Results",tplCard())}
${admPg("sched","Schedule","Upload or edit the OFF STAGE and ON STAGE schedules",schedCard()+onCard())}
${admPg("stars","Stars","Choose whether the top participants are shown to the public",starsCard())}
${admPg("gal","Gallery","Upload and manage festival photos",galCard())}
${admPg("site","Site Settings","Names, logo, marks and data reset",settCard()+markCard()+resetCard())}
${admPg("upd","Site Updates","Breaking news bar and the moving PNG strip on the home page",newsCard()+slideCard())}
</div></div></div>`}

function ren(i,v){const o=S.houses[i].n;S.houses[i].n=v;S.comps.forEach(c=>c.res.forEach(r=>{if(r.h===o)r.h=v}));S.parts.forEach(p=>{if(p.h===o)p.h=v});save()}
function addC(){if(!$("#cn").value)return;S.comps.push({id:Date.now(),type:$("#ct").value,name:$("#cn").value,res:[]});save();render()}
let upP=null;
const hopts=()=>S.houses.map(h=>`<option>${esc(h.n)}</option>`).join("");
function usedNames(){return [...document.querySelectorAll("#rws .pn")].map(x=>x.value.trim().toLowerCase()).filter(Boolean)}
function plopts(live){const id=$("#rc")?$("#rc").value:(S.comps.filter(c=>!c.pub)[0]||{}).id;const cmp=S.comps.find(c=>c.id===+id);let l;if(cmp&&cmp.type==="Group"){l=(S.gparts||[]).filter(g=>g.c===+id).map(g=>({n:g.n,k:"",h:g.h}))}else{l=S.parts.filter(p=>p.comps.includes(+id));if(!l.length)l=S.parts}if(live){const u=usedNames();l=l.filter(p=>!u.includes(p.n.toLowerCase()))}return l.map(p=>`<option value="${esc(p.n)}">${esc(p.k?p.k+" • "+p.h:p.h)}</option>`).join("")}
let GRP=false;function grpUI(){const c=S.comps.find(x=>x.id==($("#rc")||{}).value);GRP=!!c&&c.type==="Group";document.querySelectorAll("#rws .pn").forEach(e=>e.placeholder=GRP?"Group / participant name":"Participant name (type or pick)");document.querySelectorAll("#rws .pk").forEach(e=>{e.placeholder=GRP?"Class(es) e.g. BCA 2, BA 1":"Class";e.style.flex="0 0 "+(GRP?190:110)+"px"})}
const rowHtml=n=>`<div class="row pr" style="margin-bottom:8px"><input type="number" class="pp" value="${n}" style="flex:0 0 70px;min-width:70px" title="Position"><input class="pn" list="pl" placeholder="${GRP?"Group / participant name":"Participant name (type or pick)"}" onchange="pick(this)"><input class="pk" placeholder="${GRP?"Class(es) e.g. BCA 2, BA 1":"Class"}" style="flex:0 0 ${GRP?190:110}px;min-width:90px"><select class="ph">${hopts()}</select></div>`;
function pubCard(){const f0=S.comps.filter(c=>!c.pub)[0];GRP=!!f0&&f0.type==="Group";return `<div class="card"><b>Publish results</b> <span class="mu">(marks follow the Mark format; add as many positions as needed)</span><br><br><select id="rc" onchange="$('#pl').innerHTML=plopts(true);grpUI()">${S.comps.filter(c=>!c.pub).map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select><datalist id="pl">${plopts()}</datalist><br><br><div id="rws">${[1,2,3].map(rowHtml).join("")}</div><button class="btn s" onclick="addRow()">+ Add position</button><br><br><b>Result poster</b> <span class="mu">(optional)</span><br><br><input type="file" accept="image/*" onchange="pp(this.files[0])"><br><br><button class="btn" onclick="addR()">Publish</button></div>`}
function addRow(){const r=$("#rws");r.insertAdjacentHTML("beforeend",rowHtml(r.children.length+1));grpUI()}
function pick(el){const v=el.value.trim().toLowerCase();if(v&&[...document.querySelectorAll("#rws .pn")].some(x=>x!==el&&x.value.trim().toLowerCase()===v)){alert("This participant already has a position in this competition. One participant can take only one position.");el.value="";$("#pl").innerHTML=plopts(true);return}const cid=+($("#rc")?$("#rc").value:0);const cmp=S.comps.find(c=>c.id===cid);const isG=!!cmp&&cmp.type==="Group";const p=isG?(S.gparts||[]).find(g=>g.c===cid&&g.n.toLowerCase()===el.value.trim().toLowerCase()):S.parts.find(x=>x.n.toLowerCase()===el.value.trim().toLowerCase());if(p){const w=el.closest(".pr");w.querySelector(".ph").value=p.h;w.querySelector(".pk").value=isG?"":(p.k||"")}$("#pl").innerHTML=plopts(true)}
function pp(f){if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1000/im.width),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);upP=c.toDataURL("image/jpeg",.75)};im.src=r.result};r.readAsDataURL(f)}
function addR(){const c=S.comps.find(x=>x.id==$("#rc").value);if(!c)return;if(c.pub)return alert("Results for this competition are already published.");const seen=new Set();for(const x of document.querySelectorAll(".pn")){const k=x.value.trim().toLowerCase();if(!k)continue;if(seen.has(k))return alert("\""+x.value.trim()+"\" is added more than once. One participant can take only one position.");seen.add(k)}let n=0;document.querySelectorAll(".pr").forEach(r=>{const nm=r.querySelector(".pn").value.trim();if(!nm)return;c.res.push({pos:+r.querySelector(".pp").value||1,name:nm,h:r.querySelector(".ph").value,k:r.querySelector(".pk").value.trim()});n++});if(upP){c.poster=upP;upP=null;n++}if(!n)return alert("Nothing to publish");if(!c.pub)c.pub=Date.now();save();render()}
// ===== Participants: Individual / Group split =====
let PSUB="ind";
const grpComps=()=>S.comps.filter(c=>c.type==="Group");
const indComps=()=>S.comps.filter(c=>c.type!=="Group");
// ===== Participants page: table + "New Participant" drawer =====
let PQ="",PFY="",PFT="",PLIM=50,PM=null;
const YEARS=["1st Year","2nd Year","3rd Year"];
const YC={
"1st Year":["Bcom Finance","B.A. English","B.A. Economics","B.A. Sociology","Bcom Taxation","BBA","Bcom CA","M.Sc. Chemistry","B.Sc. Psychology","M.Sc. Psychology","BCA","B.Sc. CS","B.Sc. Microbiology","B.Sc. Chemistry","BSW","B.Sc. AI"],
"2nd Year":["Bcom Finance","B.A. English","M.A. English","B.A. Economics","B.A. Sociology","Bcom Taxation","BBA","Bcom CA","M.Sc. Chemistry","B.Sc. Psychology","M.Sc. Psychology","BCA","B.Sc. CS","B.Sc. Microbiology","M.Com","B.Sc. Chemistry","B.Sc. Physics","B.Sc. AI"],
"3rd Year":["Bcom Finance","B.A. English","B.A. Economics","B.A. Sociology","Bcom Taxation","BBA","Bcom CA","B.Sc. Psychology","BCA","B.Sc. CS","B.Sc. Microbiology","B.Sc. Physics"]
};
Object.assign(AICO,{
search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
dots:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
x:'<path d="M18 6L6 18M6 6l12 12"/>',
upload:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
trash:'<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>'
});
const ppInit=n=>String(n||"?").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase()||"?";
/* split a stored participant into {y,c}; works for old rows whose class text is already "3rd Year BCA" */
function ppParse(p){
  if(p.y&&p.c)return{y:p.y,c:p.c};
  const k=String(p.k||"");
  for(const y of YEARS)if(k.startsWith(y+" ")){const c=k.slice(y.length+1);if((YC[y]||[]).includes(c))return{y,c}}
  return{y:"",c:""};
}
const ppComps=p=>(p.comps||[]).map(id=>(S.comps.find(c=>c.id===id)||{}).name).filter(Boolean).join(", ");
/* combined one-line view: "Basil, 2nd Year Bcom - Essay Writing, Poem Making" */
const ppSummary=p=>`${p.n}, ${p.k||""}`+(ppComps(p)?` - ${ppComps(p)}`:"");
function ppList(){
  const q=PQ.trim().toLowerCase();
  return S.parts.map((p,i)=>({p,i}))
    .filter(({p})=>(!PFY||String(p.k||"").startsWith(PFY+" "))&&(!PFT||p.h===PFT)&&(!q||[p.n,p.k,p.h,ppComps(p)].some(v=>String(v||"").toLowerCase().includes(q))));
}
const ppAvatar=p=>p.img?`<img class="pp-av" src="${esc(p.img)}" alt="">`:`<span class="pp-av" aria-hidden="true">${esc(ppInit(p.n))}</span>`;
function ppRows(){
  if(!S.parts.length)return `<tr><td colspan="5" class="pp-empty">No participants yet. Press <b>New Participant</b> to add one, or <b>Import</b> an Excel sheet.</td></tr>`;
  const L=ppList();
  if(!L.length)return `<tr><td colspan="5" class="pp-empty">No participants match your search or filters.</td></tr>`;
  return L.slice(0,PLIM).map(({p,i})=>`<tr><td><div class="pp-nm">${ppAvatar(p)}<b>${esc(p.n)}</b></div></td><td>${esc(p.k||"—")}</td><td>${esc(p.h||"—")}</td><td class="pp-c-g pp-cmp">${esc(ppComps(p)||"—")}</td><td class="pp-c-m"><button type="button" class="pp-dots" aria-label="Actions for ${esc(p.n)}" aria-haspopup="menu" onclick="ppMenu(event,${i})">${ico("dots",18)}</button></td></tr>`).join("")
    +(L.length>PLIM?`<tr><td colspan="5" class="pp-more"><button type="button" class="btn s" onclick="PLIM+=50;ppRefresh()">Show more (${L.length-PLIM} left)</button></td></tr>`:"");
}
function ppCount(){const n=ppList().length,t=S.parts.length;return `Showing ${Math.min(n,PLIM)} of ${n} participant${n===1?"":"s"}${n!==t?" (filtered from "+t+")":""}`}
function ppRefresh(){const b=$("#pp-tb");if(b)b.innerHTML=ppRows();const c=$("#pp-cnt");if(c)c.textContent=ppCount()}
function ppTable(){
  const so=(list,v,all)=>`<option value="">${all}</option>`+list.map(x=>`<option value="${esc(x)}"${x===v?" selected":""}>${esc(x)}</option>`).join("");
  return `<div class="pp-bar"><div class="pp-sbox">${ico("search",16)}<input type="search" id="pp-q" value="${esc(PQ)}" placeholder="Search participants…" aria-label="Search participants" oninput="PQ=this.value;PLIM=50;ppRefresh()"></div>
<div class="pp-fl"><select aria-label="Filter by year" onchange="PFY=this.value;PLIM=50;ppRefresh()">${so(YEARS,PFY,"All Years")}</select><select aria-label="Filter by team" onchange="PFT=this.value;PLIM=50;ppRefresh()">${so(S.houses.map(h=>h.n),PFT,"All Teams")}</select></div></div>
<div class="pp-tw"><div class="tbl"><table class="pp-t"><thead><tr><th>Name</th><th>Class</th><th>Team</th><th class="pp-c-g">Competitions</th><th><span class="sr">Actions</span></th></tr></thead><tbody id="pp-tb">${ppRows()}</tbody></table></div><div class="pp-foot" id="pp-cnt">${ppCount()}</div></div>`;
}
function partsSection(){
  const g=PSUB==="grp";
  const head=`<div class="pp-head"><div><h2>${g?"Group Participants":"Participants"}</h2><div class="mu ash-sub">${g?"Manage groups and their competitions":"Manage registrations"}</div></div><div class="pp-act">${g?`<button type="button" class="btn s" onclick="PSUB='ind';render()">← Participants</button><button type="button" class="btn s" onclick="gImportModal()">${ico("upload",16)} Import</button><button type="button" class="btn" onclick="gOpen()">${ico("plus",16)} New Group</button>`:`<button type="button" class="btn s" onclick="ppImport()">${ico("upload",16)} Import</button><button type="button" class="btn s" onclick="PSUB='grp';render()">Groups</button><button type="button" class="btn" onclick="ppOpen()">${ico("plus",16)} New Participant</button>`}</div></div>`;
  return `<section class="ash-page" data-p="part"${ASEC==="part"?"":" hidden"}>${head}${g?gTable():importCard()+ppTable()}</section>`;
}

/* ---------- drawer ---------- */
function ppOpen(i){
  const p=i==null?null:S.parts[i];
  PM=p?{i,ed:true,h:p.h||"",name:p.n,...ppParse(p),comps:[...(p.comps||[])],img:p.img||"",old:p.img||"",man:true,mem:null}
      :{i:null,ed:false,h:"",name:"",y:"",c:"",comps:[],img:"",old:"",man:false,mem:null};
  ppMenuX();ppDrawer();
}
function ppReset(){Object.assign(PM,{i:null,mem:null,name:"",y:"",c:"",comps:[],img:"",old:""})}
function ppTeam(v){PM.h=v;if(PM.mem!=null)ppReset();ppDrawer()}
const ppAllC=()=>[...new Set(YEARS.flatMap(y=>YC[y]))];
const ppYearsFor=c=>YEARS.filter(y=>YC[y].includes(c));
function ppClass(c){PM.c=c;if(c){const ys=ppYearsFor(c);if(!ys.includes(PM.y))PM.y=ys.length===1?ys[0]:""}ppDrawer()}
function ppYear(v){PM.y=v;if(!(YC[v]||[]).includes(PM.c))PM.c="";ppDrawer()}
function ppMan(on){if(on&&PM.mem!=null)ppReset();PM.man=on;ppDrawer()}
function ppUnpick(){ppReset();ppDrawer()}
function ppComp(id,on){PM.comps=PM.comps.filter(x=>x!==id);if(on)PM.comps.push(id);ppDrawer()}
function ppMem(q){
  const l=$("#pp-cbl");if(!l||!PM)return;
  if(!PM.h){l.innerHTML='<div class="pp-cbe">Select a team first.</div>';l.hidden=false;return}
  q=(q||"").trim().toLowerCase();
  const L=S.parts.map((p,i)=>({p,i})).filter(({p})=>p.h===PM.h&&!ppParse(p).y&&(!q||p.n.toLowerCase().includes(q)||String(p.k||"").toLowerCase().includes(q))).slice(0,30);
  l.innerHTML=L.length?L.map(({p,i})=>`<button type="button" onmousedown="event.preventDefault();ppPick(${i})"><b>${esc(p.n)}</b>${p.k?`<small>${esc(p.k)}</small>`:""}</button>`).join(""):'<div class="pp-cbe">No members in this team without a year and class. Tick “Participant not listed” to add someone new.</div>';
  l.hidden=false;
}
function ppPick(i){
  const p=S.parts[i];if(!p||!PM)return;
  Object.assign(PM,{i,mem:i,name:p.n,...ppParse(p),comps:[...(p.comps||[])],img:p.img||"",old:p.img||""});
  ppDrawer();
}
function ppDrawer(){
  const m=PM;if(!m)return;
  let el=$("#pdr"),first=false;
  if(!el||el.dataset.k!=="d"){
    if(el)el.remove();
    el=document.createElement("div");el.id="pdr";el.dataset.k="d";el.className="pp-ov";
    el.addEventListener("mousedown",e=>{if(e.target===el)ppClose()});
    document.body.appendChild(el);document.body.style.overflow="hidden";first=true;
  }
  const sc=el.querySelector(".pp-bd"),top=sc?sc.scrollTop:0;
  const opt=(list,v,ph)=>`<option value="">${ph}</option>`+list.map(x=>`<option value="${esc(x)}"${x===v?" selected":""}>${esc(x)}</option>`).join("");
  const showName=m.ed||m.man||m.mem!=null;
  const member=m.ed||m.man?"":`<label class="pp-l" for="pp-mq">Member</label>`+(m.mem!=null
    ?`<div class="pp-chip"><span><b>${esc(m.name)}</b></span><button type="button" class="pp-x sm" aria-label="Clear member" onclick="ppUnpick()">${ico("x",14)}</button></div>`
    :`<div class="pp-cb"><input id="pp-mq" type="text" autocomplete="off" placeholder="Search and select a member" oninput="ppMem(this.value)" onfocus="ppMem(this.value)"><div class="pp-cbl" id="pp-cbl" hidden></div></div><div class="mu pp-hint">Members imported from Excel that don’t have a year and class yet.</div>`);
  const manual=m.ed?"":`<label class="pp-chk"><input type="checkbox"${m.man?" checked":""} onchange="ppMan(this.checked)"> Participant not listed? Enter manually</label>`;
  const nm=showName?`<label class="pp-l" for="pp-n">Name</label><input id="pp-n" value="${esc(m.name)}" maxlength="80" placeholder="Full name" oninput="PM.name=this.value">`:"";
  const cl=m.y?YC[m.y]:ppAllC(),yl=m.c?ppYearsFor(m.c):YEARS;
  const cls=`<label class="pp-l" for="pp-y">Year</label><select id="pp-y" onchange="ppYear(this.value)">${opt(yl,m.y,"Select Year")}</select><label class="pp-l" for="pp-c">Class</label><select id="pp-c" onchange="ppClass(this.value)">${opt(cl,m.c,"Select Class")}</select>`;
  const ic=indComps();
  const comps=`<div class="pp-l">Competitions <span class="mu" style="font-weight:400;text-transform:none">(optional)</span></div>`+(ic.length?`<div class="pp-cs">${ic.map(c=>`<label><input type="checkbox"${m.comps.includes(c.id)?" checked":""} onchange="ppComp(${c.id},this.checked)"> ${esc(c.name)}</label>`).join("")}</div>`:`<div class="mu pp-hint">No Individual competitions yet. You can still save this participant now and add competitions later.</div>`);
  const nmT=(m.name||"").trim();
  const ex=!m.ed&&showName&&nmT&&m.y&&m.c?S.parts.find(p=>p.n.toLowerCase()===nmT.toLowerCase()&&p.h===m.h&&(ppParse(p).y===m.y&&ppParse(p).c===m.c)):null;
  const prev=ex?`<div class="pp-l">Will be saved as one participant</div><div class="mu pp-hint" style="color:var(--tx)"><b>${esc(ppSummary({n:ex.n,k:ex.k,comps:[...new Set([...(ex.comps||[]),...m.comps])]}))}</b></div>`:"";
  el.innerHTML=`<aside class="pp-dr${first?" in":""}" role="dialog" aria-modal="true" aria-labelledby="pp-ttl"><header><h3 id="pp-ttl">${m.ed?"Edit Participant":"New Participant"}</h3><button type="button" class="pp-x" aria-label="Close" onclick="ppClose()">${ico("x",18)}</button></header>
<div class="pp-bd"><label class="pp-l" for="pp-team">Team</label><select id="pp-team" onchange="ppTeam(this.value)">${opt(S.houses.map(h=>h.n),m.h,"Select Team")}</select>
${member}${manual}${nm}${cls}${comps}${prev}</div>
<div class="pp-ft"><button type="button" class="btn s" onclick="ppClose()">Cancel</button><button type="button" class="btn" onclick="ppSave()">${m.ed?"Save changes":"Add participant"}</button></div></aside>`;
  const nb=el.querySelector(".pp-bd");if(nb)nb.scrollTop=top;
  noSpell(el);
  if(first){const f=el.querySelector("select");if(f)f.focus()}
}
function ppSave(){
  const m=PM;if(!m)return;
  const showName=m.ed||m.man||m.mem!=null,name=showName?(m.name||"").trim():"";
  if(!m.h)return toast("Select a team");
  if(!name)return toast(showName?"Enter the participant’s name":"Select a member, or tick “Participant not listed”");
  if(!m.y)return toast("Select a year");
  if(!m.c)return toast("Select a class");
  const ex=S.parts.findIndex((p,i)=>i!==m.i&&p.n.toLowerCase()===name.toLowerCase());
  if(ex>=0){
    if(m.i!=null)return toast("A participant named “"+name+"” already exists");
    const p=S.parts[ex],pp=ppParse(p);
    if(p.h!==m.h||pp.y!==m.y||pp.c!==m.c)return toast("“"+name+"” is already registered in a different class or team");
    const add=m.comps.filter(id=>!(p.comps||[]).includes(id));
    if(!add.length)return toast(name+" is already in the selected competition(s)");
    p.comps=[...(p.comps||[]),...add];p.u=Date.now();
    ppClose();save();render();
    toast("Competitions added: "+ppSummary(p)+" — press Update site to publish");
    return;
  }
  const was=m.i!=null;let p;
  if(was){p=S.parts[m.i];const o=p.n;if(o!==name)S.comps.forEach(c=>(c.res||[]).forEach(r=>{if(r.name===o)r.name=name}))}
  else{p={};S.parts.push(p)}
  if(m.old&&m.old!==m.img){const pth=imgPath(m.old);if(pth)PD.push(pth)}
  Object.assign(p,{n:name,y:m.y,c:m.c,k:m.y+" "+m.c,h:m.h,comps:[...m.comps],u:Date.now()});
  ppClose();save();render();
  toast((was?"Participant updated":"Participant added")+" — press Update site to publish");
}
function ppDel(i){
  const p=S.parts[i];if(!p)return;
  if(p.img){const pth=imgPath(p.img);if(pth)PD.push(pth)}
  S.parts.splice(i,1);save();render();toast("Participant removed — press Update site to publish");
}
function ppClose(){PM=null;const e=$("#pdr");if(e)e.remove();document.body.style.overflow="";ppMenuX()}

/* ---------- Groups (table + "New Group" drawer) ---------- */
let GQ="",GFT="",GFC="",GLIM=50,GM=null;
const gKey=(n,h)=>String(n||"").trim().toLowerCase()+"|"+(h||"");
function gAll(){
  const m=new Map();
  (S.gparts||[]).forEach(x=>{const k=gKey(x.n,x.h);let g=m.get(k);if(!g){g={k,n:x.n,h:x.h,cs:[]};m.set(k,g)}if(x.c!=null&&!g.cs.includes(x.c))g.cs.push(x.c)});
  return [...m.values()];
}
const gCn=id=>(S.comps.find(c=>c.id===id)||{}).name||"";
function gList(){
  const q=GQ.trim().toLowerCase();
  return gAll().map((g,i)=>({g,i})).filter(({g})=>(!GFT||g.h===GFT)&&(!GFC||g.cs.includes(+GFC))&&(!q||[g.n,g.h,...g.cs.map(gCn)].some(v=>String(v||"").toLowerCase().includes(q))));
}
function gRows(){
  if(!(S.gparts||[]).length)return `<tr><td colspan="4" class="pp-empty">No groups yet. Press <b>New Group</b> to add one.</td></tr>`;
  const L=gList();
  if(!L.length)return `<tr><td colspan="4" class="pp-empty">No groups match your search or filters.</td></tr>`;
  return L.slice(0,GLIM).map(({g,i})=>`<tr><td><div class="pp-nm"><span class="pp-av" aria-hidden="true">${esc(ppInit(g.n))}</span><b>${esc(g.n)}</b></div></td><td>${esc(g.h||"—")}</td><td><div class="pp-chs">${g.cs.length?g.cs.map(c=>`<span class="pp-chp">${esc(gCn(c))}</span>`).join(""):"—"}</div></td><td class="pp-c-m"><button type="button" class="pp-dots" aria-label="Actions for ${esc(g.n)}" aria-haspopup="menu" onclick="ppMenu(event,${i},'g')">${ico("dots",18)}</button></td></tr>`).join("")
    +(L.length>GLIM?`<tr><td colspan="4" class="pp-more"><button type="button" class="btn s" onclick="GLIM+=50;gRefresh()">Show more (${L.length-GLIM} left)</button></td></tr>`:"");
}
function gCount(){const n=gList().length,t=gAll().length;return `Showing ${Math.min(n,GLIM)} of ${n} group${n===1?"":"s"}${n!==t?" (filtered from "+t+")":""}`}
function gRefresh(){const b=$("#g-tb");if(b)b.innerHTML=gRows();const c=$("#g-cnt");if(c)c.textContent=gCount()}
function gTable(){
  const so=(list,v,all)=>`<option value="">${all}</option>`+list.map(([val,t])=>`<option value="${esc(val)}"${String(val)===String(v)?" selected":""}>${esc(t)}</option>`).join("");
  return `<div class="pp-bar"><div class="pp-sbox">${ico("search",16)}<input type="search" value="${esc(GQ)}" placeholder="Search groups…" aria-label="Search groups" oninput="GQ=this.value;GLIM=50;gRefresh()"></div>
<div class="pp-fl"><select aria-label="Filter by competition" onchange="GFC=this.value;GLIM=50;gRefresh()">${so(grpComps().map(c=>[c.id,c.name]),GFC,"All Competitions")}</select><select aria-label="Filter by team" onchange="GFT=this.value;GLIM=50;gRefresh()">${so(S.houses.map(h=>[h.n,h.n]),GFT,"All Teams")}</select></div></div>
<div class="pp-tw"><div class="tbl"><table class="pp-t"><thead><tr><th>Name</th><th>Team</th><th>Competitions</th><th><span class="sr">Actions</span></th></tr></thead><tbody id="g-tb">${gRows()}</tbody></table></div><div class="pp-foot" id="g-cnt">${gCount()}</div></div>`;
}
function gOpen(i){
  const g=i==null?null:gAll()[i];
  GM=g?{key:g.k,n:g.n,h:g.h,cs:[...g.cs]}:{key:null,n:"",h:"",cs:[]};
  ppMenuX();gDrawer();
}
function gAddComp(){
  const v=($("#g-cn")||{}).value;const n=(v||"").trim();
  if(!n)return toast("Type the competition name");
  if(S.comps.some(c=>c.name.toLowerCase()===n.toLowerCase()))return toast("A competition with that name already exists");
  const id=Date.now();S.comps.push({id,type:"Group",name:n,res:[]});GM.cs.push(id);save();gDrawer();
}
function gComp(id,on){GM.cs=GM.cs.filter(x=>x!==id);if(on)GM.cs.push(id)}
function gDrawer(){
  const m=GM;if(!m)return;
  let el=$("#pdr"),first=false;
  if(!el||el.dataset.k!=="g"){
    if(el)el.remove();
    el=document.createElement("div");el.id="pdr";el.dataset.k="g";el.className="pp-ov";
    el.addEventListener("mousedown",e=>{if(e.target===el)ppClose()});
    document.body.appendChild(el);document.body.style.overflow="hidden";first=true;
  }
  const gc=grpComps(),ed=m.key!=null;
  const comps=`<div class="pp-l">Competitions <span class="mu" style="font-weight:400;text-transform:none">(optional)</span></div>`+(gc.length?`<div class="pp-cs">${gc.map(c=>`<label><input type="checkbox"${m.cs.includes(c.id)?" checked":""} onchange="gComp(${c.id},this.checked)"> ${esc(c.name)}</label>`).join("")}</div>`:`<div class="mu pp-hint">No Group competitions yet. Add one below.</div>`)+`<div class="row pp-addc"><input id="g-cn" placeholder="Add a Group competition" maxlength="80" onkeydown="if(event.key==='Enter'){event.preventDefault();gAddComp()}"><button type="button" class="btn s" onclick="gAddComp()">${ico("plus",16)} Add</button></div><div class="mu pp-hint">Only Group-type competitions are listed here.</div>`;
  el.innerHTML=`<aside class="pp-dr${first?" in":""}" role="dialog" aria-modal="true" aria-labelledby="pp-ttl"><header><h3 id="pp-ttl">${ed?"Edit Group":"New Group"}</h3><button type="button" class="pp-x" aria-label="Close" onclick="ppClose()">${ico("x",18)}</button></header>
<div class="pp-bd"><label class="pp-l" for="g-n">Name</label><input id="g-n" value="${esc(m.n)}" maxlength="80" placeholder="Group name" oninput="GM.n=this.value"><label class="pp-l" for="g-t">Team</label><select id="g-t" onchange="GM.h=this.value"><option value="">Select Team</option>${S.houses.map(h=>`<option value="${esc(h.n)}"${h.n===m.h?" selected":""}>${esc(h.n)}</option>`).join("")}</select>${comps}</div>
<div class="pp-ft"><button type="button" class="btn s" onclick="ppClose()">Cancel</button><button type="button" class="btn" onclick="gSave()">${ed?"Save changes":"Add group"}</button></div></aside>`;
  noSpell(el);
  if(first){const f=el.querySelector("input");if(f)f.focus()}
}
function gSave(){
  const m=GM;if(!m)return;
  const n=(m.n||"").trim();
  if(!n)return toast("Type the group name");
  if(!m.h)return toast("Select a team");
  const nk=gKey(n,m.h);
  if(nk!==m.key&&gAll().some(g=>g.k===nk))return toast("That group already exists in this team");
  S.gparts=S.gparts||[];
  const ed=m.key!=null;
  if(ed){
    const old=gAll().find(g=>g.k===m.key);
    if(old&&(old.n!==n||old.h!==m.h))S.comps.forEach(c=>{if(c.type==="Group")(c.res||[]).forEach(r=>{if(r.name===old.n&&r.h===old.h){r.name=n;r.h=m.h}})});
    S.gparts=S.gparts.filter(x=>gKey(x.n,x.h)!==m.key);
  }
  // Competitions are optional: a group saved with none is stored as one row with c:null
  if(m.cs.length)m.cs.forEach(c=>S.gparts.push({n,c,h:m.h}));
  else S.gparts.push({n,c:null,h:m.h});
  ppClose();save();render();
  toast((ed?"Group updated":"Group added")+" — press Update site to publish");
}
function gDel(i){
  const g=gAll()[i];if(!g)return;
  S.gparts=(S.gparts||[]).filter(x=>gKey(x.n,x.h)!==g.k);
  save();render();toast("Group removed — press Update site to publish");
}
function gImportModal(){
  ppClose();
  const el=document.createElement("div");el.id="pdr";el.dataset.k="i";el.className="pp-ov pp-mid";
  el.addEventListener("mousedown",e=>{if(e.target===el)ppClose()});
  el.innerHTML=`<div class="card pp-imp" role="dialog" aria-modal="true" aria-labelledby="pp-ittl"><div class="pp-ih"><h3 id="pp-ittl">Import groups from Excel</h3><button type="button" class="pp-x" aria-label="Close" onclick="ppClose()">${ico("x",18)}</button></div>
<div class="mu" style="font-size:13px;margin:8px 0 10px">Columns: Competition | Name | Team. Paste rows from Excel, or upload an .xlsx / .csv file. The competition must already exist as a Group competition. Missing teams are created automatically.</div>
<textarea id="gbk" rows="5" placeholder="Group Song\tFathima Finsha and team\tTeam Zahora"></textarea><br><br>
<div class="row" style="align-items:center"><button type="button" class="btn" onclick="gBulk()">Import pasted rows</button><input type="file" accept=".xlsx,.xls,.csv" onchange="gBulkFile(this.files[0]);this.value=''"></div></div>`;
  document.body.appendChild(el);document.body.style.overflow="hidden";noSpell(el);
}

/* ---------- import from Excel (modal) ---------- */
function ppImport(){
  ppClose();
  const el=document.createElement("div");el.id="pdr";el.dataset.k="i";el.className="pp-ov pp-mid";
  el.addEventListener("mousedown",e=>{if(e.target===el)ppClose()});
  el.innerHTML=`<div class="card pp-imp" role="dialog" aria-modal="true" aria-labelledby="pp-ittl"><div class="pp-ih"><h3 id="pp-ittl">Import from Excel</h3><button type="button" class="pp-x" aria-label="Close" onclick="ppClose()">${ico("x",18)}</button></div>
<div class="mu" style="font-size:13px;margin:8px 0 10px">Columns: Name | Class | Team | Competition. Paste rows straight from Excel, or upload an .xlsx / .csv file. The same person can appear on several rows, or list several competitions in one cell separated by commas. Missing teams and competitions are created automatically.</div>
<div class="tbl" style="margin-bottom:8px"><table style="border:1px solid var(--bd)"><tr class="mu"><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr><tr><td class="mu">1</td><th>Name</th><th>Class</th><th>Team</th><th>Competition</th></tr>${sampleRows().map((r,i)=>`<tr><td class="mu">${i+2}</td>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table></div>
<button type="button" class="btn s" onclick="useSample()">Copy sample into the box</button><br><br>
<textarea id="bk" rows="5" placeholder="Ansif P\tBCA 2\tTeam Zahora\tQiraath"></textarea><br><br>
<div class="row" style="align-items:center"><button type="button" class="btn" onclick="bulk()">Import pasted rows</button><input type="file" accept=".xlsx,.xls,.csv" onchange="bulkFile(this.files[0])"></div></div>`;
  document.body.appendChild(el);document.body.style.overflow="hidden";noSpell(el);
}

/* ---------- row menu ---------- */
function ppMenuX(){const m=$("#pp-menu");if(m)m.remove()}
function ppMenu(e,i,pre){pre=pre||"pp";
  e.stopPropagation();
  const old=$("#pp-menu"),same=old&&old.dataset.i==i;ppMenuX();if(same)return;
  const r=e.currentTarget.getBoundingClientRect(),m=document.createElement("div");
  m.id="pp-menu";m.className="pp-menu";m.dataset.i=i;m.setAttribute("role","menu");
  m.addEventListener("click",ev=>ev.stopPropagation());
  m.innerHTML=`<button type="button" role="menuitem" onclick="${pre}Open(${i})">${ico("edit",15)}<span>Edit</span></button><button type="button" role="menuitem" class="dg" onclick="cf(this,()=>${pre}Del(${i}))">${ico("trash",15)}<span>Delete</span></button>`;
  document.body.appendChild(m);
  const h=m.offsetHeight;
  m.style.right=Math.max(8,innerWidth-r.right)+"px";
  m.style.top=(r.bottom+4+h>innerHeight?Math.max(8,r.top-4-h):r.bottom+4)+"px";
  const f=m.querySelector("button");if(f)f.focus();
}
document.addEventListener("click",ppMenuX);
window.addEventListener("scroll",ppMenuX,true);
window.addEventListener("resize",ppMenuX);
document.addEventListener("mousedown",e=>{const l=$("#pp-cbl");if(l&&!e.target.closest(".pp-cb"))l.hidden=true});
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if($("#pp-menu"))ppMenuX();else if($("#pdr"))ppClose()});
function groupCard(){
  const gc=grpComps(),gp=S.gparts||[];
  if(!gc.length)return `<div class="card mu">No Group competitions yet. Create one with type "Group" on the Competitions page first.</div>`;
  return `<div class="card"><b>Group participants</b> <span class="mu">(${gp.length})</span><br><br>
<div style="margin:10px 0"><b>Competitions</b> <span class="mu" style="font-size:13px">(tick one or more)</span><br>${gc.map(c=>`<label style="margin-right:12px;display:inline-block"><input type="checkbox" class="gcc" value="${c.id}"> ${esc(c.name)}</label>`).join("")}</div>
${[1,2,3,4].map(i=>`<div class="card" style="background:var(--bg);margin-top:10px"><div class="row" style="align-items:center"><input id="gnName${i}" placeholder="Participant name"></div><div class="row" style="align-items:center;margin-top:8px"><b style="min-width:110px">Team</b><select id="gtSel${i}">${hopts()}</select></div></div>`).join("")}
<button class="btn" style="margin-top:12px" onclick="addG()">Add participants</button>
<br><b>Bulk add from Excel</b>
<div class="mu" style="font-size:13px;margin:4px 0 8px">Columns: Competition | Name | Team. Paste rows from Excel, or upload an .xlsx / .csv file. The competition must already exist as a Group competition. Missing teams are created automatically.</div>
<textarea id="gbk" rows="4" placeholder="Group Song\tAnsif P\tTeam Zahora"></textarea><br><br>
<button class="btn s" onclick="gBulk()">Import pasted rows</button> <input type="file" accept=".xlsx,.xls,.csv" onchange="gBulkFile(this.files[0]);this.value=''" style="margin-top:8px">
${gp.length?`<div class="tbl" style="margin-top:14px"><table><tr><th>COMPETITION</th><th>NAME</th><th>TEAM</th><th></th></tr>${gp.map((g,i)=>`<tr><td><select style="width:auto" data-a="gc" data-i="${i}">${gc.map(c=>`<option value="${c.id}" ${c.id===g.c?"selected":""}>${esc(c.name)}</option>`).join("")}</select></td><td><input value="${esc(g.n)}" data-a="gn" data-i="${i}"></td><td><select style="width:auto" data-a="gh" data-i="${i}">${hsel(g.h)}</select></td><td><button class="btn d" style="padding:2px 10px" onclick="S.gparts.splice(${i},1);save();render()">×</button></td></tr>`).join("")}</table></div>`:`<div class="mu" style="font-size:13px;margin-top:10px">No group participants yet.</div>`}
</div>`;
}
function addG(){
  const cs=[...document.querySelectorAll(".gcc:checked")].map(x=>+x.value);
  if(!cs.length)return toast("Tick at least one Group competition");
  S.gparts=S.gparts||[];
  let add=0,dup=0;
  [1,2,3,4].forEach(i=>{
    const n=($("#gnName"+i).value||"").trim(),h=$("#gtSel"+i).value;
    if(!n)return;
    cs.forEach(c=>{
      if(S.gparts.some(x=>x.c===c&&x.n.toLowerCase()===n.toLowerCase())){dup++;return}
      S.gparts.push({n,c,h});add++;
    });
  });
  if(!add)return toast(dup?"Those names are already in the ticked competitions":"Type at least one name");
  save();render();
  toast(add+" added"+(dup?", "+dup+" already in the competition(s)":""));
}
function gImport(rows){
  rows=rows.map(a=>a.map(x=>String(x==null?"":x).trim())).filter(a=>a.some(Boolean));
  if(rows.length&&/^comp/i.test(rows[0][0]||""))rows.shift();
  S.gparts=S.gparts||[];
  let add=0,bad=0,newT=0;
  rows.forEach(a=>{
    const cn=a[0]||"",nm=a[1]||"",tm=a[2]||"";
    if(!nm)return;
    const c=grpComps().find(x=>x.name.toLowerCase()===cn.toLowerCase());
    if(!c){bad++;return}
    if(tm&&!S.houses.find(h=>h.n.toLowerCase()===tm.toLowerCase())){S.houses.push({n:tm,b:0});newT++}
    const h=(S.houses.find(x=>x.n.toLowerCase()===tm.toLowerCase())||{}).n||"";
    if(S.gparts.some(x=>x.c===c.id&&x.n.toLowerCase()===nm.toLowerCase()))return;
    S.gparts.push({n:nm,c:c.id,h});add++;
  });
  ppClose();save();render();
  toast(add+" added, "+bad+" skipped (no matching Group competition), "+newT+" new teams");
}
function gBulk(){gImport(($("#gbk").value||"").split(/\r?\n/).filter(l=>l.trim()).map(l=>l.split(/\t|,/)))}
function gBulkFile(f){
  if(!f)return;
  if(!window.XLSX)return toast("Spreadsheet reader not loaded (needs internet)");
  const r=new FileReader();
  r.onload=()=>{try{const wb=XLSX.read(r.result,{type:"array"});gImport(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:"",raw:false}))}catch(e){toast("Could not read that file")}};
  r.readAsArrayBuffer(f);
}
// ===== end Participants split =====
function togPC(id,on){const p=S.parts[PEDIT];if(!p)return;p.comps=p.comps||[];id=+id;if(on){if(!p.comps.includes(id))p.comps.push(id)}else p.comps=p.comps.filter(x=>x!==id);save();render()}
function peModal(){const p=S.parts[PEDIT];return `<div onclick="if(event.target===this){PEDIT=null;render()}" style="position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px;z-index:999"><div class="card" style="max-width:460px;width:100%;max-height:85vh;overflow:auto"><b>Edit competitions</b> <span class="mu">— ${esc(p.n)}</span><div class="mu" style="font-size:13px;margin:6px 0 12px">Tick the competitions this participant takes part in.</div>${indComps().length?indComps().map(c=>`<label style="display:block;margin:8px 0;cursor:pointer"><input type="checkbox" style="width:auto;margin-right:8px" ${p.comps.includes(c.id)?"checked":""} onchange="togPC(${c.id},this.checked)"> ${esc(c.name)}</label>`).join(""):`<div class="mu" style="font-size:13px">No Individual competitions yet. Competitions are optional, so you can skip this.</div>`}<div style="margin-top:14px;text-align:right"><button class="btn" onclick="PEDIT=null;render()">Done</button></div></div></div>`}
function bulkOld(){let k=0,bad=0;$("#bk").value.split("\n").forEach(l=>{const a=l.split(",").map(x=>x.trim());if(!a[0])return;const h=S.houses.find(x=>x.n.toLowerCase()===(a[1]||"").toLowerCase());if(!h){bad++;return}const cs=(a[2]||"").split("|").map(x=>S.comps.find(c=>c.name.toLowerCase()===x.trim().toLowerCase())).filter(Boolean).map(c=>c.id);S.parts.push({n:a[0],h:h.n,comps:cs});k++});save();render();if(bad)alert(bad+" line(s) skipped: unknown team")}
function shrinkB(f,w,q){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,w/im.width),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);c.toBlob(b=>b?res(b):rej(new Error("encode")),"image/jpeg",q)};im.onerror=()=>rej(new Error("image"));im.src=r.result};r.readAsDataURL(f)})}
const b2d=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
async function up(files){const fl=[...files];if(!fl.length)return;toast("Adding photos…");try{for(const f of fl){const b=await shrinkB(f,1400,.82);S.gallery.push(await b2d(b))}save();render()}catch(e){toast("Upload failed: "+((e&&e.message)||e))}}
function delG(i){const u=S.gallery[i];S.gallery.splice(i,1);{const pth=imgPath(u);if(pth)PD.push(pth)}save();render()}
async function asData(u,w){const r=await fetch(u),b=await r.blob(),d=await b2d(b);return await new Promise((res,rej)=>{const im=new Image();im.onload=()=>{const k=Math.min(1,w/im.width),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",.75))};im.onerror=rej;im.src=d})}
function importCard(){let o=null;try{o=JSON.parse(localStorage.getItem("euph")||"null")}catch(e){}if(!REMOTE||!o)return"";return `<div class="card"><b>Import data saved in this browser</b><div class="mu" style="font-size:13px;margin:6px 0 10px">Your earlier work (teams, participants, results, settings) was saved only in this browser. Import it once to make it visible to everyone. Gallery photos are not imported, so upload them again.</div><button class="btn" onclick="impLocal()">Import now</button></div>`}
function impLocal(){let o;try{o=JSON.parse(localStorage.getItem("euph"))}catch(e){return}if(!o)return;o.gallery=[];delete o.pass;(o.houses||[]).forEach(h=>{if((h.n==="Team Zahora"&&h.b===635)||(h.n==="Team Fanora"&&h.b===571))h.b=0});S=Object.assign(S,o);S.v=1;try{localStorage.removeItem("euph")}catch(e){}save();render();toast("Imported")}
// ===== Schedule page (public) + admin card (Excel upload, dates) =====
let SCH="off";
function schedule(){const d=S.sched||[];const off=(d.length?d.map(x=>`<div class="card"><span class="mu" style="font-size:12px;letter-spacing:1px">DATE</span><div style="font-size:22px;font-weight:800;color:var(--ac);margin-bottom:8px">${esc(x.d)}</div><div class="tbl"><table class="st"><tr><th>ITEM</th><th>TIME</th><th>PLACE</th></tr>${x.r.map(r=>`<tr><td><b>${esc(r.i)}</b></td><td style="white-space:nowrap">${esc(r.t)}</td><td>${esc(r.p)}</td></tr>`).join("")}</table></div></div>`).join(""):`<div class="card mu">The schedule has not been published yet.</div>`);return `<h2>Festival Schedule</h2><div class="sch-bar"><a class="btn s" href="#about">← Back to About</a><button type="button" class="sch-tab off${SCH==='off'?' act':''}" onclick="SCH='off';render()">OFF STAGE</button><button type="button" class="sch-tab on${SCH==='on'?' act':''}" onclick="SCH='on';render()">ON STAGE</button></div>`+(SCH==='on'?onSchedule():off)}
function onSchedule(){
  const d=S.onsched||[];
  if(!d.length)return `<div class="card mu">The ON STAGE schedule has not been published yet.</div>`;
  return d.map(x=>{
    const stages=[];
    x.r.forEach(r=>{const k=onKey(r);let st=stages.find(q=>q.n===k);if(!st){st={n:k,r:[]};stages.push(st)}if(r.i||r.t)st.r.push(r)});
    return `<div class="on-wrap"><div class="on-date">${esc(x.d)}</div><div class="on-card">${stages.map((q,qi)=>`<div class="on-stage${qi?" on-sep":""}"><div class="on-stage-h">${esc(q.n)}</div>${q.r.map(r=>`<div class="on-row"><span class="on-name">${esc(r.i)}</span><span class="on-time">${esc(r.t)}</span></div>`).join("")}</div>`).join("")}</div></div>`;
  }).join("");
}
function schedCard(){const d=S.sched||[];return `<div class="card"><b>OFF STAGE</b> <span class="mu" style="font-size:13px">(shown when visitors tap “OFF STAGE”)</span><br><br>
<label class="mu" style="font-size:13px">Upload Excel / CSV with columns: Date, Item, Time, Place. Leave Date blank in the next rows of the same day. Uploading replaces the current schedule.</label>
<div class="row" style="margin:8px 0 4px"><input id="sdd" placeholder="Date heading to use if the file has no Date column (e.g. 10 Oct 2026)"></div>
<input type="file" accept=".xlsx,.xls,.csv" onchange="schedFile(this.files[0]);this.value=''" style="margin:6px 0 14px">
<div class="row" style="margin:10px 0"><input id="snd" placeholder="Add a date heading (e.g. Day 1 – 10 Oct 2026)"><button class="btn" onclick="addDay()">Add date</button></div>
${d.map((x,i)=>`<div class="card" style="background:var(--bg)"><div class="row"><input value="${esc(x.d)}" data-a="sdt" data-i="${i}" style="font-weight:700" title="Date heading"><button class="btn d" style="flex:0 0 auto;min-width:0" onclick="cf(this,()=>{S.sched.splice(${i},1);save();render()})">Delete date</button></div>${x.r.map((r,j)=>`<div class="row" style="margin-top:8px"><input value="${esc(r.i)}" placeholder="Item" data-a="sit" data-i="${i}" data-j="${j}"><input value="${esc(r.t)}" placeholder="Time" data-a="stm" data-i="${i}" data-j="${j}"><input value="${esc(r.p)}" placeholder="Place" data-a="spl" data-i="${i}" data-j="${j}"><button class="btn d" style="flex:0 0 auto;min-width:0" onclick="S.sched[${i}].r.splice(${j},1);save();render()">×</button></div>`).join("")}<button class="btn s" style="margin-top:10px" onclick="addSR(${i})">+ Add row</button></div>`).join("")}
${d.length?`<button class="btn d" onclick="cf(this,()=>{S.sched=[];save();render()})">Clear whole schedule</button>`:`<div class="mu" style="font-size:13px">No schedule yet — visitors will see “not published yet”.</div>`}</div>`}
function addDay(){const v=$("#snd").value.trim();if(!v)return toast("Type a date heading first");(S.sched=S.sched||[]).push({d:v,r:[]});save();render()}
function addSR(i){S.sched[i].r.push({i:"",t:"",p:""});save();render()}
function schedRows(rows,defD){rows=rows.map(a=>a.map(x=>String(x==null?"":x).trim())).filter(a=>a.some(Boolean));if(!rows.length)return 0;const h=rows[0].map(x=>x.toLowerCase());let c=null;if(h.some(x=>/^(date|day|item|event|program|time|place|venue|location)/.test(x))){const f=re=>h.findIndex(x=>re.test(x));c={d:f(/^(date|day)/),i:f(/^(item|event|program|name)/),t:f(/^time/),p:f(/^(place|venue|location)/)};rows.shift()}const n=Math.max(0,...rows.map(a=>a.length));if(!c||c.i<0||c.t<0||c.p<0)c=n>=4?{d:0,i:1,t:2,p:3}:{d:-1,i:0,t:1,p:2};const out=[];let cur=defD||"";rows.forEach(a=>{const dv=c.d>=0?(a[c.d]||""):"",it=a[c.i]||"",tm=a[c.t]||"",pl=a[c.p]||"";if(dv)cur=dv;if(!it&&!tm&&!pl)return;const key=cur||"Schedule";let day=out.find(x=>x.d.toLowerCase()===key.toLowerCase());if(!day){day={d:key,r:[]};out.push(day)}day.r.push({i:it,t:tm,p:pl})});S.sched=out;save();render();return out.reduce((s,x)=>s+x.r.length,0)}
function schedFile(f){if(!f)return;if(!window.XLSX)return toast("Spreadsheet reader not loaded (needs internet)");const dd=($("#sdd")?$("#sdd").value:"").trim(),r=new FileReader();r.onload=()=>{try{const wb=XLSX.read(r.result,{type:"array"});const n=schedRows(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:"",raw:false}),dd);toast(n?n+" schedule rows added — press Update site to publish":"No rows found in that file")}catch(e){toast("Could not read that file")}};r.readAsArrayBuffer(f)}
// ===== ON STAGE schedule (admin: typed date & stage names, per-stage Excel/CSV upload) =====
const onKey=r=>(r.s||"").trim()||"Stage";
function onGroups(x){const g=[];(x.r||[]).forEach((r,j)=>{const k=onKey(r);let st=g.find(q=>q.n===k);if(!st){st={n:k,first:j,rows:[]};g.push(st)}st.rows.push(j)});return g}
function onCard(){const d=S.onsched||[];return `<div class="card"><b>ON STAGE</b> <span class="mu" style="font-size:13px">(shown when visitors tap “ON STAGE”)</span><br><br>
<label class="mu" style="font-size:13px">Type the date, then type each stage name and add it. For each stage, upload its own Excel / CSV with two columns: COMPETITION, TIME. The file fills only that stage's competitions and times (it replaces the stage's current competitions).</label>
<div class="row" style="margin:10px 0"><input id="onnd" placeholder="Date heading (e.g. 10 Oct 2026)"><button class="btn" onclick="onAddDay()">Add date</button></div>
${d.map((x,i)=>`<div class="card" style="background:var(--bg)"><div class="row"><input value="${esc(x.d)}" data-a="ond" data-i="${i}" style="font-weight:700" title="Date heading"><button class="btn d" style="flex:0 0 auto;min-width:0" onclick="cf(this,()=>{S.onsched.splice(${i},1);save();render()})">Delete date</button></div>
${onGroups(x).map((g,k)=>`<div class="card" style="margin-top:12px"><div class="row"><input value="${esc(g.n)}" placeholder="Stage name (e.g. Stage 01)" data-a="stg" data-i="${i}" data-j="${g.first}" style="font-weight:700"><button class="btn d" style="flex:0 0 auto;min-width:0" onclick="cf(this,()=>onDelStage(${i},${k}))">Delete stage</button></div>
${g.rows.map(j=>`<div class="row" style="margin-top:8px"><input value="${esc(x.r[j].i)}" placeholder="Competition" data-a="oni" data-i="${i}" data-j="${j}"><input value="${esc(x.r[j].t)}" placeholder="Time" data-a="ont" data-i="${i}" data-j="${j}" style="max-width:180px"><button class="btn d" style="flex:0 0 auto;min-width:0" onclick="onDelRow(${i},${j})">×</button></div>`).join("")}
<div class="row" style="margin-top:10px;align-items:center"><button class="btn s" style="flex:0 0 auto" onclick="onAddRow(${i},${k})">+ Add competition</button><span class="mu" style="font-size:12px;flex:1;text-align:right">Excel / CSV: COMPETITION, TIME</span><input type="file" accept=".xlsx,.xls,.csv" style="width:auto;flex:0 0 auto" onchange="onStageFile(${i},${k},this.files[0]);this.value=''"></div></div>`).join("")}
<div class="row" style="margin-top:12px"><input id="onsn-${i}" placeholder="New stage name (e.g. Stage 02)"><button class="btn s" onclick="onAddStage(${i})">+ Add stage</button></div></div>`).join("")}
${d.length?`<button class="btn d" onclick="cf(this,()=>{S.onsched=[];save();render()})">Clear ON STAGE schedule</button>`:`<div class="mu" style="font-size:13px">No ON STAGE schedule yet — visitors will see “not published yet”.</div>`}</div>`}
function onAddDay(){const v=$("#onnd").value.trim();if(!v)return toast("Type a date heading first");(S.onsched=S.onsched||[]).push({d:v,r:[]});save();render()}
function onAddStage(i){const v=($("#onsn-"+i)?$("#onsn-"+i).value:"").trim();if(!v)return toast("Type a stage name first");const x=S.onsched[i];if(onGroups(x).some(g=>g.n.toLowerCase()===v.toLowerCase()))return toast("That stage already exists");x.r.push({s:v,i:"",t:""});save();render()}
function onDelStage(i,k){const g=onGroups(S.onsched[i])[k];if(!g)return;S.onsched[i].r=S.onsched[i].r.filter(q=>onKey(q)!==g.n);save();render()}
function onAddRow(i,k){const x=S.onsched[i];const g=onGroups(x)[k];if(!g)return;const pos=g.rows[g.rows.length-1]+1;x.r.splice(pos,0,{s:g.n,i:"",t:""});save();render()}
function onDelRow(i,j){const x=S.onsched[i];const key=onKey(x.r[j]);const n=x.r.filter(q=>onKey(q)===key).length;if(n<=1){x.r[j].i="";x.r[j].t=""}else x.r.splice(j,1);save();render()}
function onStageFile(i,k,f){if(!f)return;if(!window.XLSX)return toast("Spreadsheet reader not loaded (needs internet)");const g=S.onsched[i]&&onGroups(S.onsched[i])[k];if(!g)return;const rd=new FileReader();rd.onload=()=>{try{const wb=XLSX.read(rd.result,{type:"array"});const rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:"",raw:false}).map(a=>a.map(v=>String(v==null?"":v).trim())).filter(a=>a.some(Boolean));if(!rows.length)return toast("No rows found in that file");let ci=0,ti=1;const h=rows[0].map(v=>v.toLowerCase());const c=h.findIndex(v=>/^comp/.test(v)),t=h.findIndex(v=>/^time/.test(v));if(c>=0&&t>=0){ci=c;ti=t;rows.shift()}const items=rows.map(a=>({s:g.n,i:a[ci]||"",t:a[ti]||""})).filter(o=>o.i||o.t);if(!items.length)return toast("No competitions found in that file");const cur=S.onsched[i];cur.r=cur.r.filter(q=>onKey(q)!==g.n);cur.r.splice(Math.min(g.first,cur.r.length),0,...items);save();render();toast(items.length+" competitions added to "+g.n+" — press Update site to publish")}catch(e){toast("Could not read that file")}};rd.readAsArrayBuffer(f)}
// ===== end ON STAGE =====
// ===== end Schedule =====
// ===== Brochure flip-book (opens in same tab at #brochure) =====
const BK_N=6;let BP=0,BKLOCK=false;
function brochure(){let h="";for(let i=0;i<BK_N;i++)h+=`<div class="bkl${i<BP?" fl":""}" style="z-index:${i<BP?i:BK_N-i}"><img src="./assets/brochure/page-${i+1}.jpg" alt="Brochure page ${i+1}" draggable="false"><div class="bkb"></div></div>`;
return `<h2>Festival Brochure</h2><p><a class="btn s" href="#about">← Back to About</a></p>
<div class="bkw"><div class="bk" id="bk" onclick="bkClick(event)">${h}</div>
<div class="bkc"><button class="btn s" id="bkp" onclick="bkGo(-1)" aria-label="Previous page">←</button><span id="bkn" class="mu"></span><button class="btn" id="bkx" onclick="bkGo(1)" aria-label="Next page">→</button></div>
<p class="mu" style="text-align:center;font-size:13px">Tap the page edges, swipe, or use the arrow keys to turn pages.</p>
<p style="text-align:center"><button class="btn s" onclick="bkFull()">⛶ Full screen</button> <a class="btn s" href="./assets/brochure.pdf" download>Download PDF</a></p></div>`}
function bkUI(){const n=$("#bkn");if(!n)return;n.textContent=(BP+1)+" / "+BK_N;$("#bkp").style.opacity=BP?1:.4;$("#bkx").style.opacity=BP<BK_N-1?1:.4}
function bkZ(){document.querySelectorAll("#bk .bkl").forEach((l,i)=>{l.style.zIndex=i<BP?i:BK_N-i;l.classList.remove("turn")})}
function bkGo(d){if(BKLOCK)return;const t=BP+d;if(t<0||t>BK_N-1)return;const L=document.querySelectorAll("#bk .bkl");BKLOCK=true;
if(d>0){const l=L[BP];l.style.zIndex=50;l.classList.add("turn","fl");BP=t}else{BP=t;const l=L[BP];l.style.zIndex=50;l.classList.add("turn");l.classList.remove("fl")}
bkUI();setTimeout(()=>{bkZ();BKLOCK=false},950)}
function bkClick(e){const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;if(x<.3)bkGo(-1);else if(x>.7)bkGo(1)}
function bkFull(){const b=$("#bk");if(!b)return;const f=b.requestFullscreen||b.webkitRequestFullscreen;if(f)f.call(b)}
document.addEventListener("keydown",e=>{if(location.hash.split("?")[0]!=="#brochure")return;if(e.key==="ArrowRight")bkGo(1);else if(e.key==="ArrowLeft")bkGo(-1)});
let bkX=null;document.addEventListener("touchstart",e=>{bkX=e.target.closest&&e.target.closest("#bk")?e.touches[0].clientX:null},{passive:true});
document.addEventListener("touchend",e=>{if(bkX==null)return;const dx=e.changedTouches[0].clientX-bkX;bkX=null;if(Math.abs(dx)>40){bkGo(dx<0?1:-1);window.bkSwiped=Date.now()}},{passive:true});
// ===== end Brochure =====

// ===== Spell-check squiggles OFF everywhere (html attribute + every field, including ones added later) =====
document.documentElement.setAttribute("spellcheck","false");
(function(){try{new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)noSpell(n.matches&&n.matches("input,textarea")?n.parentNode:n)}))}).observe(document.body,{childList:true,subtree:true})}catch(e){}})();
function noSpell(root){(root||document).querySelectorAll("input,textarea").forEach(e=>{e.spellcheck=false;e.setAttribute("spellcheck","false");e.setAttribute("autocorrect","off");e.setAttribute("autocapitalize","off")})}
document.addEventListener("focusin",e=>{const t=e.target;if(t&&t.matches&&t.matches("#app input,#app textarea")){t.spellcheck=false;t.setAttribute("autocorrect","off")}});
// ===== Scroll reveal animation (public pages only; admin stays plain) =====
let RVIO=null;
function reveal(r){if(RVIO){RVIO.disconnect();RVIO=null}if(r==="admin"||!("IntersectionObserver" in window)||(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches))return;
RVIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");RVIO.unobserve(e.target)}}),{threshold:.06,rootMargin:"0px 0px -4% 0px"});
document.querySelectorAll("#app h2,#app .card,#app .rc,#app .grid>*,#app .bkw").forEach(el=>{if(el.parentElement&&el.parentElement.closest(".rv"))return;el.style.setProperty("--d",([...el.parentElement.children].indexOf(el)%6)*.06+"s");el.classList.add("rv");RVIO.observe(el)})}
// ===== end Scroll reveal =====

function render(){const [r,q]=(location.hash.slice(1)||"home").split("?");if(r!=="admin")ppClose();nav(r);document.body.classList.toggle("adm",r==="admin");document.body.classList.toggle("ash",r==="admin"&&admin);document.documentElement.classList.toggle("adm",r==="admin");bnRender();document.title=S.set.name+" | Annual Arts & Cultural Fest";$("#ft").textContent=S.set.footer+(S.upd?" • Updated "+new Date(S.upd).toLocaleString():"");clearInterval(tmr);
$("#app").innerHTML=!LOADED&&r!=="admin"&&r!=="brochure"?'<div class="card mu">Loading…</div>':r==="result"?result(q):r==="gallery"?`<h2>Festival Gallery</h2>${gal()}<p>${morePhotos()}</p>`:r==="about"?about():r==="brochure"?brochure():r==="schedule"?schedule():r==="admin"?(admin?adminPanel():login()):home();
if(LOADED&&(r==="home"||!r)){fill();tick();tmr=setInterval(tick,1000)}if(window.LK!==location.hash){window.scrollTo(0,0);window.LK=location.hash}fx();bar();if(r==="brochure")bkUI();reveal(r);if(r==="admin")noSpell()}
addEventListener("hashchange",render);[0,1,2].forEach(loadBg);loadLogo();const rs=()=>{try{const sc=sessionStorage.getItem("sc");if(sc){sessionStorage.removeItem("sc");window.scrollTo(0,+sc)}}catch(e){}};if(REMOTE){try{const hs=sessionStorage.getItem("hs");if(hs&&!location.hash)location.hash=hs;sessionStorage.removeItem("hs")}catch(e){}}render();loadData(true);setInterval(()=>loadData(false),8000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)loadData(false)});setTimeout(rs,300);if(document.fonts)Promise.all(["300","400","600","700","800"].map(w=>document.fonts.load(w+" 20px Sora"))).then(render).catch(()=>{});
