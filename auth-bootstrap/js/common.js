(function(){
  const hex=c=>`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 35 11.5v17L20 37 5 28.5v-17z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/></svg>`;
  document.addEventListener('DOMContentLoaded',()=>{
    const bg=document.querySelector('.auth-bg');
    if(bg){[['d1','#2eaa4a'],['d2','#e8452c'],['d3','#8a5cf6'],['d4','#29a9f0']].forEach(([c,col])=>{const d=document.createElement('div');d.className='deco '+c;d.innerHTML=hex(col);bg.prepend(d)})}
    document.querySelectorAll('[data-feedback]').forEach(b=>b.addEventListener('click',feedback));
  });
  let tt;
  window.toast=function(msg){let el=document.querySelector('.toast-box');if(!el){el=document.createElement('div');el.className='toast-box';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=msg;requestAnimationFrame(()=>el.classList.add('show'));clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('show'),3200)};
  function feedback(){
    const o=document.createElement('div');o.className='auth-bg';o.style.cssText='position:fixed;inset:0;z-index:90;background:rgba(11,37,89,.7);min-height:0';
    o.innerHTML=`<div class="card-modal" style="max-width:440px" role="dialog" aria-modal="true"><h2 class="font-head" style="font-size:20px;font-weight:800">${t('fb.t')}</h2><textarea class="f-in" rows="4" placeholder="${t('fb.ph')}" style="resize:vertical"></textarea><div class="d-flex gap-2"><button class="btn-sec flex-fill justify-content-center" data-x>${t('fb.close')}</button><button class="btn-pri flex-fill justify-content-center" data-s>${t('fb.send')}</button></div></div>`;
    document.body.appendChild(o);o.querySelector('textarea').focus();
    o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-x]'))o.remove();if(e.target.closest('[data-s]')){o.remove();toast(t('fb.thx'))}});
    o.addEventListener('keydown',e=>{if(e.key==='Escape')o.remove()});
  }
})();
