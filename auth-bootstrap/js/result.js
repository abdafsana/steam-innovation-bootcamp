(function(){
  const q=(location.hash.slice(1)||new URLSearchParams(location.search).get('state')||'duplicate');
  let ctx={team:'Code Eagles',n:5,back:'team.html'};
  try{ctx={...ctx,...JSON.parse(sessionStorage.getItem('steam.result')||'{}')}}catch(e){}
  // registration finished: a new registration starts with all info sections unread again
  if(/success$/.test(q)){try{sessionStorage.removeItem('steam.read')}catch(e){}}
  const check=Icons.html('check');
  // demo: after a payment, link to the copy of the confirmation email
  const dm=new URLSearchParams(location.search).get('mail');
  const demoMail=/success$/.test(q)&&/^[0-9a-f-]{36}$/i.test(dm||'')?dm:null;
  const C={
    'duplicate':{art:'duplicate',tag:['warn','r.dup.tag'],t:'r.dup.t',d:'r.dup.d',a:[['pri','r.home','../index.html'],['sec','r.write','mailto:bootcamp@edu.az']]},
    'payment':{art:'payment',tag:['bad','r.pay.tag'],t:'r.pay.t',d:'r.pay.d',a:[['pri','r.pay.retry',null],['sec','r.pay.form','BACK']]},
    'full':{art:'full',tag:['info','r.full.tag'],t:'r.full.t',d:'r.full.d',a:[['pri','r.write','mailto:bootcamp@edu.az'],['sec','r.home','../index.html']]},
    'team-success':{art:'success',tag:['ok','r.tok.tag',1],t:'r.team.t',d:'r.team.d',a:[['pri','r.team.go','index.html'],['sec','r.home','../index.html']]},
    'solo-success':{art:'success',tag:['ok','r.tok.tag',1],t:'r.solo.t',d:'r.solo.d',a:[['pri','r.home','../index.html'],['sec','r.solo.rules','index.html']]}
  };
  const c=C[q]||C.duplicate;
  function render(){
    document.getElementById('art').style.backgroundImage=`url(assets/img/panel-${c.art}.svg)`;
    document.getElementById('art').style.backgroundColor={duplicate:'#fff6dc',payment:'#fdf0ed',full:'#e7f0ff',success:'#e6f6ea'}[c.art];
    const tag=document.getElementById('tag');tag.className='tag '+c.tag[0];tag.innerHTML=(c.tag[2]?check:'')+t(c.tag[1]);
    document.getElementById('title').textContent=t(c.t);
    document.getElementById('text').textContent=t(c.d,{team:ctx.team||'—',n:ctx.n});
    document.getElementById('actions').innerHTML=c.a.map(([k,l,h])=>`<a class="r-btn ${k}" href="${h==='BACK'?ctx.back:(h||ctx.retry||ctx.back)}">${t(l)}</a>`).join('')+(demoMail?`<a class="r-btn sec" href="/demo/mail/${demoMail}">${t('r.demo.mail')}</a>`:'');
    document.title='STEAM Innovation Bootcamp – '+t(c.t);
  }
  document.addEventListener('DOMContentLoaded',render);
  document.addEventListener('langchange',render);
})();
