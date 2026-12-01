"use strict";
/* Mon Carnet : catégorie « Banque ». Solde et opérations lus sur BoursoBank (connexion faite par toi, lecture seule),
   rangés par secteur (courses, restos, transports…), budget du mois et ce qu'il te reste à dépenser, analyse de Titan. */

S.bk={busy:false,err:null,linked:null,month:null,q:"",sec:"",aiBusy:false,showAll:false};
var BK_EMPTY={accounts:[],ops:[],rules:{},over:{},budgets:{},reserve:0,at:null,ai:null};
function bkData(){var B=S.banque;if(!B||typeof B!=="object")B=S.banque={};Object.keys(BK_EMPTY).forEach(function(k){var d=BK_EMPTY[k];if((B[k]==null&&d!=null)||(Array.isArray(d)&&!Array.isArray(B[k]))||(d&&typeof d==="object"&&(typeof B[k]!=="object"||B[k]===null)))B[k]=JSON.parse(JSON.stringify(BK_EMPTY[k]));});
  /* jusqu'à la 4.10.0, 50 € étaient « gardés de côté » sans que tu l'aies choisi : on les retire une fois */
  if(!B.reserveSet){var had=Number(B.reserve)===50&&B.accounts.length>0;if(Number(B.reserve)===50)B.reserve=0;B.reserveSet=true;if(had&&typeof persist==="function")setTimeout(persist,0);}
  return B;}
bkData();

var SECT=[
  ["courses","Courses et alimentation","cart"],["resto","Restos et fast-food","resto"],["transport","Transports","car"],
  ["shopping","Shopping","bag"],["abos","Abonnements et téléphone","phone"],["loisirs","Loisirs et sorties","star"],
  ["logement","Logement et énergie","home"],["sante","Santé","heart"],["ecole","École et permis","school"],
  ["cash","Retraits d'espèces","euro"],["virement","Virements envoyés","send"],["autre","Autres dépenses","box"]];
var SECT_IN=[["revenu","Revenus et virements reçus","inbox"]];
var FIXED_SECT={abos:1,logement:1};
var SEC_W={courses:.32,resto:.14,transport:.14,shopping:.1,loisirs:.14,sante:.04,ecole:.04,autre:.08};
function secName(k){var a=SECT.concat(SECT_IN);for(var i=0;i<a.length;i++)if(a[i][0]===k)return a[i][1];return "Autres dépenses";}

/* ---------- Classement par secteur ---------- */
function bkNorm(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();}
function merchantKey(op){
  var s=bkNorm(op.label&&!/^carte\b/i.test(op.label)?op.label:op.raw).replace(/\bcarte\s+\d{2}\/\d{2}\/\d{2}\b/g," ").replace(/\bcb\*?\d+\b/g," ")
    .replace(/\b(vir|virement)( inst| sepa)?( recu| emis)?\b/g," ").replace(/[^a-z ]+/g," ").replace(/\s+/g," ").trim();
  return s.split(" ").filter(function(w){return w.length>1;}).slice(0,3).join(" ")||"?";
}
var KW=[
  ["resto",/uber ?\*?eats|deliveroo|just ?eat|mc ?do|mcdonald|burger king|kfc|\bquick\b|subway|starbucks|domino|pizza|kebab|tacos|sushi|restau|brasserie|\bbistro|o'?tacos|five guys|boulangerie paul/],
  ["courses",/carrefour|leclerc|auchan|lidl|aldi|intermarche|monoprix|franprix|casino|super ?u\b|hyper ?u\b|picard|biocoop|grand frais|netto|boulang|cup service|distributeur|primeur|epicerie/],
  ["transport",/sncf|ratp|\btcl\b|\buber\b(?! ?\*?eats)|\bbolt\b|blablacar|ouigo|trainline|navigo|total ?energies? station|esso|\bshell\b|\bbp\b|avia|peage|autoroute|parking|indigo|lime|velo/],
  ["abos",/netflix|spotify|deezer|disney|canal ?\+|prime video|apple\.com|icloud|google|youtube|free ?mobile|\bsfr\b|orange|bouygues|sosh|red by|chatgpt|openai|anthropic|name-?cheap|\bovh\b|github|adobe|microsoft|crunchyroll/],
  ["loisirs",/steam|epic games|playstation|xbox|nintendo|cinema|ugc|pathe|gaumont|patinoire|bowling|concert|ticketmaster|fnac spectacle|basic ?fit|fitness|laser ?game|escape|musee|parc/],
  ["shopping",/amazon|fnac|darty|zalando|shein|vinted|decathlon|h ?& ?m|\bzara\b|primark|\baction\b|cdiscount|aliexpress|temu|ikea|sephora|nike|adidas|jd sports|boulanger\b/],
  ["logement",/loyer|\bedf\b|engie|\beau\b|veolia|assurance hab|habitation|bricolage|leroy merlin|castorama/],
  ["sante",/pharmac|doctolib|medecin|dentiste|mutuelle|opticien|laboratoire|kine/],
  ["ecole",/ecole|universite|crous|sarool|auto[- ]?ecole|code de la route|ornikar|fourniture|librairie/],
  ["cash",/\bretrait\b|\bdab\b/]];
var BCAT=[["courses",/alimentation|supermarche/],["resto",/restaurant|bars|fast/],["transport",/transport|auto|moto|carburant|peage|parking/],
  ["shopping",/livres|bijoux|jouets|vetement|high-tech|achats|shopping|multimedia/],["abos",/abonnement|telephon|internet/],["loisirs",/loisir|sortie|sport|spectacle|jeux/],
  ["logement",/logement|energie|loyer|electricite/],["sante",/sante|pharma|medecin/],["ecole",/education|famille|scolarite/],["cash",/retrait/],["virement",/virements? emis/],
  ["revenu",/virements? recus|revenu|allocation|remboursement|pension|salaire/]];
function bkSector(op){
  var o=S.banque.over[op.id];if(o)return o;
  var mk=merchantKey(op),r=S.banque.rules[mk];if(r)return r;
  var t=bkNorm(op.label+" "+op.raw),i;
  if(op.amount>0){if(/rembours|avoir/.test(t))return "revenu";return "revenu";}
  for(i=0;i<KW.length;i++)if(KW[i][1].test(t))return KW[i][0];
  var c=bkNorm(op.cat);for(i=0;i<BCAT.length;i++)if(BCAT[i][1].test(c)&&BCAT[i][0]!=="revenu")return BCAT[i][0];
  if(/^vir\b|virement/.test(t))return "virement";
  return "autre";
}

/* ---------- Données ---------- */
function bkOps(){return S.banque.ops.slice().sort(function(a,b){return (b.date+b.id).localeCompare(a.date+a.id);});}
function monthOf(k){return String(k).slice(0,7);}
function curMonth(){return S.bk.month||monthOf(todayKey());}
function monthLabel(m){var d=parseKey(m+"-01");return cap(new Intl.DateTimeFormat("fr-FR",{month:"long",year:"numeric"}).format(d));}
function shiftMonth(m,n){var d=parseKey(m+"-01");d.setMonth(d.getMonth()+n);return keyOf(d).slice(0,7);}
function bkSolde(){var s=null;S.banque.accounts.forEach(function(a){if(a.solde!=null)s=(s||0)+a.solde;});return s;}
function isInternal(op){return /mouvements internes/.test(bkNorm(op.cat));}
function spendOf(list){var t=0;list.forEach(function(o){if(o.amount<0&&!isInternal(o))t-=o.amount;});return t;}
function incomeOf(list){var t=0;list.forEach(function(o){if(o.amount>0&&!isInternal(o))t+=o.amount;});return t;}
function bySector(list){var m={};list.forEach(function(o){if(o.amount>=0||isInternal(o))return;var k=bkSector(o);m[k]=(m[k]||0)-o.amount;});return m;}
function opsIn(m){return S.banque.ops.filter(function(o){return monthOf(o.date)===m;});}
/* mois complets déjà passés, couverts par les données (jusqu'à 3) */
function histMonths(m){var first=S.banque.ops.reduce(function(a,o){return !a||o.date<a?o.date:a;},null),out=[];if(!first)return out;
  for(var i=1;i<=3;i++){var p=shiftMonth(m,-i);if(p+"-31"<first)break;if(monthOf(first)===p&&first.slice(8)>"05")break;out.push(p);}return out;}
function histAvg(m){var hm=histMonths(m),sec={},sp=0,inc=0;hm.forEach(function(p){var l=opsIn(p),b=bySector(l);sp+=spendOf(l);inc+=incomeOf(l);Object.keys(b).forEach(function(k){sec[k]=(sec[k]||0)+b[k];});});
  var n=hm.length||1;Object.keys(sec).forEach(function(k){sec[k]/=n;});return {n:hm.length,spend:sp/n,income:inc/n,sec:sec};}
/* dépenses qui reviennent chaque mois (abonnements, forfait…) */
function recurring(m){
  var hm=histMonths(m).slice(0,3),seen={};if(hm.length<2)return [];
  S.banque.ops.forEach(function(o){if(o.amount>=0||isInternal(o))return;var mo=monthOf(o.date);if(hm.indexOf(mo)<0&&mo!==m)return;var k=merchantKey(o);
    (seen[k]=seen[k]||{k:k,label:o.label,sec:bkSector(o),months:{},cnt:{},amounts:[],day:+o.date.slice(8)});seen[k].months[mo]=(seen[k].months[mo]||0)-o.amount;seen[k].cnt[mo]=(seen[k].cnt[mo]||0)+1;if(mo!==m)seen[k].amounts.push(-o.amount);});
  return Object.keys(seen).map(function(k){return seen[k];}).filter(function(r){var ms=hm.filter(function(p){return r.months[p];});if(ms.length<2||ms.some(function(p){return r.cnt[p]>2;}))return false;
    var v=ms.map(function(p){return r.months[p];}),avg=v.reduce(function(a,b){return a+b;},0)/v.length;r.avg=avg;r.done=!!r.months[m];
    return v.every(function(x){return Math.abs(x-avg)<=Math.max(2,avg*.25);})&&avg>=1;}).sort(function(a,b){return b.avg-a.avg;});
}
function daysLeft(m){var t=parseKey(todayKey()),e=parseKey(m+"-01");e.setMonth(e.getMonth()+1);e.setDate(0);return Math.max(1,Math.round((e-t)/864e5)+1);}
function bkPlan(m){
  bkData();
  var solde=bkSolde(),h=histAvg(m),rec=recurring(m),todo=rec.filter(function(r){return !r.done;}).reduce(function(a,r){return a+r.avg;},0);
  var reserve=Math.max(0,Number(S.banque.reserve)||0),free=solde==null?null:solde-reserve-todo,dl=daysLeft(m),spent=bySector(opsIn(m)),bud=S.banque.budgets||{};
  /* enveloppe conseillée par secteur : tes habitudes, ramenées à ce que tu peux vraiment dépenser */
  var w={},tw=0;Object.keys(SEC_W).forEach(function(k){var v=h.n?(h.sec[k]||0):SEC_W[k]*100;if(v>0){w[k]=v;tw+=v;}});
  var secs=SECT.filter(function(s){return !FIXED_SECT[s[0]]&&s[0]!=="virement"&&s[0]!=="cash";}).map(function(s){var k=s[0],sp=spent[k]||0,b=Number(bud[k])||0;
    var left=b?b-sp:(free==null?null:Math.max(0,free)*(w[k]||0)/(tw||1));return {k:k,name:s[1],ic:s[2],spent:sp,budget:b,left:left,avg:h.sec[k]||0};})
    .filter(function(x){return x.spent>0||x.budget||x.avg>0||(x.left&&x.left>=1&&(w[x.k]||0)>0);});
  return {solde:solde,reserve:reserve,todo:todo,rec:rec,free:free,perDay:free==null?null:Math.max(0,free)/dl,dl:dl,h:h,secs:secs};
}

/* ---------- Synchronisation ---------- */
function bkMerge(res){
  var B=bkData(),keep=B.ops.slice();
  res.accounts.forEach(function(a){
    var ops=a.ops.filter(function(o){return o.date;}),lo=ops.reduce(function(x,o){return !x||o.date<x?o.date:x;},null);
    keep=keep.filter(function(o){return o.acct!==a.key||(lo&&o.date<lo);});
    ops.forEach(function(o){keep.push({id:o.id||uid(),acct:a.key,date:o.date,label:o.label,raw:o.raw,cat:o.cat,amount:o.amount,pending:!!o.pending});});
    var prev=B.accounts.filter(function(x){return x.key===a.key;})[0];
    B.accounts=B.accounts.filter(function(x){return x.key!==a.key;}).concat([{key:a.key,label:a.label,num:a.num,solde:a.solde!=null?a.solde:prev&&prev.solde,avenir:a.avenir,at:res.at}]);
  });
  var ids={};B.ops=keep.filter(function(o){if(ids[o.id])return false;ids[o.id]=1;return true;});B.at=res.at;
}
function bkErrText(e){return e==="login"?"Ta session BoursoBank a expiré : reconnecte-toi (le site déconnecte au bout de quelques minutes).":e==="format"?"La page de BoursoBank a changé ou aucun compte courant n'a été trouvé.":e==="network"?"BoursoBank est injoignable pour le moment.":"Lecture impossible.";}
function bkSync(manual){
  if(!fileApi||!fileApi.banqueFetch){if(manual)toast("La banque fonctionne uniquement dans l'application installée.");return Promise.resolve();}
  if(S.bk.busy)return Promise.resolve();S.bk.busy=true;S.bk.err=null;if(S.ui.view==="banque")render();
  return fileApi.banqueFetch({pages:manual?4:2}).then(function(r){S.bk.busy=false;
    if(!r||!r.ok){S.bk.err=r&&r.error||"network";if(S.bk.err==="login")S.bk.linked=false;render();if(manual)toast(bkErrText(S.bk.err));return;}
    S.bk.linked=true;bkMerge(r);persist();render();if(manual)toast("Compte à jour : "+S.banque.ops.length+" opérations");
    /* analyse automatique du coach, au plus une fois par jour */
    var ai=S.banque.ai,m=monthOf(todayKey());if(S.settings.banqueAiAuto!==false&&(!ai||ai.m!==m||Date.now()-ai.at>20*3600e3))bkAnalyse(true);
  },function(){S.bk.busy=false;S.bk.err="network";render();});
}
function bkLogin(){
  if(!fileApi||!fileApi.banqueLogin){toast("La connexion à la banque fonctionne uniquement dans l'application installée.");return;}
  toast("Connecte-toi dans la fenêtre BoursoBank. Valide sur ton téléphone si on te le demande.");
  fileApi.banqueLogin().then(function(ok){if(ok){S.bk.linked=true;S.bk.err=null;bkSync(true);}else toast("Connexion annulée.");});
}
function initBanque(){
  bkData();bkRegisterTitan();
  if(fileApi&&fileApi.banqueStatus)fileApi.banqueStatus().then(function(s){S.bk.linked=!!(s&&s.linked);
    if(S.bk.linked&&S.settings.banqueAuto!==false&&(!S.banque.at||Date.now()-S.banque.at>3*3600e3))bkSync(false);});
  window.addEventListener("resize",function(){if(S.ui.view==="banque")drawBkChart();});
}

/* ---------- Page ---------- */
function money(n){return euro2(n);}
function bkAmt(n,cls){return '<span class="bk-amt num'+(cls?" "+cls:"")+'">'+money(n)+'</span>';}
function viewBanque(){
  var B=bkData(),has=B.accounts.length>0,m=curMonth(),hide=S.settings.banqueHide;
  var h='<header class="page-head"><div><p class="eyebrow">'+icon("shield")+'BoursoBank · lecture seule</p><h1 tabindex="-1">Banque</h1><p class="lede">'+
    (has?esc((B.at?"Mis à jour "+relTime(B.at):"")+" · "+B.ops.length+" opérations"):"Ton solde, tes dépenses par secteur et ce qu'il te reste pour finir le mois.")+'</p></div><div class="head-actions">'+
    (has?'<button class="btn ghost icon" type="button" data-act="bk-hide" aria-pressed="'+!!hide+'" title="'+(hide?"Afficher les montants":"Masquer les montants")+'" aria-label="'+(hide?"Afficher les montants":"Masquer les montants")+'">'+icon("eye")+'</button>':'')+
    (S.bk.linked?'<button class="btn" type="button" data-act="bk-sync"'+(S.bk.busy?" disabled":"")+'>'+(S.bk.busy?'<span class="spin"></span>Lecture du compte…':icon("refresh")+'Actualiser')+'</button>':'')+
    (S.bk.linked&&S.bk.err!=="login"?'':'<button class="btn primary" type="button" data-act="bk-login">'+icon("shield")+'Se connecter à BoursoBank</button>')+'</div></header>';
  if(S.bk.err)h+='<div class="notice '+(S.bk.err==="login"?"warn":"info")+'"><div><b>'+esc(bkErrText(S.bk.err))+'</b>'+(has?' Les données déjà lues restent affichées.':'')+'</div></div>';
  if(!has)return h+bkWelcome();
  var plan=bkPlan(m),list=opsIn(m),sp=spendOf(list),inc=incomeOf(list),prevSp=spendOf(opsIn(shiftMonth(m,-1))),isNow=m===monthOf(todayKey());
  h='<div class="bk-page'+(hide?" bk-hidden":"")+'">'+h;
  h+='<div class="nt-bar"><span class="seg bk-month" role="group" aria-label="Mois"><button type="button" data-act="bk-month" data-d="-1" aria-label="Mois précédent">'+icon("left")+'</button><b>'+esc(monthLabel(m))+'</b><button type="button" data-act="bk-month" data-d="1" aria-label="Mois suivant"'+(isNow?" disabled":"")+'>'+icon("right")+'</button></span>'+
    '<label class="nt-auto"><input type="checkbox" class="switch" data-set="banqueAuto" data-type="bool"'+(S.settings.banqueAuto!==false?" checked":"")+'><span>Actualiser à l\'ouverture</span></label></div>';
  function tile(lbl,big,sub,cls){return '<section class="card nt-kpi'+(cls?" "+cls:"")+'"><p class="card-label">'+lbl+'</p><p class="big num">'+big+'</p>'+(sub?'<p class="card-sub">'+sub+'</p>':'')+'</section>';}
  var dsp=prevSp?sp/prevSp-1:null;
  h+='<div class="nt-kpis">'+
    tile("Solde disponible",plan.solde==null?"–":money(plan.solde),B.accounts.map(function(a){return esc(a.label)+(a.num?" ···"+esc(a.num):"");}).join(" · "),plan.solde!=null&&plan.solde<0?"bk-neg":"")+
    tile("Dépensé "+(isNow?"ce mois":"en "+monthLabel(m).split(" ")[0].toLowerCase()),money(sp),dsp==null?"":'<span class="nt-delta '+(dsp>0.05?"down":dsp<-0.05?"up":"flat")+'">'+(dsp>0?"+":"−")+Math.round(Math.abs(dsp)*100)+' % vs mois précédent</span>')+
    tile("Entrées",money(inc),plan.h.n?"Moyenne : "+money(plan.h.income)+" / mois":"")+
    (isNow?tile("Tu peux dépenser",plan.perDay==null?"–":money(plan.perDay)+'<span> / jour</span>',plan.free==null?"":plan.free<=0?'<span class="bk-warn">Plus de marge ce mois-ci : '+money(plan.free)+'</span>':money(plan.free)+" jusqu'à la fin du mois ("+plan.dl+" j)","bk-free"):tile("Solde du mois",money(inc-sp),inc-sp>=0?"Tu as mis de côté ce mois-là":"Tu as dépensé plus que tes entrées"))+'</div>';
  h+=bkCoachCard(m,plan);
  h+=bkInsightsCard(m,plan);
  if(isNow)h+=bkPlanCard(plan);
  h+='<div class="nt-cols bk-cols"><section class="card"><div class="sec-head"><h2 class="sec">Par secteur</h2><span class="hint">'+esc(monthLabel(m))+'</span></div>'+bkDonut(list)+'</section>'+
    '<section class="card nt-chart-card"><div class="sec-head"><div><h2 class="sec">Évolution du solde</h2><p class="hint">Reconstituée à partir de tes opérations'+(isNow&&plan.proj!=null?' ; en pointillé, la projection jusqu\'à la fin du mois':'')+'.</p></div></div><div id="bk-chart" class="nt-chart bk-chart" role="img" aria-label="Courbe du solde"></div><div class="nt-tip" id="bk-tip" hidden></div></section></div>';
  h+=bkMonthsCard(m);
  h+='<div class="nt-cols bk-cols2">'+bkWeekdayCard()+bkMerchantsCard()+'</div>';
  h+=bkOpsList(list,m);
  h+='<p class="hint bk-safe">'+icon("shield")+'Le carnet ne connaît pas ton mot de passe : tu te connectes sur le vrai site de BoursoBank, et l\'appli ne fait que lire (aucun virement, aucune modification possible). Les opérations restent sur ce PC. <button class="linklike" type="button" data-act="bk-logout">Se déconnecter et oublier la session</button></p></div>';
  requestAnimationFrame(drawBkChart);
  return h;
}
function bkWelcome(){
  return '<section class="hero-empty"><span class="he-ico">'+icon("euro")+'</span><h2>'+(S.bk.busy?"Lecture de ton compte…":"Relie ton compte BoursoBank")+'</h2>'+
    '<p>Le carnet lit ton solde et tes opérations, les range par secteur (courses, restos, transports…) et te dit combien tu peux encore dépenser jusqu\'à la fin du mois.</p>'+
    '<ul class="bk-sec-list"><li>'+icon("shield")+'<span><b>Tu te connectes sur le vrai site de BoursoBank</b>, dans une fenêtre à part, avec la validation sur ton téléphone. Le carnet ne voit pas ton mot de passe.</span></li>'+
    '<li>'+icon("eye")+'<span><b>Lecture seule.</b> Pendant la lecture, toute action (virement, modification…) est bloquée par l\'appli.</span></li>'+
    '<li>'+icon("folder")+'<span><b>Tout reste sur ce PC.</b> Pour ses conseils, Titan reçoit seulement un résumé chiffré (secteurs, commerçants), jamais ton nom ni ton numéro de compte.</span></li></ul>'+
    '<div class="row" style="justify-content:center"><button class="btn primary" type="button" data-act="bk-login"'+(S.bk.busy?" disabled":"")+'>'+icon("shield")+'Se connecter à BoursoBank</button></div></section>';
}
function bkPlanCard(plan){
  var rows=plan.secs.slice().sort(function(a,b){return (b.left||0)-(a.left||0);}).map(function(s){var tot=s.spent+Math.max(0,s.left||0),pct=tot?Math.min(100,s.spent/tot*100):0,over=s.left!=null&&s.left<0;
    return '<li class="bk-env'+(over?" over":"")+'"><span class="bk-ic">'+bkIcon(s.k)+'</span><span class="grow"><b>'+esc(s.name)+'</b><small>'+money(s.spent)+' dépensés'+(s.budget?' · budget '+money(s.budget):s.avg?' · d\'habitude '+money(s.avg):'')+'</small><span class="bk-bar"><i style="width:'+pct+'%"></i></span></span>'+
      '<span class="bk-left"><b class="num">'+(s.left==null?"–":over?"−"+money(-s.left):money(s.left))+'</b><small>'+(over?"de dépassement":"encore possible")+'</small></span></li>';}).join("");
  var rec=plan.rec.filter(function(r){return !r.done;});
  return '<section class="card bk-plan"><div class="sec-head"><div><h2 class="sec">Ce que tu peux encore dépenser, par secteur</h2><p class="hint">Calculé sur ton solde'+(plan.reserve?', moins '+money(plan.reserve)+' que tu gardes de côté':'')+(plan.todo?(plan.reserve?' et ':', moins ')+money(plan.todo)+' de prélèvements encore à venir':'')+(plan.h.n?', réparti selon tes habitudes des '+plan.h.n+' derniers mois':'')+'.</p></div>'+
    '<button class="btn sm" type="button" data-act="bk-budgets">'+icon("target")+'Budgets</button></div><ul class="bk-envs">'+rows+'</ul>'+
    (rec.length?'<p class="nt-sub">'+icon("clock")+'Encore à venir ce mois-ci</p><ul class="bk-rec">'+rec.slice(0,6).map(function(r){return '<li><span class="grow">'+esc(r.label)+' <small class="muted">vers le '+r.day+'</small></span><b class="num">'+money(r.avg)+'</b></li>';}).join("")+'</ul>':'')+'</section>';
}
var BK_COL={courses:"#22a55b",resto:"#f08a24",transport:"#3b82f6",shopping:"#e0559b",abos:"#8b5cf6",loisirs:"#14b8c4",logement:"#b7892f",sante:"#ef4444",ecole:"#6366f1",cash:"#7c8aa0",virement:"#5b6578",autre:"#a3adbd"};
var BK_IC={courses:"checks",resto:"star",transport:"car",shopping:"box",abos:"phone",loisirs:"sparkle",logement:"pin",sante:"shield",ecole:"school",cash:"euro",virement:"send",autre:"dot",revenu:"inbox"};
function bkIcon(k){return '<i class="bk-dot" style="background:'+(BK_COL[k]||"#94a3b8")+'"></i>'+icon(BK_IC[k]||"dot");}
function bkDonut(list){
  var b=bySector(list),keys=Object.keys(b).sort(function(x,y){return b[y]-b[x];}),tot=keys.reduce(function(a,k){return a+b[k];},0);
  if(!tot)return '<p class="hint">Aucune dépense ce mois-ci.</p>';
  var R=62,C=2*Math.PI*R,off=0,arcs=keys.map(function(k){var len=b[k]/tot*C,s='<circle r="'+R+'" cx="80" cy="80" fill="none" stroke="'+BK_COL[k]+'" stroke-width="22" stroke-dasharray="'+Math.max(0,len-1.5).toFixed(2)+' '+C.toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'"><title>'+esc(secName(k)+" : "+money(b[k]))+'</title></circle>';off+=len;return s;}).join("");
  return '<div class="bk-donut"><svg viewBox="0 0 160 160" width="160" height="160" role="img" aria-label="'+esc(keys.map(function(k){return secName(k)+" "+money(b[k]);}).join(", "))+'"><g transform="rotate(-90 80 80)">'+arcs+'</g><text x="80" y="76" text-anchor="middle" class="bk-dt">Total</text><text x="80" y="96" text-anchor="middle" class="bk-dv num">'+esc(money(tot))+'</text></svg>'+
    '<ul class="nt-dist-l">'+keys.map(function(k){return '<li><button type="button" class="linklike bk-secf" data-act="bk-sec" data-k="'+k+'"><i style="background:'+BK_COL[k]+'"></i>'+esc(secName(k))+'</button><span class="muted num">'+Math.round(b[k]/tot*100)+' %</span><b class="num">'+money(b[k])+'</b></li>';}).join("")+'</ul></div>';
}
function bkMonthsCard(m){
  var ms=[];for(var i=5;i>=0;i--)ms.push(shiftMonth(m,-i));
  var first=S.banque.ops.reduce(function(a,o){return !a||o.date<a?o.date:a;},null);ms=ms.filter(function(x){return first&&x>=monthOf(first);});
  if(ms.length<2)return "";
  var data=ms.map(function(x){var l=opsIn(x);return {m:x,sp:spendOf(l),inc:incomeOf(l)};}),mx=Math.max.apply(null,data.map(function(d){return Math.max(d.sp,d.inc);}))||1;
  return '<section class="card"><div class="sec-head"><h2 class="sec">Entrées et dépenses par mois</h2><div class="nt-legend" aria-hidden="true"><span><i class="bk-lg in"></i>Entrées</span><span><i class="bk-lg out"></i>Dépenses</span></div></div><div class="bk-months">'+
    data.map(function(d){var lb=new Intl.DateTimeFormat("fr-FR",{month:"short"}).format(parseKey(d.m+"-01")).replace(".","");
      return '<div class="bk-mcol'+(d.m===m?" cur":"")+'" title="'+esc(monthLabel(d.m)+" : entrées "+money(d.inc)+", dépenses "+money(d.sp))+'"><div class="bk-mbars"><i class="in" style="height:'+(d.inc/mx*100)+'%"></i><i class="out" style="height:'+(d.sp/mx*100)+'%"></i></div><span>'+esc(lb)+'</span><b class="num">'+(d.inc-d.sp>=0?"+":"−")+money(Math.abs(d.inc-d.sp))+'</b></div>';}).join("")+'</div></section>';
}
function bkOpsList(list,m){
  var q=bkNorm(S.bk.q),sec=S.bk.sec,l=list.slice().sort(function(a,b){return (b.date+b.id).localeCompare(a.date+a.id);}).filter(function(o){return (!sec||bkSector(o)===sec)&&(!q||bkNorm(o.label+" "+o.raw).indexOf(q)>=0);});
  var shown=S.bk.showAll?l:l.slice(0,60),day="",rows="";
  shown.forEach(function(o){if(o.date!==day){day=o.date;rows+='<p class="bk-day">'+esc(cap(new Intl.DateTimeFormat("fr-FR",{weekday:"long",day:"numeric",month:"long"}).format(parseKey(o.date))))+'</p>';}
    var k=bkSector(o);rows+='<button type="button" class="bk-op" data-act="bk-op" data-id="'+esc(o.id)+'"><span class="bk-ic">'+bkIcon(k)+'</span><span class="grow"><b>'+esc(o.label)+'</b><small>'+esc(secName(k))+(o.pending?' · en cours':'')+'</small></span>'+bkAmt(o.amount,o.amount>0?"pos":"")+'</button>';});
  return '<section aria-labelledby="bko-h"><div class="sec-head"><h2 class="sec" id="bko-h">Opérations</h2><span class="hint num">'+l.length+'</span></div>'+
    '<div class="bk-filter"><input type="search" class="bk-q" data-bk-q placeholder="Rechercher (ex. Uber, SNCF…)" value="'+esc(S.bk.q)+'" aria-label="Rechercher une opération">'+
    (sec?'<button class="chip plain" type="button" data-act="bk-sec" data-k="">'+esc(secName(sec))+' '+icon("x")+'</button>':'')+'</div>'+
    '<div class="card list-card bk-ops">'+(rows||'<p class="hint" style="padding:14px">Aucune opération.</p>')+'</div>'+
    (l.length>shown.length?'<p class="hint"><button class="linklike" type="button" data-act="bk-all">Afficher les '+l.length+' opérations</button></p>':'')+'</section>';
}

/* ---------- Courbe du solde ---------- */
function drawBkChart(){
  var box=document.getElementById("bk-chart");if(!box)return;var solde=bkSolde();if(solde==null){box.innerHTML="";return;}
  var ops=bkOps(),days={};ops.forEach(function(o){days[o.date]=(days[o.date]||0)+o.amount;});
  var keys=Object.keys(days).sort();if(!keys.length){box.innerHTML="";return;}
  var t=todayKey(),pts=[],bal=solde,d=parseKey(t),start=parseKey(keys[0]);start.setDate(start.getDate()-1);
  while(d>=start){var k=keyOf(d);pts.unshift({k:k,v:bal});if(days[k])bal-=days[k];d.setDate(d.getDate()-1);}
  if(pts.length>120)pts=pts.slice(-120);
  /* projection pointillée jusqu'à la fin du mois */
  var real=pts.length,pj=!S.bk.month?bkProjection(monthOf(t)):null;
  if(pj&&pj.left>0){var v0=pts[real-1].v;for(var q=1;q<=pj.left;q++){var dq=parseKey(t);dq.setDate(dq.getDate()+q);pts.push({k:keyOf(dq),v:v0+(pj.proj-v0)*q/pj.left,proj:true});}}
  var W=Math.max(300,box.clientWidth),H=220,pl=56,pr=16,pt=12,pb=26,vs=pts.map(function(p){return p.v;}),lo=Math.min.apply(null,vs.concat([0])),hi=Math.max.apply(null,vs);if(hi===lo)hi=lo+10;
  var span=hi-lo;lo-=span*.08;hi+=span*.08;
  function X(i){return pl+(pts.length<2?0:i/(pts.length-1)*(W-pl-pr));}function Y(v){return pt+(hi-v)/(hi-lo)*(H-pt-pb);}
  var g="",n=4;for(var i=0;i<=n;i++){var v=lo+(hi-lo)*i/n;g+='<line class="gl" x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text class="ax" x="'+(pl-8)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+esc(euro(Math.round(v)))+'</text>';}
  if(lo<0)g+='<line class="ref" x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(0)+'" y2="'+Y(0)+'"/>';
  var nT=Math.max(2,Math.floor((W-pl-pr)/110));for(var j=0;j<nT;j++){var idx=Math.round(j*(pts.length-1)/(nT-1)),p=pts[idx];g+='<text class="ax" x="'+X(idx)+'" y="'+(H-6)+'" text-anchor="'+(j===0?"start":j===nT-1?"end":"middle")+'">'+esc(parseKey(p.k).getDate()+" "+fMonthS.format(parseKey(p.k)))+'</text>';}
  var rp=pts.slice(0,real),line=rp.map(function(p,i){return (i?"L":"M")+X(i).toFixed(1)+" "+Y(p.v).toFixed(1);}).join(" ");
  var area=line+" L"+X(real-1).toFixed(1)+" "+(H-pb)+" L"+X(0).toFixed(1)+" "+(H-pb)+" Z";
  var pline=real<pts.length?pts.slice(real-1).map(function(p,i){return (i?"L":"M")+X(real-1+i).toFixed(1)+" "+Y(p.v).toFixed(1);}).join(" "):"";
  box.innerHTML='<svg width="'+W+'" height="'+H+'" aria-hidden="true"><defs><linearGradient id="bk-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ar0"/><stop offset="1" class="ar1"/></linearGradient></defs>'+g+
    '<path d="'+area+'" fill="url(#bk-area)"/><path class="ln-note" d="'+line+'"/>'+(pline?'<path class="ln-proj'+(pts[pts.length-1].v<0?" neg":"")+'" d="'+pline+'"/><text class="lb bk-plb" x="'+(X(pts.length-1)-4)+'" y="'+(Y(pts[pts.length-1].v)-9)+'" text-anchor="end">'+esc(euro(Math.round(pts[pts.length-1].v)))+'</text>':'')+'<circle class="dt-note" cx="'+X(real-1)+'" cy="'+Y(pts[real-1].v)+'" r="4.5"/>'+
    '<line class="xh" id="bk-xh" x1="0" x2="0" y1="'+pt+'" y2="'+(H-pb)+'" visibility="hidden"/><circle class="dt-hl" id="bk-hl" r="6" visibility="hidden"/><rect class="hit" x="'+pl+'" y="0" width="'+(W-pl-pr)+'" height="'+H+'"/></svg>';
  var svg=box.querySelector("svg"),tip=document.getElementById("bk-tip"),xh=document.getElementById("bk-xh"),hl=document.getElementById("bk-hl");
  svg.addEventListener("pointermove",function(e){var r=svg.getBoundingClientRect(),i=Math.round((e.clientX-r.left-pl)/(W-pl-pr)*(pts.length-1));i=Math.max(0,Math.min(pts.length-1,i));var p=pts[i],x=X(i),y=Y(p.v);
    xh.setAttribute("x1",x);xh.setAttribute("x2",x);xh.setAttribute("visibility","visible");hl.setAttribute("cx",x);hl.setAttribute("cy",y);hl.setAttribute("visibility","visible");
    tip.innerHTML='<b>'+esc(cap(fDMY.format(parseKey(p.k))))+'</b><span class="tr">'+(p.proj?"Projection":"Solde en fin de journée")+'<b class="num">'+esc(money(p.v))+'</b></span>'+(days[p.k]?'<small>'+(days[p.k]>0?"+":"−")+esc(money(Math.abs(days[p.k])))+' ce jour-là</small>':'');
    tip.hidden=false;var left=box.offsetLeft+x+14;if(left+tip.offsetWidth>box.offsetLeft+W)left=box.offsetLeft+x-tip.offsetWidth-14;tip.style.left=left+"px";tip.style.top=(box.offsetTop+Math.max(4,y-30))+"px";});
  svg.addEventListener("pointerleave",function(){xh.setAttribute("visibility","hidden");hl.setAttribute("visibility","hidden");tip.hidden=true;});
}

/* ---------- Analyses (calculées sur ce PC, sans IA) ---------- */
function bkDaysIn(m){var d=parseKey(m+"-01");d.setMonth(d.getMonth()+1);d.setDate(0);return d.getDate();}
function bkElapsed(m){return m===monthOf(todayKey())?parseKey(todayKey()).getDate():bkDaysIn(m);}
function bkSince(days){var k=keyOf(addDays(new Date(),-days));return S.banque.ops.filter(function(o){return o.date>k&&!isInternal(o);});}
/* revenus réguliers (virement des parents, CAF, salaire…) pas encore arrivés ce mois-ci */
function recurringIncome(m){
  var hm=histMonths(m).slice(0,3),seen={};if(hm.length<2)return [];
  S.banque.ops.forEach(function(o){if(o.amount<=0||isInternal(o))return;var mo=monthOf(o.date);if(hm.indexOf(mo)<0&&mo!==m)return;var k=merchantKey(o);
    (seen[k]=seen[k]||{label:o.label,months:{}}).months[mo]=(seen[k].months[mo]||0)+o.amount;});
  return Object.keys(seen).map(function(k){return seen[k];}).filter(function(r){var ms=hm.filter(function(p){return r.months[p];});if(ms.length<2)return false;
    r.avg=ms.reduce(function(a,p){return a+r.months[p];},0)/ms.length;r.done=!!r.months[m];return r.avg>=5;});
}
/* projection du solde à la fin du mois, au rythme actuel des dépenses courantes */
function bkProjection(m){
  var plan=bkPlan(m),solde=plan.solde;if(solde==null||m!==monthOf(todayKey()))return null;
  var el=bkElapsed(m),list=opsIn(m),recDone=plan.rec.filter(function(r){return r.done;}).reduce(function(a,r){return a+(r.months[m]||0);},0);
  var varSpent=Math.max(0,spendOf(list)-recDone),recAvg=plan.rec.reduce(function(a,r){return a+r.avg;},0);
  var rate=el>=6?varSpent/el:plan.h.n?Math.max(0,plan.h.spend-recAvg)/30:varSpent/Math.max(1,el);
  var incTodo=recurringIncome(m).filter(function(r){return !r.done;}).reduce(function(a,r){return a+r.avg;},0);
  var left=bkDaysIn(m)-el;
  return {rate:rate,left:left,incTodo:incTodo,todo:plan.todo,proj:solde-rate*left-plan.todo+incTodo};
}
function bkInsights(m,plan){
  var out=[],isNow=m===monthOf(todayKey()),list=opsIn(m),el=bkElapsed(m),di=bkDaysIn(m),h=plan.h,spent=bySector(list);
  function add(tone,ic,title,text){out.push({tone:tone,ic:ic,title:title,text:text});}
  var p=isNow?bkProjection(m):null;
  if(p){plan.proj=p.proj;
    var t=p.proj<0?"bad":p.proj<plan.reserve?"warn":"good";
    add(t,t==="good"?"trend":"alert",p.proj<0?"Découvert probable d'ici la fin du mois":"Fin du mois : environ "+money(p.proj),
      "À ce rythme (≈ "+money(p.rate)+" de dépenses courantes par jour), ton solde serait d'environ "+money(p.proj)+" le "+di+(p.todo?", après "+money(p.todo)+" de prélèvements":"")+(p.incTodo?" et "+money(p.incTodo)+" d'entrées attendues":"")+".");}
  /* secteurs en avance sur tes habitudes */
  if(h.n){var over=[];Object.keys(spent).forEach(function(k){var avg=h.sec[k]||0,exp=avg*el/di;if(spent[k]>exp*1.3&&spent[k]-exp>8)over.push({k:k,s:spent[k],e:exp,a:avg});});
    over.sort(function(a,b){return (b.s-b.e)-(a.s-a.e);}).slice(0,2).forEach(function(o){add("warn","alert",secName(o.k)+" : plus que d'habitude",money(o.s)+" déjà dépensés"+(isNow?" au "+el+" du mois, contre ≈ "+money(o.e)+" d'habitude à cette date":" contre ≈ "+money(o.a)+" un mois normal")+".");});
    var good=Object.keys(h.sec).filter(function(k){return h.sec[k]>20&&(spent[k]||0)<h.sec[k]*el/di*0.6;}).sort(function(a,b){return h.sec[b]-h.sec[a];})[0];
    if(good&&isNow&&el>=7)add("good","check",secName(good)+" : bien tenu","Seulement "+money(spent[good]||0)+" ce mois-ci, alors que tu dépenses ≈ "+money(h.sec[good])+" un mois normal.");}
  /* petites dépenses */
  var l30=bkSince(30),small=l30.filter(function(o){return o.amount<0&&o.amount>-5;});
  if(small.length>=8){var st=-small.reduce(function(a,o){return a+o.amount;},0),cnt={};small.forEach(function(o){cnt[o.label]=(cnt[o.label]||0)+1;});var top=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a];})[0];
    add("info","zap","Les petites dépenses s'additionnent",small.length+" achats de moins de 5 € en 30 jours, soit "+money(st)+" (≈ "+money(st*12)+" sur un an). Le plus fréquent : "+top+" ("+cnt[top]+" fois).");}
  /* abonnements */
  var subs=plan.rec.filter(function(r){return r.sec==="abos";});
  if(subs.length){var y=subs.reduce(function(a,r){return a+r.avg;},0)*12;add("info","phone","Tes abonnements : "+money(y)+" par an",subs.map(function(r){return r.label+" "+money(r.avg);}).join(", ")+" par mois. Vérifie que tu les utilises tous.");}
  /* commerçant n°1 */
  var mer={};l30.forEach(function(o){if(o.amount<0){mer[o.label]=(mer[o.label]||{n:0,t:0});mer[o.label].n++;mer[o.label].t-=o.amount;}});
  var tm=Object.keys(mer).sort(function(a,b){return mer[b].t-mer[a].t;})[0];
  if(tm)add("info","star","Là où part le plus d'argent : "+tm,money(mer[tm].t)+" en 30 jours, en "+mer[tm].n+" fois.");
  /* week-end */
  var wk=0,tot=0;l30.forEach(function(o){if(o.amount<0){tot-=o.amount;var d=parseKey(o.date).getDay();if(d===0||d===6)wk-=o.amount;}});
  if(tot>50&&wk/tot>0.45)add("info","calendar","Le week-end pèse lourd",Math.round(wk/tot*100)+" % de tes dépenses des 30 derniers jours tombent le samedi ou le dimanche.");
  /* épargne */
  if(h.n&&h.income>0){var r=(h.income-h.spend)/h.income;add(r>=0.1?"good":r<0?"bad":"warn",r>=0.1?"award":"target",r<0?"Tu dépenses plus que tu ne reçois":"Tu mets de côté "+Math.round(r*100)+" % de tes entrées",
    "Sur les "+h.n+" derniers mois : "+money(h.income)+" d'entrées et "+money(h.spend)+" de dépenses en moyenne par mois"+(r<0.1?". Viser 10 % d'épargne, ce serait "+money(h.income*0.1)+" par mois.":"."));}
  /* plus grosse dépense */
  var big=list.filter(function(o){return o.amount<0&&!isInternal(o);}).sort(function(a,b){return a.amount-b.amount;})[0];
  if(big&&-big.amount>=20)add("info","euro","Plus grosse dépense du mois",big.label+" : "+money(-big.amount)+" le "+fDM.format(parseKey(big.date))+".");
  /* autonomie */
  var daily=tot/30;if(isNow&&plan.solde!=null&&daily>0&&plan.solde>0){var dd=Math.floor(plan.solde/daily);add(dd<15?"warn":"info","clock","Ton solde tient environ "+dd+" jours","Sans nouvelle entrée, au rythme de "+money(daily)+" par jour (moyenne des 30 derniers jours).");}
  return out;
}
function bkInsightsCard(m,plan){
  var l=bkInsights(m,plan);if(!l.length)return "";
  return '<section class="card"><div class="sec-head"><div><h2 class="sec">Analyses</h2><p class="hint">Calculées sur ce PC à partir de tes opérations.</p></div></div><div class="bk-ins">'+
    l.map(function(i){return '<div class="bk-in '+i.tone+'"><span class="bk-in-ic">'+icon(i.ic)+'</span><div><b>'+esc(i.title)+'</b><p>'+esc(i.text)+'</p></div></div>';}).join("")+'</div></section>';
}
function bkWeekdayCard(){
  var l=bkSince(91),days=[0,0,0,0,0,0,0],names=["lun.","mar.","mer.","jeu.","ven.","sam.","dim."];
  l.forEach(function(o){if(o.amount<0)days[(parseKey(o.date).getDay()+6)%7]-=o.amount;});
  var weeks=13,avg=days.map(function(v){return v/weeks;}),mx=Math.max.apply(null,avg)||1,top=avg.indexOf(Math.max.apply(null,avg));
  if(!l.length)return "";
  return '<section class="card"><div class="sec-head"><div><h2 class="sec">Selon le jour</h2><p class="hint">Dépense moyenne par jour de la semaine (3 derniers mois).</p></div></div><div class="bk-wd">'+
    avg.map(function(v,i){return '<div class="bk-wdc'+(i===top?" bk-top":"")+'" title="'+esc(names[i]+" : "+money(v))+'"><b class="num">'+esc(euro(Math.round(v)))+'</b><i style="height:'+Math.max(3,v/mx*100)+'%"></i><span>'+names[i]+'</span></div>';}).join("")+'</div></section>';
}
function bkMerchantsCard(){
  var mer={};bkSince(30).forEach(function(o){if(o.amount<0){var k=o.label;mer[k]=(mer[k]||{n:0,t:0,s:bkSector(o)});mer[k].n++;mer[k].t-=o.amount;}});
  var keys=Object.keys(mer).sort(function(a,b){return mer[b].t-mer[a].t;}).slice(0,7);if(!keys.length)return "";
  var mx=mer[keys[0]].t;
  return '<section class="card"><div class="sec-head"><div><h2 class="sec">Où part ton argent</h2><p class="hint">Commerçants des 30 derniers jours.</p></div></div><ul class="bk-mer">'+
    keys.map(function(k){var x=mer[k];return '<li><span class="bk-ic">'+bkIcon(x.s)+'</span><span class="grow"><b>'+esc(k)+'</b><small>'+x.n+' achat'+(x.n>1?"s":"")+' · '+esc(secName(x.s))+'</small><span class="bk-bar"><i style="width:'+(x.t/mx*100)+'%;background:'+(BK_COL[x.s]||"var(--ok)")+'"></i></span></span><b class="num bk-amt">'+money(x.t)+'</b></li>';}).join("")+'</ul></section>';
}

/* ---------- Coach Titan (IA) ---------- */
function bkSummary(m){
  var plan=bkPlan(m),list=opsIn(m),b=bySector(list),mer={},p=bkProjection(m);
  bkSince(30).forEach(function(o){if(o.amount<0){var k=o.label;mer[k]=(mer[k]||{n:0,t:0});mer[k].n++;mer[k].t-=o.amount;}});
  var top=Object.keys(mer).sort(function(a,c){return mer[c].t-mer[a].t;}).slice(0,10).map(function(k){return "- "+k+" : "+money(mer[k].t)+" ("+mer[k].n+" achat"+(mer[k].n>1?"s":"")+")";});
  var hist=[];for(var i=1;i<=6;i++){var pm=shiftMonth(m,-i),pl=opsIn(pm);if(!pl.length)continue;var pb=bySector(pl);
    hist.push("- "+monthLabel(pm)+" : entrées "+money(incomeOf(pl))+", dépenses "+money(spendOf(pl))+" (dont "+Object.keys(pb).sort(function(x,y){return pb[y]-pb[x];}).slice(0,4).map(function(k){return secName(k)+" "+money(pb[k]);}).join(", ")+")");}
  var ins=bkInsights(m,plan).map(function(x){return "- "+x.title+" : "+x.text;});
  return ["Mois analysé : "+monthLabel(m)+" (jour "+bkElapsed(m)+" sur "+bkDaysIn(m)+", il reste "+plan.dl+" jours)","Solde actuel : "+(plan.solde==null?"inconnu":money(plan.solde)),"Somme à garder de côté : "+(plan.reserve?money(plan.reserve):"aucune"),
    "Prélèvements encore à venir ce mois : "+money(plan.todo),"Marge pour finir le mois : "+(plan.free==null?"inconnue":money(plan.free)+" soit "+money(plan.perDay)+" par jour"),
    p?"Projection du solde en fin de mois au rythme actuel : "+money(p.proj)+" (dépenses courantes ≈ "+money(p.rate)+"/jour, entrées encore attendues "+money(p.incTodo)+")":"",
    "Entrées ce mois : "+money(incomeOf(list))+(plan.h.n?" (moyenne "+money(plan.h.income)+"/mois)":""),"Dépenses ce mois : "+money(spendOf(list))+(plan.h.n?" (moyenne "+money(plan.h.spend)+"/mois sur "+plan.h.n+" mois)":""),
    "Dépenses par secteur ce mois (moyenne habituelle entre parenthèses) :"].concat(Object.keys(b).sort(function(x,y){return b[y]-b[x];}).map(function(k){return "- "+secName(k)+" : "+money(b[k])+(plan.h.sec[k]?" ("+money(plan.h.sec[k])+")":"");}))
    .concat(["Enveloppes restantes calculées par le carnet :"].concat(plan.secs.map(function(s){return "- "+s.name+" : "+(s.left==null?"?":money(s.left))+(s.budget?" (budget fixé "+money(s.budget)+")":"");})))
    .concat(["Dépenses qui reviennent chaque mois :"].concat(plan.rec.map(function(r){return "- "+r.label+" : "+money(r.avg)+(r.done?" (déjà payé)":" (à venir)");})))
    .concat(["Mois précédents :"].concat(hist.length?hist:["- pas encore d'historique"]))
    .concat(["Commerçants des 30 derniers jours :"].concat(top))
    .concat(["Constats calculés :"].concat(ins)).filter(Boolean).join("\n");
}
var BK_SYS="Tu es Titan, le coach budget de Mon Carnet. Tu aides un étudiant à gérer son argent. Français, tutoiement, ton simple, motivant et sans jugement. Tu t'appuies uniquement sur les chiffres fournis, sans en inventer. "+
  "Tu ne donnes aucun conseil d'investissement, de placement ou de crédit : seulement de la gestion du quotidien (dépenses, budget, épargne de précaution).";
var BK_FMT="Réponds avec ces parties, en titres courts (###) et listes :\n### En bref\n2 phrases sur la situation du mois, avec une note de santé du budget sur 10.\n### Tu peux encore dépenser\nPar secteur (courses, restos, transports, loisirs, shopping…), des montants concrets jusqu'à la fin du mois, cohérents avec la marge et la projection.\n### Mes conseils\n4 conseils précis tirés de ses vraies dépenses (commerçants, petites dépenses, abonnements, jours), chacun avec l'économie estimée par mois en euros.\n### À surveiller\nLes risques (découvert, secteur qui dérape, prélèvement à venir). Écris « Rien d'inquiétant » s'il n'y en a pas.\n### Objectif du mois\nUn seul objectif simple et chiffré.";
function bkAnalyse(silent){
  if(!fileApi||!fileApi.aiChat){if(!silent)toast("Titan fonctionne uniquement dans l'application installée.");return;}
  if(S.bk.aiBusy)return;var m=curMonth();S.bk.aiBusy=true;if(S.ui.view==="banque")render();
  fileApi.aiChat({messages:[{role:"system",content:BK_SYS},{role:"user",content:"Voici mon budget :\n"+bkSummary(m)+"\n\n"+BK_FMT}]}).then(function(r){S.bk.aiBusy=false;
    if(!r||!r.ok){if(!silent)toast(typeof titanErr==="function"?titanErr(r):"Titan est indisponible.");render();return;}
    S.banque.ai={m:m,at:Date.now(),text:String(r.message&&r.message.content||"").trim()};persist();render();
    if(silent&&S.ui.view!=="banque"&&typeof pushNotif==="function")pushNotif({cat:"banque",type:"propose",urgent:false,title:"Ton point budget est prêt",body:"Titan a analysé tes dépenses du mois : conseils et montants à ne pas dépasser.",view:"banque"});
  },function(){S.bk.aiBusy=false;if(!silent)toast("Titan est injoignable.");render();});
}
function bkAsk(q){
  q=String(q||"").trim();if(!q)return;if(!fileApi||!fileApi.aiChat){toast("Titan fonctionne uniquement dans l'application installée.");return;}
  var m=curMonth(),qa={q:q,a:null};S.bk.qa=(S.bk.qa||[]).concat([qa]).slice(-6);S.bk.asking=true;render();
  var msgs=[{role:"system",content:BK_SYS+" Réponds en moins de 180 mots, avec des montants concrets."},{role:"user",content:"Mon budget :\n"+bkSummary(m)}];
  S.bk.qa.slice(0,-1).forEach(function(x){if(x.a){msgs.push({role:"user",content:x.q});msgs.push({role:"assistant",content:x.a});}});
  msgs.push({role:"user",content:q});
  fileApi.aiChat({messages:msgs}).then(function(r){S.bk.asking=false;qa.a=r&&r.ok?String(r.message&&r.message.content||"").trim():(typeof titanErr==="function"?titanErr(r):"Titan est indisponible.");qa.err=!(r&&r.ok);render();},
    function(){S.bk.asking=false;qa.a="Titan est injoignable.";qa.err=true;render();});
}
function bkCoachCard(m,plan){
  var ai=S.banque.ai,fresh=ai&&ai.m===m,qa=S.bk.qa||[];
  var sugg=["Je peux m'acheter un jeu à 60 € ce mois-ci ?","Comment dépenser moins en restos ?","Combien je peux mettre de côté par mois ?"];
  return '<section class="card bk-ai"><div class="sec-head"><div><h2 class="sec">'+icon("sparkle")+'Coach Titan</h2><p class="hint">Titan analyse tout ton budget et te conseille. Il reçoit un résumé chiffré (secteurs, commerçants, abonnements), jamais ton nom ni ton numéro de compte.</p></div>'+
    '<button class="btn sm'+(fresh?"":" primary")+'" type="button" data-act="bk-ai"'+(S.bk.aiBusy?" disabled":"")+'>'+(S.bk.aiBusy?'<span class="spin"></span>Analyse…':icon("sparkle")+(fresh?"Refaire l'analyse":"Analyser tout mon budget"))+'</button></div>'+
    (fresh?'<div class="md bk-ai-txt">'+md(ai.text)+'</div><p class="hint">Analyse '+esc(relTime(ai.at))+(S.settings.banqueAiAuto!==false?" · refaite automatiquement chaque jour après l'actualisation":"")+'.</p>':
      (S.bk.aiBusy?'<p class="hint">Titan lit tes dépenses…</p>':'<p class="hint">Bilan du mois, ce que tu peux encore dépenser par secteur, conseils chiffrés, risques à surveiller et un objectif.</p>'))+
    '<div class="bk-qa">'+qa.map(function(x){return '<div class="bk-q"><b>'+esc(x.q)+'</b></div>'+(x.a?'<div class="md bk-a'+(x.err?" err":"")+'">'+md(x.a)+'</div>':'<div class="bk-a"><span class="spin"></span> Titan réfléchit…</div>');}).join("")+'</div>'+
    '<form class="bk-ask" data-bk-askform><input type="text" data-bk-askin placeholder="Pose une question sur ton budget…" aria-label="Question pour Titan sur ton budget"'+(S.bk.asking?" disabled":"")+'><button class="btn sm" type="submit"'+(S.bk.asking?" disabled":"")+'>'+icon("send")+'Demander</button></form>'+
    (qa.length?'':'<div class="bk-sugg">'+sugg.map(function(s){return '<button class="chip plain" type="button" data-act="bk-sugg" data-q="'+esc(s)+'">'+esc(s)+'</button>';}).join("")+'</div>')+
    '<label class="nt-auto bk-aiauto"><input type="checkbox" class="switch" data-set="banqueAiAuto" data-type="bool"'+(S.settings.banqueAiAuto!==false?" checked":"")+'><span>Analyse automatique chaque jour</span></label></section>';
}
document.addEventListener("submit",function(e){if(e.target&&e.target.hasAttribute&&e.target.hasAttribute("data-bk-askform")){e.preventDefault();var i=e.target.querySelector("[data-bk-askin]");if(i&&i.value.trim())bkAsk(i.value);}});
ACTS["bk-sugg"]=function(t){bkAsk(t.getAttribute("data-q"));};

/* Titan (la conversation principale) peut lire le budget */
function bkRegisterTitan(){
  if(typeof TITAN_TOOLS==="undefined"||typeof T!=="function"||TITAN_TOOLS.some(function(t){return t.function&&t.function.name==="budget";}))return;
  TITAN_TOOLS.push(T("budget","Budget et compte en banque de l'utilisateur (BoursoBank) : solde, dépenses du mois par secteur, ce qu'il peut encore dépenser, abonnements, projection de fin de mois, constats. À utiliser pour toute question d'argent, de dépenses ou d'achat.",{}));
  TOOL_STEP.budget="Je regarde ton budget…";
  if(typeof VIEW_NAMES!=="undefined")VIEW_NAMES.banque="Banque (compte, dépenses, budget)";
  TITAN_TOOLS.forEach(function(t){var p=t.function&&t.function.name==="ouvrir_page"&&t.function.parameters&&t.function.parameters.properties&&t.function.parameters.properties.page;if(p&&p.enum&&p.enum.indexOf("banque")<0)p.enum.push("banque");});
  var prev=runTool;runTool=function(name,a){if(name==="budget"){if(!S.banque||!S.banque.accounts||!S.banque.accounts.length)return {ok:false,erreur:"Aucun compte relié : la page Banque permet de connecter BoursoBank."};return {ok:true,resume:bkSummary(monthOf(todayKey()))};}return prev(name,a);};
}

/* ---------- Fenêtres ---------- */
function bkOpenOp(id){
  var o=S.banque.ops.filter(function(x){return x.id===id;})[0];if(!o)return;closePalette();M={type:"bk-op",id:id};var k=bkSector(o),mk=merchantKey(o);
  var opts=SECT.concat(SECT_IN).map(function(s){return '<option value="'+s[0]+'"'+(s[0]===k?" selected":"")+'>'+esc(s[1])+'</option>';}).join("");
  openSheet('<header><h2>'+esc(o.label)+'</h2><button class="btn ghost icon" type="button" data-act="close-modal" aria-label="Fermer">'+icon("x")+'</button></header><div class="body">'+
    '<p class="bk-big num'+(o.amount>0?" pos":"")+'">'+money(o.amount)+'</p><p class="hint">'+esc(cap(fDMY.format(parseKey(o.date))))+(o.pending?" · paiement en cours":"")+'<br>'+esc(o.raw)+(o.cat?'<br>Catégorie BoursoBank : '+esc(o.cat):'')+'</p>'+
    '<div class="field"><label for="bk-sec">Secteur</label><select id="bk-sec">'+opts+'</select></div>'+
    '<label class="nt-auto"><input type="checkbox" id="bk-rule" class="switch" checked><span>Ranger aussi toutes les opérations « '+esc(mk)+' » dans ce secteur</span></label></div>'+
    '<footer><span class="spacer"></span><button class="btn ghost" type="button" data-act="close-modal">Annuler</button><button class="btn primary" type="button" data-act="bk-op-save">'+icon("check")+'Enregistrer</button></footer>',"sm");
}
function bkSaveOp(){
  if(!M||M.type!=="bk-op")return;var o=S.banque.ops.filter(function(x){return x.id===M.id;})[0];if(!o)return;
  var k=document.getElementById("bk-sec").value,rule=document.getElementById("bk-rule").checked;
  if(rule){S.banque.rules[merchantKey(o)]=k;delete S.banque.over[o.id];}else S.banque.over[o.id]=k;
  closeModal(true);persist();render();toast("Rangé dans « "+secName(k)+" »");
}
function bkOpenBudgets(){
  closePalette();M={type:"bk-bud"};var b=S.banque.budgets||{},h=histAvg(curMonth());
  openSheet('<header><h2>Budgets du mois</h2><button class="btn ghost icon" type="button" data-act="close-modal" aria-label="Fermer">'+icon("x")+'</button></header><form class="body" id="bk-bud-form" autocomplete="off">'+
    '<p class="hint">Laisse vide pour que le carnet calcule l\'enveloppe tout seul, d\'après ton solde et tes habitudes.</p>'+
    '<div class="field"><label for="bk-res">Garder de côté (jamais dépensé)</label><input type="number" id="bk-res" min="0" step="10" value="'+esc(S.banque.reserve)+'"></div><div class="bk-bud-grid">'+
    SECT.filter(function(s){return !FIXED_SECT[s[0]]&&s[0]!=="virement"&&s[0]!=="cash";}).map(function(s){return '<div class="field"><label for="bkb-'+s[0]+'">'+esc(s[1])+(h.sec[s[0]]?' <span class="muted">(habituel '+esc(euro(Math.round(h.sec[s[0]])))+')</span>':'')+'</label><input type="number" id="bkb-'+s[0]+'" data-k="'+s[0]+'" min="0" step="5" value="'+esc(b[s[0]]||"")+'" placeholder="Auto"></div>';}).join("")+
    '</div></form><footer><span class="spacer"></span><button class="btn ghost" type="button" data-act="close-modal">Annuler</button><button class="btn primary" type="button" data-act="bk-bud-save">'+icon("check")+'Enregistrer</button></footer>',"sm");
}
function bkSaveBudgets(){
  var b={};Array.prototype.forEach.call(document.querySelectorAll("#bk-bud-form [data-k]"),function(i){var v=parseFloat(i.value);if(v>0)b[i.getAttribute("data-k")]=v;});
  S.banque.budgets=b;S.banque.reserve=Math.max(0,parseFloat(document.getElementById("bk-res").value)||0);S.banque.reserveSet=true;closeModal(true);persist();render();toast("Budgets enregistrés");
}

ACTS["bk-login"]=function(){bkLogin();};
ACTS["bk-sync"]=function(){bkSync(true);};
ACTS["bk-logout"]=function(){if(!fileApi||!fileApi.banqueLogout)return;fileApi.banqueLogout().then(function(){S.bk.linked=false;render();toast("Session BoursoBank effacée de ce PC",{label:"Effacer aussi les opérations",fn:function(){S.banque=JSON.parse(JSON.stringify(BK_EMPTY));persist();render();}});});};
ACTS["bk-month"]=function(t){S.bk.month=shiftMonth(curMonth(),Number(t.getAttribute("data-d")));if(S.bk.month>monthOf(todayKey()))S.bk.month=null;render();};
ACTS["bk-sec"]=function(t){S.bk.sec=t.getAttribute("data-k")||"";S.bk.showAll=false;render();var el=document.getElementById("bko-h");if(el&&S.bk.sec)el.scrollIntoView({block:"start",behavior:"smooth"});};
ACTS["bk-all"]=function(){S.bk.showAll=true;render();};
ACTS["bk-op"]=function(t){bkOpenOp(t.getAttribute("data-id"));};
ACTS["bk-op-save"]=function(){bkSaveOp();};
ACTS["bk-budgets"]=function(){bkOpenBudgets();};
ACTS["bk-bud-save"]=function(){bkSaveBudgets();};
ACTS["bk-ai"]=function(){bkAnalyse(false);};
ACTS["bk-hide"]=function(){S.settings.banqueHide=!S.settings.banqueHide;persist();render();};
document.addEventListener("input",function(e){if(e.target&&e.target.hasAttribute&&e.target.hasAttribute("data-bk-q")){S.bk.q=e.target.value;var pos=e.target.selectionStart;render();var i=document.querySelector("[data-bk-q]");if(i){i.focus();try{i.setSelectionRange(pos,pos);}catch(x){}}}});
