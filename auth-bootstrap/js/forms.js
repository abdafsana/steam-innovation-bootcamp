(function(){
  const MODE=document.body.dataset.mode;
  const SOLO=MODE==='solo';
  const MIN_TEAM=3, MAX_TEAM=6, MIN_AGE=14, MAX_AGE=19;
  // backend address: empty = same server that serves this page
  const API=(window.STEAM_API_BASE||'').replace(/\/$/,'');
  const SCHOOLS=[
    'ADA School',
    'Azerbaijan British College',
    'Bakı Beynəlxalq Təhsil Kompleksi',
    'Bakı İstanbul Liseyi',
    'Bakı Modern Təhsil Kompleksi',
    'Baku International School (QSI)',
    'Baku Oxford School',
    'British School in Baku',
    'Canada Azerbaijan School',
    'Dünya Məktəbi',
    'European Azerbaijan School',
    'Evrika Liseyi',
    'Hədəf Liseyi',
    'XXI Century International Education and Innovation Centre',
    'İdrak Liseyi',
    'Kaspi International School',
    'LANDAU School',
    'Modern Innovations Lyceum (MIL)',
    'Müasir Təhsil Kompleksi (MTK)',
    'Oxbridge Academy',
    'SABIS SUN International School',
    'Smart School',
    'The International School of Azerbaijan (TISA)'
  ];
  const COUNTRIES=[['AZ','Azərbaycan','Azerbaijan'],['TR','Türkiyə','Türkiye'],['GE','Gürcüstan','Georgia'],['RU','Rusiya','Russia'],['UA','Ukrayna','Ukraine'],['KZ','Qazaxıstan','Kazakhstan'],['UZ','Özbəkistan','Uzbekistan'],['OTHER','Digər','Other']];
  // İ, I, ı and i all match each other in the school search
  const plain=s=>s.toLowerCase().replace(/i\u0307|ı/g,'i');
  const blank=()=>({name:'',gender:'',dob:'',cit:'',fin:'',email:'',school:'',grade:'',file:''});
  const FILES={};
  const S={members:SOLO?[blank()]:Array.from({length:5},blank),team:'',open:new Set(SOLO?[0]:[0,1]),show:false,teamErr:false};
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const lang=()=>I18n.get();
  const ord=n=>lang()==='az'?({1:'1-ci',2:'2-ci',3:'3-cü',4:'4-cü',5:'5-ci',6:'6-cı'}[n]+' üzv'):'Member '+n;

    function validDate(v){const m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(v);if(!m)return false;const d=+m[1],mo=+m[2],y=+m[3],dt=new Date(y,mo-1,d);return dt.getFullYear()===y&&dt.getMonth()===mo-1&&dt.getDate()===d&&y>=1990&&dt<=new Date()}
  function ageOf(v){const [d,m,y]=v.split('.').map(Number),n=new Date();let a=n.getFullYear()-y;if(n.getMonth()+1<m||(n.getMonth()+1===m&&n.getDate()<d))a--;return a}
  const touched=i=>Object.values(S.members[i]).some(Boolean);
  function validate(i){
    const m=S.members[i],e={};
    ['name','gender','dob','cit','fin','email','school','grade','file'].forEach(f=>{if(!String(m[f]).trim())e[f]='e.req'});
    if(!e.name&&!/^\p{L}[\p{L}'’\-.]*(\s+\p{L}[\p{L}'’\-.]*){2,}$/u.test(m.name.trim()))e.name='e.name';
    if(!e.dob&&!validDate(m.dob))e.dob='e.dob';
    if(!e.dob){const a=ageOf(m.dob);if(a<MIN_AGE||a>MAX_AGE)e.dob='e.age'}
    if(!e.fin&&!/^[A-Z0-9]{7}$/.test(m.fin))e.fin='e.fin';
    if(!e.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.email.trim()))e.email='e.email';
    if(!SOLO){
      for(let j=0;j<i;j++){const o=S.members[j];
        if(!e.fin&&m.fin&&o.fin===m.fin)e.fin='e.dupfin';
        if(!e.email&&m.email&&o.email.trim().toLowerCase()===m.email.trim().toLowerCase())e.email='e.dupmail';}
    }
    return e;
  }
  const complete=i=>!Object.keys(validate(i)).length;
  const required=i=>SOLO||i<MIN_TEAM;

    function fieldsHTML(i){
    const m=S.members[i];
    const fl=(f,label,ctrl,cls='col-12 col-md-6 col-lg-4')=>`<div class="${cls}"><div class="field" data-f="${f}"><label class="f-label" for="${f}-${i}"><span>${label}</span><i>*</i></label>${ctrl}<div class="f-err" role="alert">${Icons.html('alert')}<span></span></div></div></div>`;
    const inp=(f,ph,ex='')=>`<input class="f-in" id="${f}-${i}" data-f="${f}" data-m="${i}" value="${esc(m[f])}" placeholder="${esc(t(ph))}" autocomplete="off" ${ex}>`;
    const seg=(f,vals)=>`<div class="seg" role="radiogroup" data-f="${f}" data-m="${i}">${vals.map(([v,l])=>`<button type="button" role="radio" aria-checked="${m[f]==v}" class="${m[f]==v?'on':''}" data-v="${v}">${l}</button>`).join('')}</div>`;
    const cit=`<div class="select-wrap"><select class="f-in ${m.cit?'':'empty'}" id="cit-${i}" data-f="cit" data-m="${i}"><option value="">${t('f.cit.ph')}</option>${COUNTRIES.map(c=>`<option value="${c[0]}" ${m.cit===c[0]?'selected':''}>${lang()==='az'?c[1]:c[2]}</option>`).join('')}</select>${Icons.html('down')}</div>`;
    const school=`<div class="select-wrap"><button type="button" class="f-in select-btn" id="school-${i}" data-f="school" data-m="${i}" aria-haspopup="listbox" aria-expanded="false"><span class="v ${m.school?'':'ph'}">${esc(m.school||t('f.school.ph'))}</span>${Icons.html('down')}</button><div class="menu" role="listbox"><div class="s-search">${Icons.html('search')}<input type="text" data-search placeholder="${esc(t('search.ph'))}" aria-label="${esc(t('search.ph'))}"></div><div class="list"></div><div class="foot-note">${t('search.foot')}</div></div></div>`;
    const file=`<label class="drop" data-f="file" data-m="${i}">${Icons.html('upload')}<span>${m.file?`<b>${esc(m.file)} · ${t('f.id.done')}</b>`:`<b>${t('f.id.ph')}</b>`}<small>${t('f.id.sub')}</small></span><input type="file" accept="image/png,image/jpeg" data-f="file" data-m="${i}"></label>`;
    return `<div class="row rowf">
      ${fl('name',t('f.name'),inp('name','f.name.ph'))}
      ${fl('gender',t('f.gender'),seg('gender',[['F',t('f.F')],['M',t('f.M')]]))}
      ${fl('dob',t('f.dob'),inp('dob','f.dob.ph','inputmode="numeric" maxlength="10"'))}
      ${fl('cit',t('f.cit'),cit)}
      ${fl('fin',t('f.fin'),inp('fin','f.fin.ph','maxlength="7" style="text-transform:uppercase"'))}
      ${fl('email',t('f.email'),inp('email','f.email.ph','type="email" inputmode="email"'))}
      ${fl('school',SOLO?t('f.school'):t('f.school2'),school)}
      ${fl('grade',t('f.grade'),seg('grade',[9,10,11,12].map(g=>[g,g])))}
      ${fl('file',t('f.id'),file)}
    </div>`;
  }
  function memberHTML(i){
    if(SOLO)return `<div class="panel pad" id="m-0"><div class="panel-title mb-3">${Icons.html('user')}<span>${t('i.info')}</span></div>${fieldsHTML(0)}</div>`;
    return `<div class="member" id="m-${i}"><button type="button" class="m-head" data-toggle="${i}" aria-expanded="false" aria-controls="b-${i}"><span class="m-num">${i+1}</span><span class="m-name"></span><span class="m-badge" hidden></span>${Icons.html('down').replace('class="i"','class="i m-chev"')}</button><div class="m-body" id="b-${i}">${fieldsHTML(i)}</div></div>`;
  }
  function renderAll(){
    const box=$('#members');box.innerHTML=S.members.map((_,i)=>memberHTML(i)).join('');
    S.members.forEach((_,i)=>{paintMember(i);paintErrors(i);paintMenu(i)});
    const add=$('#add-member');if(add){add.hidden=S.members.length>=MAX_TEAM;$('b',add).textContent=t('m.add',{n:S.members.length+1})}
  }

    function paintMember(i){
    if(SOLO)return;
    const el=$('#m-'+i),m=S.members[i],open=S.open.has(i),has=touched(i),done=complete(i);
    el.classList.toggle('is-open',open);
    el.classList.toggle('done',done);
    el.classList.toggle('active',has&&!done&&!(S.show&&Object.keys(validate(i)).length));
    const err=S.show&&has&&Object.keys(validate(i)).length>0;
    const missing=S.show&&!has&&required(i);
    el.classList.toggle('has-error',err);el.classList.toggle('missing',missing);
    $('.m-head',el).setAttribute('aria-expanded',open);
    const w=m.name.trim().split(/\s+/).filter(Boolean);
    const title=w.join(" "); // shown as typed: Soyad Ad Ata adı
    const nm=$('.m-name',el);
    if(title)nm.innerHTML=`<b>${esc(title)}</b>`;
    else nm.innerHTML=`<b>${ord(i+1)}</b><small>${i<MIN_TEAM?t('m.empty'):t('m.opt')}</small>`;
    const b=$('.m-badge',el);b.className='m-badge';
    if(missing){b.hidden=false;b.textContent=t('m.miss');b.classList.add('missing')}
    else if(!has&&required(i)&&i>=1){b.hidden=false;b.textContent=t('m.req');b.classList.add('required')}
    else if(!has&&!required(i)){b.hidden=false;b.textContent=t('m.optb')}
    else b.hidden=true;
    b.style.marginLeft='auto';
    $('.m-chev',el).style.marginLeft=b.hidden?'auto':'0';
  }
  function paintErrors(i){
    const e=S.show&&(touched(i)||required(i))?validate(i):{};
    $$(`#m-${i} .field`).forEach(f=>{
      const k=e[f.dataset.f];f.classList.toggle('invalid',!!k);
      const sp=$('.f-err span',f);sp.textContent=k?t(k,{min:MIN_AGE,max:MAX_AGE}):'';
    });
  }
  function paintMenu(i){
    const root=$('#m-'+i);if(!root)return;const list=$('.menu .list',root),q=$('[data-search]',root).value.trim().toLowerCase();
    const items=SCHOOLS.filter(s=>plain(s).includes(plain(q)));
    list.innerHTML=items.length?items.map(s=>`<button type="button" class="opt-i ${S.members[i].school===s?'sel':''}" role="option" data-school="${esc(s)}">${esc(s)}</button>`).join(''):`<div class="none">${t('search.none')}</div>`;
  }
  function closeMenus(except){$$('.menu.show').forEach(m=>{if(m!==except){m.classList.remove('show');m.previousElementSibling.setAttribute('aria-expanded','false')}})}
  function set(i,f,v){S.members[i][f]=v;paintMember(i);if(S.show)S.members.forEach((_,j)=>{paintMember(j);paintErrors(j)})}

    document.addEventListener('click',e=>{
    const tg=e.target.closest('[data-toggle]');
    if(tg){const i=+tg.dataset.toggle;S.open.has(i)?S.open.delete(i):S.open.add(i);paintMember(i);return}
    const sb=e.target.closest('.seg button');
    if(sb){const g=sb.parentElement;$$('button',g).forEach(b=>{const on=b===sb;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});set(+g.dataset.m,g.dataset.f,sb.dataset.v);return}
    const sel=e.target.closest('.select-btn');
    if(sel){const menu=sel.nextElementSibling,show=!menu.classList.contains('show');closeMenus(menu);menu.classList.toggle('show',show);sel.setAttribute('aria-expanded',show);if(show){const s=$('[data-search]',menu);s.value='';paintMenu(+sel.dataset.m);setTimeout(()=>s.focus(),0)}return}
    const so=e.target.closest('[data-school]');
    if(so){const i=+so.closest('.field').querySelector('.select-btn').dataset.m,btn=so.closest('.select-wrap').querySelector('.select-btn');
      const v=$('.v',btn);v.textContent=so.dataset.school;v.classList.remove('ph');closeMenus();set(i,'school',so.dataset.school);btn.focus();return}
    if(!e.target.closest('.menu'))closeMenus();
    if(e.target.closest('#add-member')){S.members.push(blank());S.open.add(S.members.length-1);renderAll();const last=$('#m-'+(S.members.length-1));last&&last.scrollIntoView({behavior:'smooth',block:'center'});return}
    if(e.target.closest('#submit'))submit();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenus()});
  document.addEventListener('input',e=>{
    const el=e.target;
    if(el.id==='team-name'){S.team=el.value;if(S.teamErr)paintTeam();return}
    if(el.matches('[data-search]')){paintMenu(+el.closest('.field').querySelector('.select-btn').dataset.m);return}
    if(!el.matches('input[data-f]'))return;
    const f=el.dataset.f;let v=el.value;
    if(f==='dob'){const d=v.replace(/\D/g,'').slice(0,8);v=d.length>4?`${d.slice(0,2)}.${d.slice(2,4)}.${d.slice(4)}`:d.length>2?`${d.slice(0,2)}.${d.slice(2)}`:d;el.value=v}
    if(f==='fin'){v=v.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,7);el.value=v}
    set(+el.dataset.m,f,v);
  });
  document.addEventListener('change',e=>{
    const el=e.target;
    if(el.matches('select[data-f]')){el.classList.toggle('empty',!el.value);set(+el.dataset.m,el.dataset.f,el.value)}
    else if(el.matches('input[type=file]'))takeFile(el,el.files[0]);
  });
  ['dragover','dragleave','drop'].forEach(ev=>document.addEventListener(ev,e=>{
    const d=e.target.closest&&e.target.closest('.drop');if(!d)return;
    e.preventDefault();d.classList.toggle('over',ev==='dragover');
    if(ev==='drop')takeFile($('input',d),e.dataTransfer.files[0]);
  }));
  function takeFile(input,file){
    if(!file)return;const i=+input.dataset.m,field=input.closest('.field');
    let k=null;if(!/^image\/(png|jpeg)$/.test(file.type))k='e.type';else if(file.size>5*1024*1024)k='e.size';
    if(k){input.value='';field.classList.add('invalid');$('.f-err span',field).textContent=t(k);return}
    FILES[i]=file;$('.drop span',field).innerHTML=`<b>${esc(file.name)} · ${t('f.id.done')}</b><small>${t('f.id.sub')}</small>`;
    field.classList.remove('invalid');set(i,'file',file.name);
  }
  function paintTeam(){const f=$('#team-field');if(!f)return;const bad=S.teamErr&&!S.team.trim();f.classList.toggle('invalid',bad);$('.f-err span',f).textContent=bad?t('e.req'):''}

    function submit(){
    S.show=true;S.teamErr=true;
    let firstBad=null;
    const teamBad=!SOLO&&!S.team.trim();
    const idx=S.members.map((_,i)=>i);
    const bad=idx.filter(i=>(required(i)||touched(i))&&!complete(i));
    bad.forEach(i=>S.open.add(i));
    idx.forEach(i=>{paintMember(i);paintErrors(i)});paintTeam();
    if(teamBad||bad.length){
      toast(t('e.toast'));
      firstBad=$('.field.invalid');if(firstBad)firstBad.scrollIntoView({behavior:'smooth',block:'center'});
      return;
    }
    const btn=$('#submit');btn.disabled=true;btn.firstElementChild.textContent=t('btn.sending');
    const members=idx.filter(i=>touched(i));
    const data={kind:SOLO?'solo':'team',team:S.team.trim(),members:members.map(i=>{const m=S.members[i];return{name:m.name,gender:m.gender,dob:m.dob,cit:m.cit,fin:m.fin,email:m.email,school:m.school,grade:m.grade}})};
    const fd=new FormData();fd.append('data',JSON.stringify(data));
    members.forEach((i,k)=>fd.append('file_'+k,FILES[i]));
    const fail=msg=>{btn.disabled=false;btn.firstElementChild.textContent=t('btn.finish');toast(msg)};
    fetch(API+'/api/register',{method:'POST',body:fd}).then(r=>r.json().then(d=>({ok:r.ok,d}))).then(({ok,d})=>{
      const ctx={team:S.team.trim(),n:members.length,back:SOLO?'individual.html':'team.html',retry:d.retryUrl?API+d.retryUrl:null};
      try{sessionStorage.setItem('steam.result',JSON.stringify(ctx))}catch(e){}
      if(d.status==='payment_required'){location.href=API+d.payUrl;return}
      if(d.status==='duplicate'||d.status==='full'){location.href='result.html#'+d.status;return}
      if(d.status==='invalid'&&d.errors){
        // the server found a problem the form missed: show it on the right field
        Object.entries(d.errors).forEach(([k,e])=>{const i=members[+k];if(i===undefined||typeof e!=='object')return;S.open.add(i);paintMember(i);
          Object.entries(e).forEach(([f,code])=>{const fe=$('#m-'+i+' .field[data-f="'+f+'"]');if(fe){fe.classList.add('invalid');$('.f-err span',fe).textContent=t(code)}})});
        if(d.errors.team){S.teamErr=true;paintTeam()}
        return fail(t('e.toast'));
      }
      if(d.status==='rate_limited')return fail(t('e.rate'));
      fail(t('e.net'));
    }).catch(()=>fail(t('e.net')));
  }
  document.addEventListener('DOMContentLoaded',()=>{
    renderAll();
  });
  // back/forward cache would bring back a form that already shows errors: load it fresh instead
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  document.addEventListener('langchange',()=>{
    renderAll();paintTeam();
  });
})();
