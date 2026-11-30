/* Graceful fallback if the animation CDN is unavailable. */
if(!window.gsap){
  window.gsap={
    registerPlugin(){}, from(){}, fromTo(){},
    to(target,vars={}){if(target&&typeof target==='object'&&Object.prototype.hasOwnProperty.call(vars,'v'))target.v=vars.v;if(typeof vars.onUpdate==='function')vars.onUpdate();if(typeof vars.onComplete==='function')vars.onComplete();}
  };
}
if(!window.ScrollTrigger) window.ScrollTrigger={refresh(){}};
/* Bodywise Value Cycle — calculations, routing, rendering, localStorage.
   All product values come from js/data.js. Business logic below is unchanged from the original build. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const byId=id=>PRODUCTS.find(p=>p.id===id)||PRODUCTS[0];
const KEY='bw-value-cycle-plans';
let state={pid:PRODUCTS[0].id,pack:1},current=null;

/* ---------- Business logic ---------- */
const bottlesNeeded=(per,dur)=>Math.ceil(per/dur); // planning days ÷ days per bottle, rounded up
function packOption(p,N,k){ // k-pack: buy ceil(N/k) packs; may supply extra bottles
  const unit={1:p.price,2:p.pack2,3:p.pack3}[k],packs=Math.ceil(N/k),supplied=packs*k,cost=packs*unit;
  return{k,packs,supplied,cost,perBottle:cost/supplied,savings:N*p.price-cost};}
const calcFor=p=>{const dur=p.daysPerBottle,per=p.recommendedPeriodDays,N=bottlesNeeded(per,dur),total=N*p.price;return{p,N,total,perDay:total/per,dur,per};};
const calc=()=>calcFor(byId(state.pid));

/* ---------- Storage ---------- */
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}};
const save=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){toast('Storage unavailable')}$('#jcount').textContent=a.length;};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200);}

/* ---------- Product images (local files, graceful placeholder) ---------- */
const bottleSVG=c=>`<svg viewBox="0 0 34 96"><rect x="10" y="0" width="14" height="14" rx="5" fill="#1c3f94"/><rect x="2" y="18" width="30" height="76" rx="9" fill="#fff" stroke="#1c3f94" stroke-width="2"/><rect x="5" y="44" width="24" height="47" rx="6" fill="${c}" opacity=".7"/></svg>`;
// If the file is missing, swap in a tidy placeholder (never a broken-image icon). Photos keep their proportions (object-fit: contain).
function imgFail(img){const s=img.parentElement,p=byId(s.dataset.pid);s.classList.add('ph');
  s.innerHTML=bottleSVG(p.color)+(s.classList.contains('sm')?'':`<span>Add product photo:<br>${p.image}</span>`);}
function imgOk(img){img.classList.add('ok');if(window.gsap&&!img.closest('.sm'))gsap.from(img,{y:14,scale:.96,duration:.6,ease:'power2.out'});}
const prodImg=(p,cls='')=>`<span class="pimg ${cls}" data-pid="${p.id}"><img src="${p.image}" alt="${p.name}" onload="imgOk(this)" onerror="imgFail(this)"></span>`;

/* ---------- Bottle quantity animation + counters ---------- */
const MAXB=12;
// Extra bottles emerge from the first bottle; removed ones fold back into it.
function setBottles(box,n,p){
  if(box.dataset.pid!==p.id){box.innerHTML='';box.dataset.pid=p.id;}
  const shown=Math.min(n,MAXB);let els=[...box.querySelectorAll('.bt')];
  while(els.length<shown){box.insertAdjacentHTML('beforeend',prodImg(p,'sm bt'));const e=box.lastElementChild,i=els.length;
    e.style.order=i;gsap.from(e,{x:-i*58,opacity:0,scale:.6,duration:.5,ease:'back.out(1.5)'});els.push(e);}
  while(els.length>shown){const e=els.pop();gsap.to(e,{x:-els.length*58,opacity:0,scale:.6,duration:.3,onComplete:()=>e.remove()});}
  let more=box.querySelector('.more');if(n>MAXB){if(!more){more=document.createElement('span');more.className='more';more.style.order=99;box.appendChild(more);}more.textContent='+'+(n-MAXB)+' more';}else if(more)more.remove();}
const counters={};
function countTo(el,val,fmt){const k=el.id;counters[k]=counters[k]||{v:0};gsap.to(counters[k],{v:val,duration:.6,ease:'power2.out',onUpdate:()=>el.textContent=fmt(counters[k].v)});}

/* ---------- Router ---------- */
function route(){
  const [h,arg]=location.hash.replace('#/','').split('/');const v=['shop','product','plan','journey'].includes(h)?h:'home';
  if(v==='product'&&arg)state.pid=byId(arg).id;
  const go=()=>{$$('[data-view]').forEach(s=>s.classList.toggle('on',s.dataset.view===v));
    $$('[data-nav]').forEach(a=>a.classList.toggle('on',a.dataset.nav===(v==='product'?'shop':v)));document.body.classList.remove('menu');scrollTo(0,0);
    ({home:rHome,shop:rShop,product:rProduct,plan:rPlan,journey:rJourney})[v]();
    gsap.fromTo('[data-view].on',{opacity:0,y:16},{opacity:1,y:0,duration:.45,ease:'power2.out'});ScrollTrigger.refresh();};
  if(current===null){current=v;go();return;}
  current=v;gsap.to('[data-view].on',{opacity:0,duration:.18,onComplete:go});}
addEventListener('hashchange',route);

/* ---------- Views ---------- */
function rHome(){ // example computed from the first product's real configuration
  const c=calcFor(PRODUCTS[0]),p=c.p,o3=packOption(p,c.N,3),best=[2,3].map(k=>packOption(p,c.N,k)).filter(o=>o.savings>0).sort((a,b)=>b.savings-a.savings)[0];
  $('#heroArt').innerHTML=`${prodImg(p)}<div><p class="eyebrow">Example · ${p.name}</p><p><b>${inr(p.price)}</b> a bottle</p><p>Lasts about <b>${c.dur} days</b></p><p>${c.per} days → <b>${c.N} bottles</b> → <b>${inr(c.total)}</b></p>${best?`<span class="save-tag">${best.k}-pack saves ${inr(best.savings)}</span>`:''}</div>`;
  $('#flowName').textContent=p.name;
  $('#flow').innerHTML=[['One bottle',inr(p.price)],['Lasts about',c.dur+' days'],['Over '+c.per+' days',c.N+' bottles'],['Total cost',inr(c.total)],['Better value',best?'Save '+inr(best.savings):'Compare packs']].map(([a,b])=>`<li><small>${a}</small><strong>${b}</strong></li>`).join('');
  gsap.from('.hero h1,.hero .lead,.hero .btn',{y:24,opacity:0,stagger:.15,duration:.7});
  gsap.from('.flow li',{y:20,opacity:0,stagger:.12,duration:.5,delay:.5});}
function rShop(){
  $('#shopGrid').innerHTML=PRODUCTS.map(p=>`<a class="pcard" href="#/product/${p.id}" style="text-decoration:none">${prodImg(p)}<h3>${p.name}</h3><div class="price">${inr(p.price)}</div>
   <small>${p.packSizeMl} ml · lasts about ${p.daysPerBottle} days</small><span class="go">View product →</span></a>`).join('');
  gsap.from('.pcard',{y:30,opacity:0,stagger:.1,duration:.6});}
function specHTML(p){return`<div><small>Pack size</small><strong>${p.packSizeMl} ml</strong></div><div><small>Quantity per application</small><strong>${p.mlPerApplication} ml</strong></div>
 <div><small>Application frequency</small><strong>${p.applicationsPerDay}× daily</strong></div><div><small>Estimated daily usage</small><strong>${p.dailyUsageMl} ml</strong></div>
 <div><small>Estimated bottle duration</small><strong>${p.daysPerBottle} days</strong></div><div><small>Recommended planning period</small><strong>${p.recommendedPeriodDays} days</strong></div>`;}
function rProduct(){const p=byId(state.pid);
  $('#productView').innerHTML=`<div class="pdetail">${prodImg(p)}<div><p class="eyebrow">${p.category}</p><h2>${p.name}</h2><p class="price">${inr(p.price)} <small>per bottle</small></p>
   <p class="packs"><span>2-pack <b>${inr(p.pack2)}</b></span><span>3-pack <b>${inr(p.pack3)}</b></span></p>
   <div class="spec">${specHTML(p)}</div>
   <div class="actions"><a class="btn" href="#/plan">Build my value plan</a><a class="btn ghost" href="#/shop">All products</a></div></div></div>`;}
function rPlan(){
  $('#prodChips').innerHTML=PRODUCTS.map(p=>`<button data-id="${p.id}">${p.name}</button>`).join('');
  const upd=()=>{const c=calc(),p=c.p;
    $$('#prodChips button').forEach(b=>b.classList.toggle('on',b.dataset.id===state.pid));
    $('#planMedia').innerHTML=prodImg(p);$('#planName').textContent=p.name;$('#planPrice').textContent=inr(p.price)+' per bottle';
    $('#companyPlan').innerHTML=specHTML(p);
    $('#formula').innerHTML=`<div class="why-grid">
      <div><small>Pack size</small><strong>${p.packSizeMl} ml</strong></div>
      <div><small>Estimated daily use</small><strong>${p.dailyUsageMl} ml</strong></div>
      <div><small>Approx. bottle duration</small><strong>${c.dur} days</strong></div>
      <div><small>Planning period</small><strong>${c.per} days</strong></div>
    </div><p class="formula-eq">${c.per} days ÷ ${c.dur} days per bottle = <b>${c.N} bottle${c.N>1?'s':''}</b></p>`;
    setBottles($('#bottles'),c.N,p);
    countTo($('#sBottles'),c.N,v=>Math.round(v));countTo($('#sTotal'),c.total,inr);countTo($('#sDay'),c.perDay,inr);
    const opts=[1,2,3].map(k=>packOption(p,c.N,k)),best=opts.reduce((a,b)=>b.perBottle<a.perBottle?b:a);
    $('#opts').innerHTML=opts.map(o=>{const sv=o.savings>0?`Save ${inr(o.savings)}`:o.savings===0?'Same as buying singles':`${inr(-o.savings)} more (extra bottles)`;
      return`<button class="opt ${state.pack===o.k?'sel':''}" data-k="${o.k}"><strong>${o.k===1?'Individual bottles':o.k+'-pack'}${best.k===o.k&&o.k>1&&o.savings>0?'<span class="tag">Best value</span>':''}</strong><span class="tot">${inr(o.cost)}</span>
      <span class="sub">${o.packs} × ${o.k} · ${inr(o.perBottle)} per bottle · ${o.supplied} supplied (need ${c.N})</span><span class="sv ${o.savings>0?'g':''}">${sv}</span></button>`}).join('');
    $$('.opt').forEach(b=>b.onclick=()=>{state.pack=+b.dataset.k;upd();});};
  $$('#prodChips button').forEach(b=>b.onclick=()=>{state.pid=b.dataset.id;upd();gsap.from('.side,.result',{opacity:0,y:10,duration:.4});});
  upd();
  $('#saveBtn').onclick=()=>{const c=calc(),o=packOption(c.p,c.N,state.pack),a=load();
    a.unshift({id:Date.now(),pid:c.p.id,dur:c.dur,per:c.per,need:c.N,pack:state.pack,cost:o.cost,supplied:o.supplied,log:[]});save(a);toast('Saved to My Journey');location.hash='#/journey';};}
function rJourney(){
  const plans=load(),box=$('#journeyList');
  if(!plans.length){box.innerHTML=`<div class="panel"><p>No saved plans yet. Build a value plan and save it here.</p><br><a class="btn" href="#/shop">Plan a product</a></div>`;return;}
  box.innerHTML=plans.map(pl=>{const p=byId(pl.pid),fin=pl.log.filter(l=>l.end).length,cur=pl.log.find(l=>!l.end),prog=Math.min(100,Math.round(fin/pl.need*100));
    let cells='';for(let i=0;i<pl.supplied;i++){const l=pl.log[i];let f=0,t=i+1,c='';
      if(l&&l.end){f=100;c='fin';t='✓'}else if(l){f=100-Math.min(100,(Date.now()-l.start)/864e5/pl.dur*100);t='in use'}
      cells+=`<div class="jb ${c}"><i style="height:${f}%"></i><span>${t}</span></div>`;}
    const est=cur?new Date(cur.start+pl.dur*864e5).toLocaleDateString('en-IN',{day:'numeric',month:'short'}):'';
    return`<div class="jcard"><div class="jhead">${prodImg(p)}<div><h3>${p.name}</h3><p class="fine">${pl.per}-day plan · ${pl.need} bottle(s) needed · ${pl.pack===1?'individual':pl.pack+'-pack'} · ${inr(pl.cost)} · ~${pl.dur} days per bottle</p></div></div>
    <div class="jrow">${cells}</div><div class="meter"><i style="width:${prog}%"></i></div>
    <p class="fine">${fin} of ${pl.need} bottles finished${est?` · current bottle estimated to end around ${est}`:''}. Progress tracks bottle usage, not results.</p>
    <button class="jbtn" data-a="start" data-id="${pl.id}" ${cur||pl.log.length>=pl.supplied?'disabled':''}>Start a bottle</button><button class="jbtn" data-a="finish" data-id="${pl.id}" ${cur?'':'disabled'}>Mark finished</button><button class="jbtn" data-a="del" data-id="${pl.id}">Delete</button></div>`}).join('');
  $$('.jbtn').forEach(b=>b.onclick=()=>{const a=load(),i=a.findIndex(x=>x.id==b.dataset.id),pl=a[i];
    if(b.dataset.a==='start')pl.log.push({start:Date.now()});
    if(b.dataset.a==='finish'){const c=pl.log.find(l=>!l.end);if(c)c.end=Date.now();}
    if(b.dataset.a==='del')a.splice(i,1);save(a);rJourney();});}
/* ---------- Boot ---------- */
gsap.registerPlugin(ScrollTrigger);
$('#jcount').textContent=load().length;route();
