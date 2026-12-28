(function(){
  const KEY='steam.read', ICONS=['user','calendar','list'];
  let read=[false,false,false], open=-1;
  try{read=JSON.parse(sessionStorage.getItem(KEY))||read}catch(e){}
  const $=id=>document.getElementById(id);
  function save(){try{sessionStorage.setItem(KEY,JSON.stringify(read))}catch(e){}}
  function renderSections(){
    $('sections').innerHTML=[1,2,3].map((n,i)=>`<button type="button" class="sec ${read[i]?'read':''}" data-i="${i}">
      ${Icons.html(ICONS[i])}
      <span class="tx"><b>${t('s'+n+'.t')}</b><span>${t('s'+n+'.d')}</span></span>
      <span class="go">${read[i]?`${t('read')}<span class="tick">${Icons.html('check')}</span>`:`${t('open')}${Icons.html('right')}`}</span></button>`).join('');
    document.querySelectorAll('#progress i').forEach((e,i)=>e.classList.toggle('on',read[i]));
    const all=read.every(Boolean), agree=$('agree');
    agree.disabled=!all;
    if(!all)agree.checked=false;
    $('consent').classList.toggle('disabled',!all);
    $('consent').classList.toggle('checked',agree.checked);
    $('continue').disabled=!(all&&agree.checked);
    $('continue').querySelector('.i').style.display=$('continue').disabled?'':'none';
    $('hint').style.display=all?'none':'';
  }
  function showSheet(i){
    open=i;const n=i+1;
    $('sheet-title').textContent=t('s'+n+'.t');$('sheet-sub').textContent=t('s'+n+'.sub');
    $('sheet-count').textContent=n+' / 3';
    const ic=$('sheet-icon');ic.dataset.icon=ICONS[i];ic.removeAttribute('data-done');ic.innerHTML='';Icons.paint($('sheet'));
    $('sheet-list').innerHTML=t('s'+n+'.i').map((x,k)=>`<li><em>${k+1}</em><span>${x}</span></li>`).join('');
    $('sheet-note').textContent=t('closenote',{n:t('s'+n+'.t')});
    $('welcome').hidden=true;$('sheet').hidden=false;$('sheet').scrollTop=0;$('sheet-done').focus();
  }
  function closeSheet(done){if(done===true&&open>-1){read[open]=true;save()}open=-1;$('sheet').hidden=true;$('welcome').hidden=false;renderSections()}
  document.addEventListener('DOMContentLoaded',()=>{
    renderSections();
    $('sections').addEventListener('click',e=>{const b=e.target.closest('.sec');if(b)showSheet(+b.dataset.i)});
    $('agree').addEventListener('change',renderSections);
    ['sheet-back','sheet-x'].forEach(id=>$(id).addEventListener('click',()=>closeSheet(false)));
    $('sheet-done').addEventListener('click',()=>closeSheet(true)); // only this button marks the section as read
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open>-1)closeSheet(false)});
    $('continue').addEventListener('click',()=>{if(!$('continue').disabled)location.href='choose.html'});
  });
  document.addEventListener('langchange',()=>{renderSections();if(open>-1)showSheet(open)});
})();
