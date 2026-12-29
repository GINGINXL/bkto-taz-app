/* 可轉動的 3D 卡殼。window.Slab.html(card,type) 產生，Slab.mount() 接上手勢；角度跨重繪保留 */
(()=>{
const E=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';'),T={PSA:6.25,BGS:8.5,CGC:7.5,TAZ:7};
const AUTO=26,BASE=-5;                               // 自轉每秒幾度；漂浮時的俯角
let rx=-6,ry=-22,tx=null,ty=null,drag=null,raf=0,el=null,last=0,spin=0,goal=AUTO,fl=0;   // goal=0 表示被抓停；fl=漂浮幅度 0～1
const calm=matchMedia('(prefers-reduced-motion: reduce)');
function html(c,k){
  const n=7,ly=Array.from({length:n},(_,i)=>`<i class="ly" style="--z:calc(var(--u)*${(-T[k]/2+T[k]*(i+.5)/n).toFixed(2)})"></i>`).join('');
  const game=c.game=='海賊王'?'ONE PIECE':'POKEMON',lang=c.lang=='日版'?'JAPANESE':'ENGLISH',tx=`<div class="tx"><div>${game} ${lang}</div><div>${E(c.en)}</div><div class="sm">${E(c.set)}</div><div class="sm">#${E(c.num)}</div></div>`;
  const lab={PSA:`${tx}<div class="gr">GEM MT<b>10</b><span class="sm">PSA</span></div>`,BGS:`${tx}<div class="gr">BECKETT<b>BGS</b><span class="sm">外觀示意</span></div>`,CGC:`${tx}<div class="gr"><span class="sm">外觀示意</span></div>`,
    TAZ:`<img alt="" src="static/taz-avatar.jpg"><div class="tx"><div>${E(c.zh)}</div><div class="sm">${E(c.game)}${E(c.lang)} ${E(c.num)}</div><div class="sm">未鑑定裸卡</div></div><div class="gr"><b>TAZ</b><span class="sm">RAW</span></div>`}[k];
  const back=c.game=='海賊王'?'<div class="opb">ONE PIECE<br>CARD GAME</div>':`<img alt="" src="${OUTAPI}/static/pkm-back.jpg">`;
  const bk=k=='TAZ'?`<div class="tzb"><img alt="" src="static/taz-avatar.jpg"><b>TAZ</b><span>未鑑定，品相以實品為準</span></div>`:`<div class="win"></div><div class="lb3">${{PSA:'PSA',BGS:'BECKETT',CGC:'CGC'}[k]}</div>`;
  return `<div class="stage" data-k="${E(c.id)}|${k}" tabindex="0" role="img" aria-label="${E(c.zh)}，${k=='TAZ'?'TAZ 未鑑定卡殼':k+' 卡殼'}，滑動會旋轉，按住會停，也可用方向鍵轉動"><div class="s3 ${k}">${ly}<div class="cd a"><img alt="" referrerpolicy="no-referrer" src="${c.hi}" onerror="this.onerror=null;this.src='${c.img}'"><div class="foil"></div></div><div class="cd b">${back}</div><div class="fc ft"><div class="win"></div><div class="lb3">${lab}</div><div class="rim"></div><div class="gl"></div></div><div class="fc bk">${bk}<div class="rim"></div><div class="gl"></div></div></div></div>`}
function paint(){const s=el?.firstElementChild;if(!s)return;const a=((ry%360)+360)%360,v=Math.sin(ry*Math.PI/180);
  const t=performance.now()/1000,u=fl*Math.sin(t*1.5)*1.5;
  s.style.transform=`translateY(calc(var(--u)*${u.toFixed(3)})) rotateZ(${(fl*Math.sin(t*.9)*1.1).toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;s.dataset.ry=ry.toFixed(1);
  for(const g of s.querySelectorAll('.gl'))g.style.transform=`translateX(${(v*62).toFixed(1)}%)`;
  const f=s.querySelector('.foil');f.style.transform=`translate(${(v*24).toFixed(1)}%,${(rx*.3).toFixed(1)}%)`;f.style.opacity=(.08+Math.min(.34,Math.abs(v)*.55)).toFixed(2)}
function tick(now){if(!el?.isConnected){raf=0;return}
  const dt=Math.min(.05,(now-last)/1000);last=now;
  const float=goal&&!drag&&tx==null;fl+=((float?1:0)-fl)*(1-Math.exp(-dt*3));
  if(tx!=null){const k=1-Math.exp(-dt*9);rx+=(tx-rx)*k;ry+=(ty-ry)*k;if(Math.abs(tx-rx)+Math.abs(ty-ry)<.2){rx=tx;ry=ty;tx=ty=null}}
  else if(!drag){spin+=(goal-spin)*(1-Math.exp(-dt*1.25));ry+=spin*dt;if(goal)rx+=(BASE-rx)*(1-Math.exp(-dt*1.4))}   // 甩出去的速度慢慢收回自轉
  paint();if(!goal&&!drag&&tx==null&&fl<.004&&Math.abs(spin)<.5){fl=spin=0;paint();raf=0;return}
  raf=requestAnimationFrame(tick)}
const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
const to=(x,y)=>{goal=spin=0;if(calm.matches){rx=x;ry=y;fl=0;paint()}else{tx=x;ty=y;wake()}};
window.Slab={html,busy:()=>!!drag,reset(){goal=calm.matches?0:AUTO;spin=0;ry=-22;rx=BASE;tx=ty=null;wake()},state:()=>({ry,rx,spin,goal,fl}),flip(){to(-5,Math.round(((ty??ry)+180)/180)*180-16)},home(){const b=Math.round(ry/360)*360;to(0,b)},
 mount(){const n=document.querySelector('.stage');if(!n){el=null;return}
  if(el&&el!==n&&el.dataset.k==n.dataset.k)n.replaceWith(el);else el=n;                 // 同一張卡就沿用，刷新價格時不閃
  if(calm.matches)goal=0;
  el.onpointerdown=e=>{if(e.button)return;goal=spin=0;tx=ty=null;drag={x:e.clientX,y:e.clientY,rx,ry,p:[[e.timeStamp,e.clientX]]};try{el.setPointerCapture(e.pointerId)}catch(_){}wake()};
  el.onpointermove=e=>{if(!drag)return;ry=drag.ry+(e.clientX-drag.x)*.55;rx=Math.max(-55,Math.min(55,drag.rx-(e.clientY-drag.y)*.4));drag.p.push([e.timeStamp,e.clientX]);while(drag.p.length>2&&e.timeStamp-drag.p[0][0]>110)drag.p.shift();paint()};
  el.onpointerup=e=>{if(!drag)return;const p=drag.p,a=p[0],b=p.at(-1);drag=null;const v=b[0]>a[0]&&e.timeStamp-b[0]<90?(b[1]-a[1])/(b[0]-a[0])*550:0;   // 度／秒
   if(Math.abs(v)>40&&!calm.matches){spin=Math.max(-900,Math.min(900,v));goal=Math.sign(v)*AUTO}wake()};
  el.onpointercancel=()=>{drag=null;wake()};el.ondblclick=()=>Slab.flip();
  el.onkeydown=e=>{const d={ArrowLeft:[0,-20],ArrowRight:[0,20],ArrowUp:[12,0],ArrowDown:[-12,0]}[e.key];if(d){e.preventDefault();to(Math.max(-55,Math.min(55,(tx??rx)+d[0])),(ty??ry)+d[1])}};
  paint();wake()}};
})();
