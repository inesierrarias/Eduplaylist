(function(){
  'use strict';
  const {TOPICS,BACKGROUND,DEFAULT,DEMOS,rank,validate}=EDU;
  let courses=validate(JSON.parse(document.getElementById('data').textContent));
  let state=structuredClone(DEFAULT),activeDemo=null,order='match';
  const el=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=n=>Number(n.toFixed(1)).toString();
  const Q={level:[['start','Just starting'],['some','Some background'],['adv','Already studied ML']],style:[['theory','Theory'],['balanced','Balanced'],['hands','Hands-on']],coding:[['little','Very little'],['some','Some'],['lots','Lots']],lang:[['English','English'],['Italian','Italian'],['any','Either']],sem:[['autumn','Autumn'],['spring','Spring'],['any','Either']]};
  function checks(items,prefix){return Object.entries(items).map(([k,v])=>`<label class="chip"><input type="checkbox" data-group="${prefix}" value="${k}"><span>${esc(v)}</span></label>`).join('');}
  el('themes').innerHTML=checks(TOPICS,'themes');el('background').innerHTML=checks(BACKGROUND,'background');
  for(const [name,opts]of Object.entries(Q))el(name).innerHTML=opts.map(([k,v])=>`<label><input type="radio" name="${name}" value="${k}"><span>${esc(v)}</span></label>`).join('');
  function paint(){
    document.querySelectorAll('[data-group]').forEach(e=>{e.checked=state[e.dataset.group].includes(e.value);});
    document.querySelectorAll('input[type=radio]').forEach(e=>{e.checked=state[e.name]===e.value;});
    for(const k of ['strictSemester','light'])el(k).checked=state[k];
    el('strictSemester').disabled=state.sem==='any';
    document.querySelectorAll('[data-demo]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.demo===activeDemo)));
    document.querySelectorAll('[data-order]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.order===order)));
  }
  function card({c,r},index){
    const status={verified:'Verified on the 2026/27 course page (Dec 2026)','previous-year':'Description from 2025/26',short:'Short description only'}[c.status];
    const scales=['difficulty','math','programming','practical'].map(k=>`<div class="scale"><div class="k">${{difficulty:'Difficulty',math:'Math',programming:'Coding',practical:'Practical'}[k]}</div><strong>${c[k]}/5</strong></div>`).join('');
    return `<li class="card"><div class="rank">${String(index+1).padStart(2,'0')}</div><div><div class="ctop"><h3>${esc(c.title)}</h3><div class="match" title="Rule-based match points, not a probability">${fmt(r.s)} / 12 points<span class="bar" aria-hidden="true"><i style="width:${100*r.s/12}%"></i></span></div></div>
      <div class="meta"><span>${esc(c.code)}</span><span>${c.ects} ECTS</span><span>${c.semester==='autumn'?'Autumn':'Spring'}</span><span>${{both:'Bachelor & Master',master:'Master',bachelor:'Bachelor'}[c.level]}</span><span>${esc(c.language)}</span></div>
      <div class="desc"><span class="desc-lbl">Short description</span><p>${esc(c.description)}</p></div><ul class="why">${r.pos.map(p=>`<li class="pos"><span class="ic" aria-hidden="true">✓</span><span>${esc(p)}</span></li>`).join('')}${r.neg.map(p=>`<li class="neg"><span class="ic" aria-hidden="true">!</span><span>${esc(p)}</span></li>`).join('')}</ul>
      <div class="tags">${c.skills.slice(0,7).map(k=>`<span class="tag">${esc(k)}</span>`).join('')}</div>
      <div class="badges"><span class="badge ${c.status==='verified'?'ok':'warn'}">${esc(status)}</span>${c.note?`<span class="badge neutral">${esc(c.note)}</span>`:''}</div>
      <details class="more"><summary>Course details and score</summary><dl class="dl"><dt>Learning outcomes</dt><dd>${c.outcomes&&c.outcomes.length?`<ul class="outc">${c.outcomes.map(o=>`<li>${esc(o)}</li>`).join('')}</ul>`:'Not published yet'}</dd><dt>Programme</dt><dd>${esc(c.programme)}</dd><dt>Teaching</dt><dd>${esc(c.format)}</dd><dt>Exam</dt><dd>${esc(c.exam)}</dd><dt>Source background</dt><dd>${esc(c.prereq)}</dd><dt>All topics</dt><dd>${esc(c.skills.join(', '))}</dd><dt>Points</dt><dd>Topics ${fmt(r.parts.topics)}/6; level ${fmt(r.parts.level)}/2; style ${fmt(r.parts.style)}/2; coding ${fmt(r.parts.coding)}/2${r.penalty?'; semester −2':''}.</dd></dl>
      <div class="scales">${scales}</div><p class="est">Ratings and background mappings are team interpretations. Background checks guide preparation; they do not establish admission eligibility.</p></details>
      <div class="links">${c.detailsUrl?`<a class="go" href="${esc(c.detailsUrl)}" target="_blank" rel="noopener noreferrer">Open course details <span aria-hidden="true">↗</span></a>`:`<span class="go off" title="PoliMi has not published the details page yet">Course details not published yet</span>`}<a class="go2" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Course overview</a></div><p class="linkhint">Link not working? Search course code <b>${esc(c.code)}</b> in PoliMi's course catalogue.</p></div></li>`;
  }
  function listMarkup(items){
    if(order==='match')return items.map(card).join('');
    let index=0;return ['autumn','spring'].map(sem=>{const group=items.filter(x=>x.c.semester===sem).sort((a,b)=>a.c.difficulty-b.c.difficulty||b.r.s-a.r.s);return group.length?`<li class="side"><span>${sem==='autumn'?'Autumn':'Spring'} semester</span></li>`+group.map(x=>card(x,index++)).join(''):'';}).join('');
  }
  function render(){
    paint();
    const hasTopics=state.themes.length>0;el('pathnote').hidden=order!=='semester';
    el('checkSection').hidden=true;el('hiddenWrap').hidden=true;
    if(!hasTopics){el('rsum').textContent=`${courses.length} courses · select an area or try an example`;el('list').innerHTML='<li class="empty">What would you like to learn? Select at least one area to see course suggestions.</li>';return;}
    const result=rank(courses,state);
    el('rsum').textContent=`${result.suggested.length} suggestions · ${result.check.length} to check first · ${result.excluded.length} outside your requirements`;
    el('list').innerHTML=result.suggested.length?listMarkup(result.suggested):'<li class="empty">No suggestions with the current selections and background. Review the courses below, add foundations you have already studied, or relax a requirement.</li>';
    el('checkSection').hidden=!result.check.length;el('checkList').innerHTML=listMarkup(result.check);
    el('hiddenWrap').hidden=!result.excluded.length;
    el('hiddenSum').textContent=`Why ${result.excluded.length} courses were left out`;
    el('hiddenList').innerHTML=result.excluded.map(({c,r})=>`<li><b>${esc(c.title)}</b>: ${r.out.map(esc).join('; ')}</li>`).join('');
  }
  el('q').addEventListener('change',e=>{const t=e.target;if(t.dataset.group)state[t.dataset.group]=[...document.querySelectorAll(`[data-group="${t.dataset.group}"]:checked`)].map(x=>x.value);else if(t.type==='radio')state[t.name]=t.value;else if(['strictSemester','light'].includes(t.id))state[t.id]=t.checked;activeDemo=null;render();});
  el('q').addEventListener('submit',e=>e.preventDefault());
  el('reset').addEventListener('click',()=>{state=structuredClone(DEFAULT);activeDemo=null;order='match';render();});
  document.querySelectorAll('[data-demo]').forEach(b=>b.addEventListener('click',()=>{state=structuredClone(DEMOS[b.dataset.demo]);activeDemo=b.dataset.demo;render();}));
  document.querySelectorAll('[data-order]').forEach(b=>b.addEventListener('click',()=>{order=b.dataset.order;render();}));
  el('importData').addEventListener('change',async e=>{
    const file=e.target.files[0];if(!file)return;
    try{const next=validate(JSON.parse(await file.text()));courses=next;catOpen=null;renderCatalogue();el('dataMessage').textContent=`Loaded ${courses.length} courses for this session. The saved HTML file has not changed.`;render();}
    catch(err){el('dataMessage').textContent=`Could not load dataset: ${err.message}`;}
    e.target.value='';
  });

  /* ---------- catalogue view ---------- */
  const STATUS_SHORT={verified:['ok','Verified 2026/27'],'previous-year':['warn','2025/26 description'],short:['warn','Short description only']};
  let catOpen=null;
  function renderCatalogue(){
    el('catCount').textContent=courses.length;
    const q=(el('catSearch').value||'').trim().toLowerCase();
    const rows=courses.filter(c=>!q||[c.title,c.code,c.description,...c.skills,...c.themes.map(t=>TOPICS[t])].join(' ').toLowerCase().includes(q))
      .sort((a,b)=>a.title.localeCompare(b.title));
    el('catBody').innerHTML=rows.length?rows.map((c,ri)=>{const st=STATUS_SHORT[c.status];const open=catOpen===c.code;
      return `<tr class="crow${ri%2?' zebra':''}${open?' open':''}" data-code="${esc(c.code)}" tabindex="0" aria-expanded="${open}"><td data-label="Course"><b>${esc(c.title)}</b><div class="ccode">${esc(c.code)}</div></td><td data-label="Topics">${c.themes.map(t=>`<span class="tag">${esc(TOPICS[t])}</span>`).join(' ')}</td><td data-label="Semester">${c.semester==='autumn'?'Autumn':'Spring'}</td><td data-label="ECTS" class="num">${c.ects}</td><td data-label="Level">${{both:'Bachelor & Master',master:'Master',bachelor:'Bachelor'}[c.level]}</td><td data-label="Language">${esc(c.language)}</td><td data-label="Status"><span class="badge ${st[0]}">${st[1]}</span></td><td data-label="Links" class="clinks">${c.detailsUrl?`<a href="${esc(c.detailsUrl)}" target="_blank" rel="noopener noreferrer">Details</a>`:''}<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Overview</a></td></tr>`+
      (open?`<tr class="cdesc"><td colspan="8"><div class="desc"><span class="desc-lbl">Short description</span><p>${esc(c.description)}</p></div><p class="cmeta"><b>Prerequisites:</b> ${esc(c.prereq)} · <b>Teaching:</b> ${esc(c.format)} · <b>Exam:</b> ${esc(c.exam)}</p></td></tr>`:'');}).join('')
      :'<tr><td colspan="8" class="empty">No course matches your search.</td></tr>';
  }
  el('catSearch').addEventListener('input',renderCatalogue);
  el('catBody').addEventListener('click',e=>{if(e.target.closest('a'))return;const r=e.target.closest('tr.crow');if(!r)return;catOpen=catOpen===r.dataset.code?null:r.dataset.code;renderCatalogue();});
  el('catBody').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('tr.crow')){e.preventDefault();e.target.click();}});
  function showView(v){
    for(const name of ['find','catalogue']){el('view-'+name).hidden=name!==v;el('tab-'+name).setAttribute('aria-selected',String(name===v));}
  }
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{showView(b.dataset.view);try{history.replaceState(null,'',b.dataset.view==='catalogue'?'#catalogue':location.pathname+location.search);}catch(_){}}));
  if(location.hash==='#catalogue')showView('catalogue');
  renderCatalogue();

  /* ---------- mobile helpers ---------- */
  const mq=window.matchMedia('(max-width:640px)');
  const results=document.querySelector('section.results');
  const jump=el('jumpBar');
  function goResults(){results.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}
  el('jumpBtn').addEventListener('click',goResults);
  el('editBtn').addEventListener('click',()=>el('q').scrollIntoView({behavior:'smooth',block:'start'}));
  function updateJump(){
    if(!mq.matches||el('view-find').hidden){jump.hidden=true;return;}
    const top=results.getBoundingClientRect().top;
    jump.hidden=top<window.innerHeight*0.85;
    const n=(el('rsum').textContent.match(/^(\d+)\s+suggestion/)||[])[1];
    el('jumpBtn').textContent=n?`See ${n} suggestion${n==='1'?'':'s'} ↓`:'See suggestions ↓';
  }
  window.addEventListener('scroll',updateJump,{passive:true});
  window.addEventListener('resize',updateJump);
  document.querySelectorAll('[data-demo]').forEach(b=>b.addEventListener('click',()=>{if(mq.matches)setTimeout(goResults,60);}));
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setTimeout(updateJump,0)));
  el('q').addEventListener('change',()=>setTimeout(updateJump,0));
  el('list').addEventListener('click',e=>{const d=e.target.closest('.desc');if(d&&mq.matches)d.classList.toggle('open');});
  setTimeout(updateJump,0);
  render();
})();
