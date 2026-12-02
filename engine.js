/* Pure, deterministic matching rules. Background mappings are team interpretations. */
(function(root){
  'use strict';
  const TOPICS = {foundations:'AI fundamentals',ml:'Machine learning',dl:'Deep learning',llm:'Language models & agents',vision:'Computer vision',data:'Data, databases & statistics',applied:'Applied AI & AI systems',human:'Human-centred AI & design',theory:'Math & theory'};
  const BACKGROUND = {coding:'Programming',math:'Calculus & linear algebra',stats:'Probability & statistics',logic:'Propositional logic',sql:'Databases & SQL',ml:'Machine learning',mining:'Data mining',dl:'Neural networks & deep learning',algorithms:'Algorithms',physics:'Physics & geometry',numerical:'Numerical methods',gis:'GIS',embedded:'Embedded systems'};
  const DEFAULT = {themes:[],level:'some',style:'balanced',coding:'some',lang:'any',sem:'any',strictSemester:true,light:false,background:[]};
  const DEMOS = {
    beginner:{...DEFAULT,themes:['foundations','data'],level:'start',coding:'little'},
    theory:{...DEFAULT,themes:['ml','theory'],level:'adv',style:'theory',lang:'English',background:['coding','math','stats','logic','sql','ml','mining','dl','algorithms','numerical']},
    handson:{...DEFAULT,themes:['data','applied','vision'],style:'hands',coding:'lots',lang:'English',sem:'autumn',light:true,background:['coding','math','stats','sql','ml','algorithms','physics','gis']}
  };
  function score(c,state){
    const out=[];
    if(state.lang!=='any'&&c.language!==state.lang)out.push(`Teaching language: ${c.language}`);
    const hits=c.themes.filter(t=>state.themes.includes(t));
    if(state.themes.length&&!hits.length)out.push('Outside your selected areas');
    if(state.sem!=='any'&&state.strictSemester&&c.semester!==state.sem)out.push(`Offered in ${c.semester}, not ${state.sem}`);
    if(state.light&&c.ects>=10)out.push(`${c.ects} ECTS exceeds your selected limit (under 10 ECTS)`);
    if(out.length)return {out};
    const ideal={level:{start:2,some:3,adv:4}[state.level],style:{theory:1,balanced:3,hands:5}[state.style],coding:{little:1,some:3,lots:5}[state.coding]};
    const fit=(a,b)=>[2,1.5,1,0,0][Math.min(4,Math.abs(a-b))];
    const parts={topics:state.themes.length?6*Math.min(hits.length,2)/Math.min(state.themes.length,2):0,level:fit(c.difficulty,ideal.level),style:fit(c.practical,ideal.style),coding:fit(c.programming,ideal.coding)};
    const pos=[],neg=[];
    if(hits.length)pos.push(`Matches ${hits.map(t=>TOPICS[t]).join(' and ')}`);
    if(parts.level>=1.5)pos.push(`Estimated difficulty fits your starting point (${c.difficulty}/5)`);
    else neg.push(c.difficulty>ideal.level?`Estimated difficulty may be demanding (${c.difficulty}/5)`:`Estimated difficulty may be below your preferred level (${c.difficulty}/5)`);
    if(parts.style>=1.5)pos.push('Practical orientation is close to your preference');
    else neg.push('Practical orientation differs from your preference');
    if(parts.coding>=1.5)pos.push('Estimated coding load is close to your preference');
    else neg.push(`Estimated coding load differs from your preference (${c.programming}/5)`);
    let penalty=0;
    if(state.sem!=='any'&&!state.strictSemester&&c.semester!==state.sem){penalty=2;neg.push(`Offered in ${c.semester}; included because other semesters are allowed`);}
    const bg=c.matchingBackground;
    const missing=bg.expected.filter(k=>!state.background.includes(k));
    const recommended=bg.recommended.filter(k=>!state.background.includes(k));
    const tooHard=c.difficulty-ideal.level>=2;
    if(tooHard)neg.push(`Much more demanding than your starting point (${c.difficulty}/5)`);
    if(missing.length)neg.push(`Background to check first: ${missing.map(k=>BACKGROUND[k]).join(', ')}`);
    if(recommended.length)neg.push(`Recommended preparation: ${recommended.map(k=>BACKGROUND[k]).join(', ')}`);
    if(bg.unknown)neg.push('Prerequisites are not published yet');
    if(c.status==='previous-year')neg.push('Course description is from 2025/26; current details need checking');
    if(c.status==='short')neg.push('Only a short course description is available');
    return {out:null,s:Math.max(0,Object.values(parts).reduce((a,b)=>a+b,0)-penalty),parts,penalty,pos,neg,hits,missing,recommended,tooHard,readiness:missing.length||bg.unknown||tooHard?'check':'suggest'};
  }
  function rank(courses,state){
    const all=courses.map(c=>({c,r:score(c,state)}));
    const sort=(a,b)=>b.r.s-a.r.s||a.c.difficulty-b.c.difficulty||a.c.code.localeCompare(b.c.code);
    return {suggested:all.filter(x=>!x.r.out&&x.r.readiness==='suggest').sort(sort),check:all.filter(x=>!x.r.out&&x.r.readiness==='check').sort(sort),excluded:all.filter(x=>x.r.out)};
  }
  function validate(data){
    if(!Array.isArray(data)||!data.length||data.length>500)throw Error('Use a non-empty course array (up to 500 courses).');
    const codes=new Set();
    for(const c of data){
      if(!/^\d{6}$/.test(c.code)||codes.has(c.code))throw Error('Course codes must be unique six-digit strings.');
      codes.add(c.code);
      for(const k of ['title','description','prereq','format','exam','programme'])if(typeof c[k]!=='string'||!c[k])throw Error(`Missing text field: ${k}`);
      for(const k of ['difficulty','math','programming','practical'])if(!Number.isInteger(c[k])||c[k]<1||c[k]>5)throw Error(`Invalid ${k} rating.`);
      if(!Number.isFinite(c.ects)||c.ects<=0)throw Error('Invalid ECTS.');
      if(!['English','Italian'].includes(c.language)||!['autumn','spring'].includes(c.semester)||!['master','bachelor','both'].includes(c.level)||!['verified','previous-year','short'].includes(c.status))throw Error('Invalid language, semester, level or status.');
      if(!Array.isArray(c.themes)||!c.themes.length||c.themes.some(t=>!TOPICS[t])||new Set(c.themes).size!==c.themes.length)throw Error('Invalid course themes.');
      if(c.outcomes!==undefined&&(!Array.isArray(c.outcomes)||c.outcomes.some(s=>typeof s!=='string')))throw Error('Invalid outcomes.');
      if(!Array.isArray(c.skills)||c.skills.some(s=>typeof s!=='string'))throw Error('Invalid skills.');
      const u=new URL(c.url);if(u.protocol!=='https:')throw Error('Course links must use HTTPS.');if(c.detailsUrl!==undefined&&new URL(c.detailsUrl).protocol!=='https:')throw Error('Course links must use HTTPS.');
      const b=c.matchingBackground;
      if(!b||typeof b.unknown!=='boolean'||!['expected','recommended'].every(k=>Array.isArray(b[k])&&b[k].every(t=>BACKGROUND[t])))throw Error('Missing or invalid matchingBackground mapping.');
    }
    return data;
  }
  const api={TOPICS,BACKGROUND,DEFAULT,DEMOS,score,rank,validate};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EDU=api;
})(typeof globalThis!=='undefined'?globalThis:this);
