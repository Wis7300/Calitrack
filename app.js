'use strict';
const K='cali.v1',$=s=>document.querySelector(s);
const FAM={push:'Poussée',pull:'Tirage',legs:'Jambes',core:'Gainage & abdos',skills:'Skills'};
/* Bibliothèque : [famille, muscles, [[nom, description]…]]. L'ordre = niveaux croissants. "~" = exercice statique (secondes). */
const LIB=[
['push','Pectoraux, triceps, épaules',[['Knee push-ups','Genoux au sol, corps gainé des genoux à la tête.'],['Push-ups','Corps aligné, poitrine proche du sol.'],['Diamond push-ups','Mains rapprochées en losange : plus de triceps.'],['Archer push-ups','Un bras tendu sur le côté, l\'autre porte la charge.'],['Pseudo planche push-ups','Mains vers les hanches, épaules en avant du corps.']]],
['push','Triceps, pectoraux, épaules',[['Bench dips','Mains sur un banc, jambes tendues.'],['Parallel bar dips','Descente jusqu\'à 90° au coude, buste légèrement penché.'],['Ring dips','Anneaux instables : contrôle maximal des épaules.']]],
['push','Épaules, triceps',[['Pike push-ups','Hanches hautes, tête vers le sol entre les mains.'],['Elevated pike push-ups','Pieds sur un banc, position plus verticale.'],['Wall handstand push-ups','Dos au mur, descente et poussée contrôlées.'],['Freestanding handstand push-ups','Poussée en équilibre, sans appui.']]],
['pull','Dorsaux, biceps, avant-bras',[['Australian rows','Corps incliné sous une barre basse, tirer la poitrine vers la barre.'],['Negative pull-ups','Montée assistée, descente très lente (4-5 s).'],['Pull-ups','Menton au-dessus de la barre, bras tendus en bas.'],['Wide pull-ups','Prise plus large que les épaules.'],['Archer pull-ups','Un bras tire, l\'autre reste tendu.'],['Muscle-up','Traction explosive puis passage au-dessus de la barre.']]],
['pull','Avant-bras, épaules, dorsaux',[['~Dead hang','Suspendu bras tendus, épaules relâchées.'],['~Active hang','Épaules basses et engagées, omoplates serrées.'],['~One-arm hang','Suspension sur un seul bras, corps stable.']]],
['legs','Quadriceps, fessiers',[['Squats','Pieds largeur d\'épaules, cuisses sous le parallèle.'],['Walking lunges','Pas en avant, genou arrière proche du sol.'],['Bulgarian split squats','Pied arrière surélevé sur un banc.'],['Assisted pistol squat','Squat sur une jambe avec appui de la main.'],['Pistol squat','Squat complet sur une jambe, l\'autre tendue devant.']]],
['legs','Ischios, fessiers',[['Glute bridge','Dos au sol, hanches montées, fessiers serrés.'],['Single-leg glute bridge','Même mouvement avec une seule jambe.'],['Nordic curl','Pieds bloqués, descente lente du buste vers l\'avant.']]],
['legs','Mollets',[['Standing calf raises','Montées sur la pointe des pieds sur une marche.'],['Single-leg calf raises','Même mouvement, une jambe à la fois.']]],
['core','Abdominaux, gainage, épaules',[['~Plank','Planche sur les avant-bras, corps droit.'],['Dynamic plank','Planche avec transferts d\'appui avant-bras / mains.'],['~Tuck L-sit','Sur barres ou sol, genoux fléchis levés.'],['~Advanced L-sit','Une jambe tendue ou jambes semi-tendues.'],['~Full L-sit','Jambes tendues à l\'horizontale.']]],
['core','Abdominaux, fléchisseurs de hanche',[['Hanging knee raises','Suspendu, genoux vers la poitrine sans élan.'],['Hanging straight leg raises','Jambes tendues levées à l\'horizontale.'],['Toes to bar','Pieds jusqu\'à la barre.']]],
['skills','Épaules, poignets, gainage',[['~Tuck planche','Genoux fléchis, corps horizontal sur les mains.'],['~Advanced tuck planche','Dos plat, hanches ouvertes.'],['~Straddle planche','Jambes écartées et tendues.'],['~Full planche','Corps entièrement tendu à l\'horizontale.']]],
['skills','Dorsaux, abdominaux, épaules',[['~Tuck front lever','Suspendu, genoux groupés, corps à l\'horizontale.'],['~Advanced tuck front lever','Dos plat, hanches ouvertes.'],['~Straddle front lever','Jambes écartées et tendues.'],['~Full front lever','Corps tendu à l\'horizontale.']]],
['skills','Épaules, trapèzes, gainage',[['~Wall handstand','Face au mur, maintien en ligne verticale.'],['~Freestanding handstand','Équilibre sans appui, les doigts corrigent.']]]
];

/* ---------- Données ---------- */
const D=()=>({sessions:[],cur:null,custom:[],fam:{},fol:[],th:{},dis:{}});
let S=D();
try{Object.assign(S,JSON.parse(localStorage[K]||'{}'))}catch(e){try{localStorage[K+'.bak']=localStorage[K]}catch(_){}}
const save=()=>{try{localStorage[K]=JSON.stringify(S)}catch(e){toast('⚠ Sauvegarde impossible (stockage plein ou bloqué)')}};
const FM=()=>({...FAM,...S.fam}),LX=[];
LIB.forEach(([f,m,l],c)=>l.forEach(([n,d],i)=>{const st=n[0]=='~';LX.push({id:`L${c}_${i}`,n:st?n.slice(1):n,f,st,d,m,lv:i+1,dn:i?`L${c}_${i-1}`:'',up:i<l.length-1?`L${c}_${i+1}`:''})}));
const ALL=()=>LX.concat(S.custom),G=id=>ALL().find(e=>e.id==id);
const harder=e=>ALL().filter(x=>x.id==e.up||x.dn==e.id),easier=e=>ALL().filter(x=>x.id==e.dn||x.up==e.id);

/* ---------- Utilitaires ---------- */
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const day=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,0)+'-'+String(x.getDate()).padStart(2,0)};
const dfr=d=>new Date(d+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
const fm=ms=>{const s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,0)};
const unit=e=>e&&e.st?' s':' rép',best=a=>a.length?Math.max(...a):0;
const DC='#c6ff3d',COL=['#c6ff3d','#ff6b6b','#4dd0ff','#ffb347','#b388ff','#5eead4','#ff7ad9','#ffe14d'],col=s=>s.color||DC;
const th=e=>S.th[e.id]||{s:3,v:e.st?30:12};
const bySess=()=>[...S.sessions].sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start);
const hist=id=>bySess().flatMap(s=>s.exos.filter(x=>x.eid==id&&x.sets.length).map(x=>({d:s.date,sets:x.sets,rpe:x.rpe})));
const cnt=n=>S.sessions.filter(s=>Date.now()-new Date(s.date+'T12:00')<n*864e5).length;
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2300)};

/* Suggestion : seuil atteint lors des 2 dernières séances (régularité), jamais imposée. */
const suggest=()=>ALL().flatMap(e=>{const h=hist(e.id),t=th(e),to=harder(e)[0];
  if(!to||h.length<2||!h.slice(-2).every(x=>x.sets.filter(v=>v>=t.v).length>=t.s)||(e.id in S.dis&&h.length<S.dis[e.id]+2)||S.fol.includes(to.id)||hist(to.id).length)return[];
  return[{e,to,t}]});

/* ---------- Chrono ---------- */
const T={ms:0,t0:0,run:0,dn:0};
const tel=()=>T.ms+(T.run?Date.now()-T.t0:0),tsh=()=>T.dn?Math.max(0,T.dn-tel()):tel();
const tick=()=>{if(T.run&&T.dn&&tel()>=T.dn){T.run=0;T.ms=T.dn;navigator.vibrate&&navigator.vibrate([300,150,300]);toast('⏱ Repos terminé')}
  const el=$('#tm');if(el){el.textContent=fm(tsh());const b=$('#tpb');if(b)b.textContent=T.run?'⏸':'▶'}};
setInterval(tick,250);

/* ---------- Vues ---------- */
const U={tab:'home',q:'',fam:'',m:new Date(),sel:day(Date.now()),sheet:null};

const sessCard=(s,ed)=>`<div class="card" style="border-left:5px solid ${col(s)}"><div class="row sp"><b style="color:${col(s)}">${dfr(s.date)}</b><span class="m">${s.dur?s.dur+' min':''}</span></div>${s.loc?`<div class="m">📍 ${esc(s.loc)}</div>`:''}${s.exos.map(x=>{const e=G(x.eid);return `<div style="margin-top:8px"><b>${esc(e?e.n:x.n)}</b> <span class="m">${x.sets.join(' · ')}${unit(e)}${x.rpe?' · RPE '+x.rpe:''}</span>${x.note?`<div class="m">« ${esc(x.note)} »</div>`:''}</div>`}).join('')||'<div class="m">Séance vide</div>'}${ed?`<div class="row" style="margin-top:10px"><button class="g" data-a="edit" data-id="${s.id}">Modifier</button><button class="g dg" data-a="del" data-id="${s.id}">Supprimer</button></div>`:''}</div>`;

const home=()=>{const l=[...S.sessions].sort((a,b)=>b.date.localeCompare(a.date)||b.start-a.start)[0],sg=suggest();
return `<h1>💪 CaliTrack</h1><button class="p big" data-a="start">${S.cur?'Reprendre la séance en cours':'Nouvelle séance'}</button>
<div class="row"><div class="card g"><b>${cnt(7)}</b><div class="m">séances sur 7 jours</div></div><div class="card g"><b>${cnt(30)}</b><div class="m">séances sur 30 jours</div></div></div>
<h2>Dernière séance</h2>${l?sessCard(l):'<div class="card m">Aucune séance enregistrée pour le moment. Lance ta première séance !</div>'}
<h2>Progression suggérée</h2>${sg.map(({e,to,t})=>`<div class="card"><b>${esc(e.n)} → ${esc(to.n)}</b><div class="m">Seuil de ${t.s} × ${t.v}${unit(e)} atteint sur tes 2 dernières séances.</div><div class="row" style="margin-top:8px"><button class="g p" data-a="acc" data-id="${e.id}" data-to="${to.id}">Passer à la suite</button><button class="g" data-a="ref" data-id="${e.id}">Plus tard</button></div></div>`).join('')||'<div class="card m">Rien pour l\'instant. Une suggestion apparaît quand tu atteins ton seuil sur plusieurs séances de suite.</div>'}
<h2>Mes données</h2><div class="card row"><button class="g" data-a="exp">Exporter (JSON)</button><button class="g" data-a="imp">Importer</button></div><input type="file" id="f" accept=".json,application/json" hidden>`};

const exoCard=(x,i)=>{const e=G(x.eid),pv=hist(x.eid).pop();return `<div class="card"><div class="row sp"><b class="g">${esc(e?e.n:x.n)}</b><button data-a="pick" data-m="swap" data-i="${i}" title="Changer d'exercice">⇄</button><button class="dg" data-a="rx" data-i="${i}" title="Supprimer l'exercice">🗑</button></div>
${pv?`<div class="m">Dernière fois : ${pv.sets.join(' · ')}${unit(e)}</div>`:''}
${x.sets.map((v,j)=>`<div class="row" style="margin-top:6px"><span class="m" style="width:58px">Série ${j+1}</span><input type="number" inputmode="numeric" min="0" value="${v}" data-c="set" data-i="${i}" data-j="${j}"><span class="m g">${e&&e.st?'s':'rép'}</span>${e&&e.st?`<button data-a="cp" data-i="${i}" data-j="${j}" title="Prendre le chrono">⏱</button>`:''}<button class="dg" data-a="rs" data-i="${i}" data-j="${j}">✕</button></div>`).join('')}
<button class="big" data-a="as" data-i="${i}">+ Série</button>
<div class="row" style="margin-top:8px"><span class="m">Difficulté (RPE)</span><select data-c="rpe" data-i="${i}" style="width:90px"><option value="">—</option>${Array.from({length:10},(_,k)=>`<option ${x.rpe==k+1?'selected':''}>${k+1}</option>`).join('')}</select></div>
<textarea rows="2" placeholder="Remarques : exécution, sensations, échecs…" data-c="note" data-i="${i}">${esc(x.note)}</textarea></div>`};

const train=()=>{const c=S.cur;if(!c)return `<h1>Entraînement</h1><div class="card m">Aucune séance en cours.</div><button class="p big" data-a="start">Nouvelle séance</button>`;
return `<h1>${c.orig?'Modifier la séance':'Séance en cours'}</h1>
<div class="card tmr"><div class="row sp"><span class="tm" id="tm">${fm(tsh())}</span><div class="row"><button class="p" id="tpb" data-a="tp">${T.run?'⏸':'▶'}</button><button data-a="tr">↺</button></div></div>
<div class="chips"><button data-a="tdn" data-s="60">Repos 60 s</button><button data-a="tdn" data-s="90">90 s</button><button data-a="tdn" data-s="120">2 min</button><button data-a="tdn" data-s="0">Chrono libre</button></div></div>
<div class="row"><span class="m">Date</span><input type="date" value="${c.date}" data-c="date"></div>
<div class="row" style="margin-top:6px"><span class="m">Lieu</span><input type="text" class="g" list="locs" placeholder="Parc, salle, maison…" value="${esc(c.loc)}" data-c="loc"></div><datalist id="locs">${[...new Set(S.sessions.map(x=>x.loc).filter(Boolean))].map(l=>`<option value="${esc(l)}">`).join('')}</datalist>
<div class="row" style="margin:8px 0;flex-wrap:wrap"><span class="m">Couleur</span>${COL.map(h=>`<button class="sw ${col(c)==h?'on':''}" style="background:${h}" data-a="col" data-h="${h}"></button>`).join('')}<input type="color" class="sw" value="${col(c)}" data-c="color"></div>
${c.exos.map(exoCard).join('')||'<div class="card m">Ajoute ton premier exercice pour commencer.</div>'}
<button class="big" data-a="pick" data-m="add">+ Ajouter un exercice</button>
<button class="p big" data-a="fin">Terminer et enregistrer</button>
<button class="big dg" data-a="can">${c.orig?'Abandonner les modifications':'Annuler la séance'}</button>`};

const chips=()=>`<div class="chips">${[['','Tous'],...Object.entries(FM())].map(([k,v])=>`<button class="${U.fam==k?'on':''}" data-a="fam" data-f="${k}">${esc(v)}</button>`).join('')}</div>`;
const exList=act=>{const q=U.q.toLowerCase();return ALL().filter(e=>(!U.fam||e.f==U.fam)&&e.n.toLowerCase().includes(q))
  .sort((a,b)=>(S.fol.includes(b.id)-S.fol.includes(a.id))||String(a.f).localeCompare(b.f)||a.lv-b.lv)
  .map(e=>`<div class="card row" data-a="${act}" data-id="${e.id}"><div class="g"><b>${esc(e.n)}</b><div class="m">${esc(FM()[e.f]||e.f)} · niveau ${e.lv}${e.st?' · statique':''}</div></div>${S.fol.includes(e.id)?'⭐':''}</div>`).join('')||'<div class="card m">Aucun exercice trouvé.</div>'};
const lib=()=>`<h1>Exercices</h1><div class="row"><input type="text" class="g" placeholder="Rechercher…" value="${esc(U.q)}" data-c="q"><button class="p" data-a="new">＋ Créer</button></div>${chips()}<div id="lst">${exList('open')}</div>`;

const hst=()=>{const m=U.m,y=m.getFullYear(),mo=m.getMonth(),f=(new Date(y,mo,1).getDay()+6)%7,n=new Date(y,mo+1,0).getDate(),bd={},td=day(Date.now());S.sessions.forEach(x=>(bd[x.date]=bd[x.date]||[]).push(col(x)));
let g='';for(let i=0;i<f;i++)g+='<i></i>';
for(let d=1;d<=n;d++){const k=day(new Date(y,mo,d));const cs=bd[k]||[];g+=`<button class="${k==U.sel?'sel ':''}${k==td?'td':''}" style="${cs.length?`color:${cs[0]};font-weight:800;box-shadow:${cs.slice(0,3).map((c,j)=>`inset 0 -${4*(j+1)}px ${c}`).join(',')}`:''}" data-a="sel" data-d="${k}">${d}</button>`}
const L=bySess().filter(s=>s.date==U.sel);
return `<h1>Historique</h1><div class="card"><div class="row sp"><button data-a="mo" data-n="-1">‹</button><b>${m.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}</b><button data-a="mo" data-n="1">›</button></div><div class="cal" style="margin-top:8px">${[...'LMMJVSD'].map(x=>`<b>${x}</b>`).join('')}${g}</div></div>
<h2>${dfr(U.sel)}</h2>${L.map(s=>sessCard(s,1)).join('')||'<div class="card m">Aucune séance ce jour-là.</div>'}
<button class="big" data-a="start" data-d="${U.sel}">+ Ajouter une séance à cette date</button>
<h2>Statistiques</h2>${stats()}`};

const stats=()=>{const s=S.sessions;if(!s.length)return '<div class="card m">Tes statistiques apparaîtront après ta première séance.</div>';
const tm=s.reduce((a,x)=>a+(x.dur||0),0),f=s.map(x=>x.date).sort()[0],wk=Math.max(1,(Date.now()-new Date(f+'T00:00'))/6048e5),
prs=ALL().map(e=>[e,best(hist(e.id).flatMap(x=>x.sets))]).filter(x=>x[1]);
return `<div class="row"><div class="card g"><b>${s.length}</b><div class="m">séances au total</div></div><div class="card g"><b>${cnt(7)} / ${cnt(30)}</b><div class="m">7 j / 30 j</div></div></div>
<div class="row"><div class="card g"><b>${tm?Math.floor(tm/60)+' h '+tm%60+' min':'—'}</b><div class="m">temps d'entraînement</div></div><div class="card g"><b>${(s.length/wk).toFixed(1)}</b><div class="m">séances / semaine</div></div></div>
<h2>Records personnels</h2>${prs.map(([e,v])=>`<div class="card row sp" data-a="open" data-id="${e.id}"><span>${esc(e.n)}</span><b>${v}${unit(e)}</b></div>`).join('')||'<div class="card m">Aucun record pour l\'instant.</div>'}`};

const chart=h=>{if(h.length<2)return '<div class="m" style="margin-top:6px">Il faut au moins 2 séances pour tracer la courbe.</div>';
const v=h.map(x=>best(x.sets)),mx=Math.max(...v),mn=Math.min(...v),w=300,H=80,p=v.map((y,i)=>`${(i*w/(v.length-1)).toFixed(1)},${(H-5-(mx==mn?(H-10)/2:(y-mn)/(mx-mn)*(H-10))).toFixed(1)}`).join(' ');
return `<svg class="ch" viewBox="0 0 ${w} ${H}" preserveAspectRatio="none"><polyline points="${p}" fill="none" stroke="#c6ff3d" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><div class="m">${v.length} séances · de ${v[0]} à ${v[v.length-1]}</div>`};

const vr=(l,a)=>a.length?`<div class="m">${l}</div><div class="chips">${a.map(x=>`<button data-a="open" data-id="${x.id}">${esc(x.n)}</button>`).join('')}</div>`:'';
const exSheet=e=>{const h=hist(e.id),t=th(e),pr=best(h.flatMap(x=>x.sets)),fo=S.fol.includes(e.id);
return `<div class="ov"><div class="sheet"><div class="row sp"><h1 class="g">${esc(e.n)}</h1><button data-a="x">✕</button></div>
<div class="m">${esc(FM()[e.f]||e.f)} · niveau ${e.lv}${e.st?' · statique':''}</div><p>${esc(e.d)}</p><p class="m">Muscles : ${esc(e.m)}</p>
${vr('Prérequis : maîtriser d\'abord (variantes plus faciles)',easier(e))}${vr('Variantes plus difficiles',harder(e))}
<div class="card"><b>Seuil de maîtrise</b><div class="row" style="margin-top:6px"><input type="number" min="1" value="${t.s}" data-c="ths"><span class="m">séries de</span><input type="number" min="1" value="${t.v}" data-c="thv"><span class="m">${e.st?'s':'rép'}</span></div></div>
<div class="card"><div class="row sp"><b>Progression</b><span class="m">Record : ${pr?pr+unit(e):'—'}</span></div>${chart(h)}</div>
<div class="row"><button class="g" data-a="fol" data-id="${e.id}">${fo?'⭐ Suivi':'☆ Suivre'}</button><button class="g p" data-a="addx" data-id="${e.id}">Ajouter à la séance</button></div>
${e.custom?`<button class="big dg" data-a="dx" data-id="${e.id}">Supprimer cet exercice</button>`:''}</div></div>`};

const pickSheet=()=>`<div class="ov"><div class="sheet"><div class="row sp"><h1 class="g">Choisir un exercice</h1><button data-a="x">✕</button></div><button class="p big" style="margin:0 0 8px" data-a="new" data-f="1">＋ Créer un exercice</button><input type="text" placeholder="Rechercher…" value="${esc(U.q)}" data-c="q">${chips()}<div id="lst">${exList('chs')}</div></div></div>`;
const newSheet=()=>{const o=ALL().map(e=>`<option value="${e.id}">${esc(e.n)}</option>`).join('');
return `<div class="ov"><div class="sheet"><div class="row sp"><h1 class="g">Nouvel exercice</h1><button data-a="x">✕</button></div>
<input type="text" id="nn" placeholder="Nom de l'exercice" value="${esc(U.sheet.q)}"><select id="nf">${Object.entries(FM()).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join('')}<option value="+">＋ Nouvelle catégorie…</option></select>
<label class="row" style="margin:6px 0"><input type="checkbox" id="ns"> Exercice statique (durée en secondes)</label>
<input type="text" id="nd" placeholder="Description"><input type="text" id="nm" placeholder="Muscles sollicités">
<div class="m">Variante plus facile</div><select id="ne"><option value="">Aucune</option>${o}</select>
<div class="m">Variante plus difficile</div><select id="nh"><option value="">Aucune</option>${o}</select>
<button class="p big" data-a="mk">Créer l'exercice</button></div></div>`};

const NAV=[['home','🏠','Accueil'],['train','🏋️','Entraînement'],['lib','📚','Exercices'],['hist','📅','Historique']],V={home,train,lib,hist:hst};
function render(){
  $('#v').innerHTML=V[U.tab]();const s=U.sheet,SH={pick:pickSheet,new:newSheet,ex:()=>G(s.id)?exSheet(G(s.id)):''};
  $('#sh').innerHTML=s?SH[s.t]():'';
  $('#nav').innerHTML=NAV.map(([k,i,l])=>`<button class="${U.tab==k?'on':''}" data-a="tab" data-t="${k}"><i>${i}</i>${l}${k=='train'&&S.cur?' •':''}</button>`).join('');
}

/* ---------- Actions ---------- */
const A={
tab:d=>{U.tab=d.t;U.sheet=null;render()},
col:d=>{S.cur.color=d.h;save();render()},
start:d=>{if(!S.cur)S.cur={id:'S'+Date.now(),start:Date.now(),date:d.d||day(Date.now()),exos:[]};U.tab='train';save();render()},
pick:d=>{U.sheet={t:'pick',m:d.m,i:+d.i};U.q='';U.fam='';render()},
chs:d=>{const e=G(d.id),s=U.sheet;if(s.m=='swap')Object.assign(S.cur.exos[s.i],{eid:e.id,n:e.n});else S.cur.exos.push({eid:e.id,n:e.n,sets:[],rpe:'',note:''});U.sheet=null;save();render()},
addx:d=>{const e=G(d.id);if(!S.cur)S.cur={id:'S'+Date.now(),start:Date.now(),date:day(Date.now()),exos:[]};S.cur.exos.push({eid:e.id,n:e.n,sets:[],rpe:'',note:''});U.sheet=null;U.tab='train';save();render();toast('Ajouté à la séance')},
as:d=>{const x=S.cur.exos[+d.i],pv=hist(x.eid).pop();x.sets.push(x.sets.length?x.sets[x.sets.length-1]:(pv?pv.sets[0]:0));save();render()},
rs:d=>{S.cur.exos[+d.i].sets.splice(+d.j,1);save();render()},
rx:d=>{if(confirm('Supprimer cet exercice de la séance ?')){S.cur.exos.splice(+d.i,1);save();render()}},
cp:d=>{const v=T.dn?0:Math.round(tel()/1000);if(!v)return toast('Lance le chrono libre (▶) puis arrête-le');S.cur.exos[+d.i].sets[+d.j]=v;save();render()},
fin:()=>{const c=S.cur,ex=c.exos.map(x=>({...x,sets:x.sets.filter(v=>v>0)})).filter(x=>x.sets.length||x.note);
  if(!ex.length&&!confirm('Aucune série renseignée. Enregistrer quand même ?'))return;
  const s={id:c.orig||c.id,date:c.date,start:c.start,dur:c.dur||Math.max(1,Math.round((Date.now()-c.start)/6e4)),loc:(c.loc||'').trim(),color:col(c),exos:ex};
  S.sessions=S.sessions.filter(x=>x.id!=s.id).concat(s);S.cur=null;U.sel=s.date;U.m=new Date(s.date+'T12:00');U.tab='hist';save();render();toast('Séance enregistrée ✓')},
can:()=>{if(confirm(S.cur.orig?'Abandonner les modifications ?':'Annuler la séance sans sauvegarder ?')){S.cur=null;U.tab='home';save();render()}},
edit:d=>{if(S.cur)return toast('Termine ou annule d\'abord la séance en cours');const s=S.sessions.find(x=>x.id==d.id);S.cur={...JSON.parse(JSON.stringify(s)),orig:s.id};U.tab='train';save();render()},
del:d=>{if(confirm('Supprimer cette séance définitivement ?')){S.sessions=S.sessions.filter(x=>x.id!=d.id);save();render()}},
sel:d=>{U.sel=d.d;render()},
mo:d=>{U.m=new Date(U.m.getFullYear(),U.m.getMonth()+ +d.n,1);render()},
fam:d=>{U.fam=d.f;render()},
open:d=>{U.sheet={t:'ex',id:d.id};render()},
new:d=>{U.sheet={t:'new',from:d.f?U.sheet:null,q:d.f?U.q:''};render()},
x:()=>{U.sheet=null;render()},
fol:d=>{S.fol=S.fol.includes(d.id)?S.fol.filter(x=>x!=d.id):S.fol.concat(d.id);save();render()},
dx:d=>{if(confirm('Supprimer cet exercice personnalisé ? (Tes séances passées sont conservées.)')){S.custom=S.custom.filter(x=>x.id!=d.id);S.fol=S.fol.filter(x=>x!=d.id);U.sheet=null;save();render()}},
mk:()=>{const n=$('#nn').value.trim();if(!n)return toast('Donne un nom à l\'exercice');let f=$('#nf').value;
  if(f=='+'){const c=(prompt('Nom de la nouvelle catégorie')||'').trim();if(!c)return;f='c'+Date.now();S.fam[f]=c}
  const ez=$('#ne').value,hd=$('#nh').value,l=(G(ez)||{}).lv+1||(G(hd)||{}).lv-1||1;
  const fr=U.sheet.from,ne={id:'C'+Date.now(),n,f,st:$('#ns').checked,d:$('#nd').value||'Exercice personnalisé.',m:$('#nm').value||'—',lv:Math.max(1,l),dn:ez,up:hd,custom:1};S.custom.push(ne);
  if(fr&&S.cur){if(fr.m=='swap')Object.assign(S.cur.exos[fr.i],{eid:ne.id,n:ne.n});else S.cur.exos.push({eid:ne.id,n:ne.n,sets:[],rpe:'',note:''})}
  U.sheet=null;save();render();toast('Exercice créé ✓')},
acc:d=>{S.fol=S.fol.filter(x=>x!=d.id).concat(S.fol.includes(d.to)?[]:d.to);save();render();toast('Nouvel exercice suivi ⭐')},
ref:d=>{S.dis[d.id]=hist(d.id).length;save();render()},
tp:()=>{if(T.run){T.ms=tel();T.run=0}else{if(T.dn&&tel()>=T.dn)T.ms=0;T.t0=Date.now();T.run=1}tick()},
tr:()=>{T.ms=0;T.run=0;tick()},
tdn:d=>{T.dn=+d.s*1000;T.ms=0;T.t0=Date.now();T.run=T.dn?1:0;tick()},
exp:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));a.download='calitrack-'+day(Date.now())+'.json';a.click();toast('Export prêt')},
imp:()=>$('#f').click()
};

document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t&&A[t.dataset.a])A[t.dataset.a](t.dataset)});
document.addEventListener('input',e=>{const t=e.target,c=t.dataset.c;if(!c)return;const i=+t.dataset.i,x=S.cur&&S.cur.exos[i],v=t.value;
  if(c=='q'){U.q=v;const l=$('#sh #lst')||$('#lst');if(l)l.innerHTML=exList(U.sheet&&U.sheet.t=='pick'?'chs':'open');return}
  if(c=='set')x.sets[+t.dataset.j]=Math.max(0,Math.round(+v)||0);
  else if(c=='rpe')x.rpe=v;else if(c=='note')x.note=v;else if(c=='date'){if(v)S.cur.date=v}else if(c=='loc')S.cur.loc=v;else if(c=='color')S.cur.color=v;
  else if(c=='ths'||c=='thv'){const id=U.sheet.id,o=th(G(id));S.th[id]={s:o.s,v:o.v,[c=='ths'?'s':'v']:Math.max(1,Math.round(+v)||1)}}
  save()});
document.addEventListener('change',e=>{const t=e.target;if(t.id!='f'||!t.files[0])return;
  t.files[0].text().then(txt=>{const j=JSON.parse(txt);if(!Array.isArray(j.sessions))throw 0;if(!confirm('Remplacer toutes les données actuelles par ce fichier ?'))return;S=Object.assign(D(),j);save();render();toast('Import réussi ✓')}).catch(()=>toast('Fichier invalide')).finally(()=>{t.value=''})});

if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
if(S.cur)U.tab='train';
render();
