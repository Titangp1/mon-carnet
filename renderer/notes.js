"use strict";
/* Mon Carnet : catégorie « Notes ». Relevé des notes, lu automatiquement dans les mails de l'école
   (« Note projet… », « Notes projet : « … » ») et complété à la main. Courbe de progression et moyennes. */

S.grades={busy:false,at:null,err:null,period:"all"};
try{S.grades.at=Number(localStorage.getItem("carnet-notes-deep-at"))||null;}catch(e){}
var NOTE_TYPES=[["projet","Projet"],["examen","Examen"],["partiel","Partiel"],["qcm","QCM"],["devoir","Devoir"],["oral","Oral"],["autre","Autre"]];
var DEEP_EVERY=30*60*1000;

/* ---------- Lecture d'un mail de notes ---------- */
function gNum(s){var n=parseFloat(String(s).replace(",","."));return isFinite(n)?n:null;}
function r2(n){return Math.round(n*100)/100;}
function fmtN(n){if(n==null||!isFinite(n))return "–";return String(r2(n)).replace(".",",");}
function fmt20(n){if(n==null||!isFinite(n))return "–";var s=(Math.round(n*100)/100).toFixed(2).replace(/0+$/,"").replace(/\.$/,"");return s.replace(".",",");}
var GRADE_RE=/^(.*\S)\s*:\s*(-?\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)\s*\.?$/;
var FINAL_RE=/note\s+finale|note\s+globale|note\s+g[ée]n[ée]rale|moyenne|total|note\s+du\s+(module|projet|bloc)|note\s+obtenue|r[ée]sultat\s+final/i;
/* Texte d'un mail → {lignes de notes, note finale, malus} (les ** et * de mise en forme sont ignorés) */
function parseGradeText(text){
  var t=String(text||"").replace(/\r/g,"").replace(/[*_]+/g,"").replace(/ /g," ");
  var lines=t.split("\n"),buf="",items=[],malus=null;
  lines.forEach(function(raw){
    var l=raw.replace(/\s+/g," ").trim();
    if(!l){buf="";return;}
    var cand=buf?buf+" "+l:l,m=GRADE_RE.exec(cand);
    if(m){
      var label=m[1].replace(/\s*:\s*$/,"").trim(),ci=label.lastIndexOf(" : ");if(ci<0)ci=label.lastIndexOf(": ");
      if(ci>=0&&label.length-ci>4)label=label.slice(ci+1).replace(/^:\s*/,"").trim();
      var w=/\((\d+(?:[.,]\d+)?)\s*%\s*\)/.exec(label),note=gNum(m[2]),sur=gNum(m[3]);
      label=label.replace(/\s*\(\d+(?:[.,]\d+)?\s*%\s*\)\s*/,"").replace(/\s+/g," ").trim();
      if(note!=null&&sur&&sur>0&&note<=sur*1.2&&label.length<=200)items.push({label:label||"Note",poids:w?gNum(w[1]):null,note:note,sur:sur});
      buf="";return;}
    var mm=/^(.*\bmalus\b[^:]*):\s*(.*)$/i.exec(cand);
    if(mm){var v=/(-?\d+(?:[.,]\d+)?)/.exec(mm[2]);malus=v?Math.abs(gNum(v[1])):null;buf="";return;}
    buf=cand.length>220?l:cand;
  });
  var finalIdx=-1;items.forEach(function(it,i){if(FINAL_RE.test(it.label))finalIdx=i;});
  var fin=finalIdx>=0?items[finalIdx]:null,details=items.filter(function(it,i){return i!==finalIdx;});
  return {details:details,final:fin,malus:malus};
}
function weightedOf(details){
  var ws=0,s=0,n=0,sp=0;
  details.forEach(function(d){var v=d.note/d.sur*20;n++;sp+=v;if(d.poids){ws+=d.poids;s+=v*d.poids;}});
  if(ws>0)return s/ws;return n?sp/n:null;
}
function titleFromMail(m,flat){
  var b=/\bnotes?\s+(?:pour|du|de|d'|concernant)\s+(?:la|le|l'|ton|ta|votre)?\s*(projet|module|cours|examen|partiel|devoir|qcm|oral|matière|bloc)?\s*[«"“]?\s*(.{3,140}?)\s*[»"”]?\s*(?:\.\s|\.$|:|\n|$|\s+d[ée]tails?\b|\s+voici\b|\s+bonne\s)/i.exec(flat);
  var subj=String(m.subject||"").replace(/^\s*((re|tr|fwd?)\s*:\s*)+/i,"");
  var s=subj.replace(/^\s*(notes?|r[ée]sultats?)\s*(?:de|du|des|d')?\s*/i,"").replace(/^(projet|module|cours|examen|partiel|devoir|qcm|oral|bloc)\b\s*/i,"").replace(/^\s*:\s*/,"").replace(/^[«"“\s]+|[»"”\s]+$/g,"").trim();
  var typeWord=(b&&b[1])||(/\b(projet|module|cours|examen|partiel|devoir|qcm|oral)\b/i.exec(subj)||[])[1]||"";
  var title=(b&&b[2]&&b[2].length>=4?b[2]:s)||subj||"Note";
  title=title.replace(/^[«"“\s]+|[»"”\s]+$/g,"").trim();
  var ty=norm(typeWord);ty=ty==="module"||ty==="cours"||ty==="bloc"||ty==="matiere"?"projet":ty;
  return {titre:cap(title),type:NOTE_TYPES.some(function(x){return x[0]===ty;})?ty:"projet"};
}
function looksLikeGradeMail(m){return /\bnotes?\b|r[ée]sultat|[ée]valuation|bulletin/i.test(String(m.subject||""))||/\bta note\b|\btes notes\b|\bnote finale\b|\bvotre note\b/i.test(String(m.text||"").slice(0,1500));}
function parseGradeMail(m){
  if(!m||!m.text||!looksLikeGradeMail(m))return null;
  var p=parseGradeText(m.text);
  if(!p.final&&!p.details.length)return parsePublishedMail(m);
  var sur=p.final?p.final.sur:20,note=p.final?p.final.note:null;
  if(note==null){var w=weightedOf(p.details);if(w==null)return null;note=r2(w*sur/20);}
  var flat=String(m.text).replace(/[*_]+/g,"").replace(/\s+/g," ");
  var tt=titleFromMail(m,flat);
  return {titre:tt.titre,type:tt.type,note:note,sur:sur,details:p.details,malus:p.malus,date:keyOf(new Date(m.date)),prof:typeof senderName==="function"?senderName(m.from):"",mailId:m.id};
}

/* Avis de la plateforme de l'école : « Note publiée : Quiz_… » / « Votre note relative à X a été publiée. X 19 / 20 » */
var CODE_PREFIX=/^(quiz+|qcm|test|devoir|examen|partiel|exercice|[ée]valuation)[\s_-]*(?:[a-z0-9]+[_-])*[a-z0-9]*\s*[-–:]\s*/i;
function parsePublishedMail(m){
  var flat=String(m.text||"").replace(/\*+/g," ").replace(/\s+/g," ").trim(),subj=String(m.subject||"").replace(/^\s*((re|tr|fwd?)\s*:\s*)+/i,"");
  var a=/(?:votre|ta)\s+note\s+(?:relative\s+[àa]|pour|de|du|au|à)\s+(?:l[ae]\s+|l['’]\s*)?(.{3,220}?)\s+a\s+[ée]t[ée]\s+publi[ée]e/i.exec(flat);
  var sp=/notes?\s+publi[ée]e?s?\s*:\s*(.+)$/i.exec(subj);
  if(!a&&!sp)return null;
  var rest=a?flat.slice(a.index+a[0].length):flat,re=/(?:^|[^\d\/.,])(\d{1,3}(?:[.,]\d{1,2})?)\s*\/\s*(\d{1,3}(?:[.,]\d{1,2})?)(?![\d\/])/g,g,note=null,sur=null;
  while((g=re.exec(rest))){var n=gNum(g[1]),t=gNum(g[2]);if(t>0&&t<=100&&n<=t){note=n;sur=t;break;}}
  if(note==null)return null;
  var raw=((a&&a[1])||(sp&&sp[1])||subj).replace(/^[«"“\s]+|[»"”\s.]+$/g,"").trim();
  var type=/^(quiz|qcm|test)/i.test(raw)?"qcm":/^devoir/i.test(raw)?"devoir":/^partiel/i.test(raw)?"partiel":/^examen/i.test(raw)?"examen":"autre";
  var titre=raw.replace(CODE_PREFIX,"").trim()||raw;
  return {titre:cap(titre),type:type,note:note,sur:sur,details:[],malus:null,date:keyOf(new Date(m.date)),prof:typeof senderName==="function"?senderName(m.from):"",mailId:m.id,comment:titre!==raw?raw:""};
}

/* ---------- Données ---------- */
function noteList(includeHidden){return Array.from(S.notes.values()).filter(function(n){return includeHidden||!n.hidden;}).sort(function(a,b){return (a.date+String(a.created||0).padStart(14,"0")).localeCompare(b.date+String(b.created||0).padStart(14,"0"));});}
function on20(n){return n.sur?n.note/n.sur*20:n.note;}
function coefOf(n){var c=Number(n.coef);return c>0?c:1;}
function schoolYearStart(){var d=new Date(),y=d.getMonth()>=7?d.getFullYear():d.getFullYear()-1;return y+"-08-15";}
function periodNotes(){var l=noteList();if(S.grades.period==="annee"){var k=schoolYearStart();l=l.filter(function(n){return n.date>=k;});}return l;}
function avgOf(list){var s=0,c=0;list.forEach(function(n){var k=coefOf(n);s+=on20(n)*k;c+=k;});return c?s/c:null;}
function notesUnseen(){var c=0;S.notes.forEach(function(n){if(n.source==="mail"&&!n.seen&&!n.hidden)c++;});return c;}
function mention(v){return v>=16?["Très bien","tb"]:v>=14?["Bien","b"]:v>=12?["Assez bien","ab"]:v>=10?["Passable","p"]:["Insuffisant","i"];}
function sameGrade(a,b){return a.titre===b.titre&&a.note===b.note&&a.sur===b.sur&&a.date===b.date&&JSON.stringify(a.details||[])===JSON.stringify(b.details||[])&&a.malus===b.malus;}

/* Fusion des notes lues dans les mails avec le relevé (les notes modifiées ou masquées à la main ne sont pas touchées) */
function scanGradeMails(mails,silent){
  if(S.settings.notesAuto===false||!Array.isArray(mails))return [];
  var byMail={};S.notes.forEach(function(n){if(n.mailId)byMail[n.mailId]=n;});
  var firstScan=false;try{firstScan=!localStorage.getItem("carnet-notes-scan");}catch(e){}
  var added=[],changed=[];
  mails.forEach(function(m){
    var p=parseGradeMail(m);if(!p)return;var ex=byMail[m.id];
    if(ex){if(ex.hidden||ex.edited)return;var upd=Object.assign({},ex,p);if(!sameGrade(ex,upd)){upd.updated=Date.now();changed.push(upd);}return;}
    var n=Object.assign({id:uid(),source:"mail",coef:1,created:new Date(m.date).getTime()||Date.now(),seen:firstScan,edited:false,hidden:false},p);
    byMail[m.id]=n;added.push(n);
  });
  var all=added.concat(changed);
  if(all.length){all.forEach(function(n){S.notes.set(n.id,n);});persist();renderSoon();}
  try{localStorage.setItem("carnet-notes-scan","1");}catch(e){}
  if(!firstScan&&!silent&&added.length&&S.settings.notifNotes!==false&&typeof pushNotif==="function"){
    added.filter(function(n){return Date.now()-parseKey(n.date).getTime()<7*86400000;}).slice(0,3).forEach(function(n){pushNotif({cat:"mail",type:"note",title:"Nouvelle note : "+fmt20(n.note)+"/"+fmtN(n.sur),body:n.titre+(n.prof?" · "+n.prof:""),view:"notes"});});
  }
  return added;
}
/* Recherche dans tout l'historique Gmail (les mails de notes peuvent dater de plus de 6 mois) */
function syncGrades(manual){
  if(!fileApi||!fileApi.mailGrades||!S.mail||!S.mail.account){
    if(S.mail&&S.mail.list)scanGradeMails(S.mail.list,!manual);
    if(manual)toast(S.mail&&S.mail.account?"Recherche indisponible : relance le carnet.":"Relie d'abord ta boîte mail dans la page Cours.");
    return Promise.resolve();}
  if(S.grades.busy)return Promise.resolve();
  S.grades.busy=true;renderSoon();
  var before=S.notes.size;
  return fileApi.mailGrades(mailOpts()).then(function(r){S.grades.busy=false;
    if(r&&r.ok){S.grades.err=null;S.grades.at=Date.now();try{localStorage.setItem("carnet-notes-deep-at",String(S.grades.at));}catch(e){}
      var add=scanGradeMails(r.mails||[],false);scanGradeMails(S.mail.list,true);
      if(manual)toast(add.length?add.length+" nouvelle"+(add.length>1?"s":"")+" note"+(add.length>1?"s":"")+" récupérée"+(add.length>1?"s":""):"Relevé à jour : aucune nouvelle note");}
    else{S.grades.err=(r&&r.error)||"network";if(manual)toast(typeof mailErrText==="function"?mailErrText(S.grades.err):"Gmail injoignable");}
    renderSoon();},function(){S.grades.busy=false;S.grades.err="network";renderSoon();});
}
/* Appelé après chaque synchro des mails (toutes les 5 min) */
function notesAfterMail(){
  scanGradeMails(S.mail.list,false);
  if(S.settings.notesAuto!==false&&(!S.grades.at||Date.now()-S.grades.at>DEEP_EVERY))syncGrades(false);
}
function initNotes(){
  if(S.mail&&S.mail.list&&S.mail.list.length)scanGradeMails(S.mail.list,true);
  window.addEventListener("resize",function(){if(S.ui.view==="notes")drawNotesChart();});
}

/* ---------- Page Notes ---------- */
function viewNotes(){
  var all=noteList(),list=periodNotes(),avg=avgOf(list),obj=Number(S.settings.notesObjectif)||0,acc=S.mail&&S.mail.account;
  /* les nouvelles notes sont « vues » dès que la page s'affiche */
  var unseen=false;S.notes.forEach(function(n){if(!n.seen){n.seen=true;unseen=true;}});if(unseen){persist();setTimeout(renderChrome,0);}
  var h='<header class="page-head"><div><p class="eyebrow">'+icon("school")+esc(S.settings.ecole||"Mon école")+'</p><h1 tabindex="-1">Notes</h1><p class="lede">'+
    (all.length?esc((avg!=null?"Moyenne "+fmt20(avg)+"/20 · ":"")+list.length+" note"+(list.length>1?"s":"")+(S.grades.at&&acc?" · mails vérifiés "+relTime(S.grades.at):"")):"Tes notes, ta moyenne et ta progression, récupérées dans tes mails de l'école.")+'</p></div>'+
    '<div class="head-actions">'+(acc?'<button class="btn" type="button" data-act="notes-sync"'+(S.grades.busy?" disabled":"")+'>'+(S.grades.busy?'<span class="spin"></span>Lecture des mails…':icon("refresh")+'Synchroniser')+'</button>':'')+
    '<button class="btn primary" type="button" data-act="note-new">'+icon("plus")+'Ajouter une note</button></div></header>';
  if(S.grades.err&&acc)h+='<div class="notice info"><div><b>'+esc(typeof mailErrText==="function"?mailErrText(S.grades.err):"Gmail injoignable.")+'</b> Les notes déjà récupérées restent affichées.</div></div>';
  if(!all.length){
    return h+'<section class="hero-empty"><span class="he-ico">'+icon("trend")+'</span><h2>'+(S.grades.busy?"Recherche de tes notes dans Gmail…":"Aucune note pour l'instant")+'</h2><p>'+
      (acc?"Le carnet lit automatiquement les mails de notes envoyés par l'école (par exemple « Notes projet : … ») et en tire ta note finale et le détail par critère. Tu peux aussi en ajouter à la main.":"Relie ta boîte mail de l'école dans la page Cours : le carnet y trouvera tes notes tout seul. En attendant, ajoute-les à la main.")+'</p>'+
      '<div class="row" style="justify-content:center">'+(acc?'<button class="btn" type="button" data-act="notes-sync"'+(S.grades.busy?" disabled":"")+'>'+(S.grades.busy?'<span class="spin"></span>Recherche…':icon("refresh")+'Chercher dans mes mails')+'</button>':'<button class="btn" type="button" data-act="nav" data-view="cours">'+icon("mail")+'Relier ma boîte mail</button>')+
      '<button class="btn primary" type="button" data-act="note-new">'+icon("plus")+'Ajouter une note</button></div></section>';
  }
  h+='<div class="nt-bar"><span class="seg" role="group" aria-label="Période">'+[["all","Tout"],["annee","Cette année scolaire"]].map(function(o){return '<button type="button" data-act="notes-period" data-p="'+o[0]+'" aria-pressed="'+(S.grades.period===o[0])+'">'+o[1]+'</button>';}).join("")+'</span>'+
    '<label class="nt-auto"><input type="checkbox" class="switch" data-set="notesAuto" data-type="bool"'+(S.settings.notesAuto!==false?" checked":"")+'><span>Récupérer les notes dans mes mails</span></label></div>';
  if(!list.length)return h+'<div class="empty">Aucune note sur cette période.</div>'+noteListHTML(all);
  h+=kpis(list,avg,obj);
  h+='<section class="card nt-chart-card" aria-labelledby="nc-h"><div class="sec-head"><div><h2 class="sec" id="nc-h">Progression</h2><p class="hint">Chaque point est une note ramenée sur 20 ; la courbe orange est ta moyenne au fil du temps.</p></div>'+
    '<div class="nt-legend" aria-hidden="true"><span><i class="lg-note"></i>Notes</span><span><i class="lg-avg"></i>Moyenne</span>'+(obj?'<span><i class="lg-obj"></i>Objectif</span>':'')+'</div></div>'+
    '<div id="notes-chart" class="nt-chart" role="img" aria-label="'+esc("Courbe de progression : "+list.length+" notes, moyenne "+fmt20(avg)+" sur 20")+'"></div><div class="nt-tip" id="notes-tip" hidden></div></section>';
  h+=insights(list);
  h+=noteListHTML(all);
  requestAnimationFrame(drawNotesChart);
  return h;
}
function kpis(list,avg,obj){
  var last=list[list.length-1],prevAvg=list.length>1?avgOf(list.slice(0,-1)):null,delta=prevAvg!=null?avg-prevAvg:null;
  var best=list.reduce(function(b,n){return !b||on20(n)>on20(b)?n:b;},null);
  var k=list.reduce(function(s,n){return s+coefOf(n);},0),need=obj?obj*(k+1)-avg*k:null;
  var objTxt=!obj?"Fixe un objectif pour savoir ce qu'il te faut.":avg>=obj?"Atteint : garde au moins "+fmt20(Math.max(0,need))+"/20 à la prochaine note.":need>20?"Hors d'atteinte en une note : il faudra plusieurs bonnes notes.":"Il te faut "+fmt20(need)+"/20 à la prochaine note (coef 1).";
  function tile(lbl,big,sub,extra){return '<section class="card nt-kpi"><p class="card-label">'+lbl+'</p><p class="big num">'+big+'</p>'+(sub?'<p class="card-sub">'+sub+'</p>':'')+(extra||"")+'</section>';}
  var dTxt=delta==null?"":(Math.abs(delta)<0.005?'<span class="nt-delta flat">'+icon("minus")+'stable</span>':'<span class="nt-delta '+(delta>0?"up":"down")+'">'+icon("arrowUp",delta>0?"":"flip")+(delta>0?"+":"−")+fmt20(Math.abs(delta))+' depuis la dernière note</span>');
  var lm=mention(on20(last));
  return '<div class="nt-kpis">'+
    tile("Moyenne générale",'<b>'+fmt20(avg)+'</b><span>/20</span>',dTxt+' <span class="chip nt-m '+mention(avg)[1]+'">'+mention(avg)[0]+'</span>')+
    tile("Dernière note",'<b>'+fmt20(on20(last))+'</b><span>/20</span>','<span class="nt-ell" title="'+esc(last.titre)+'">'+esc(last.titre)+'</span><br><span class="muted">'+esc(cap(fDM.format(parseKey(last.date))))+'</span> <span class="chip nt-m '+lm[1]+'">'+lm[0]+'</span>')+
    tile("Meilleure note",'<b>'+fmt20(on20(best))+'</b><span>/20</span>','<span class="nt-ell" title="'+esc(best.titre)+'">'+esc(best.titre)+'</span>')+
    tile("Objectif",'<b>'+(obj?fmt20(obj):"–")+'</b><span>/20</span>',esc(objTxt),'<div class="meter sm nt-meter" role="progressbar" aria-valuemin="0" aria-valuemax="20" aria-valuenow="'+r2(avg)+'" aria-label="Moyenne par rapport à l\'objectif"><i style="width:'+Math.min(100,obj?avg/obj*100:0)+'%"></i></div><label class="nt-obj">Objectif <input type="number" min="0" max="20" step="0.5" data-set="notesObjectif" data-type="num" value="'+esc(obj||"")+'" aria-label="Objectif de moyenne sur 20"> /20</label>')+
  '</div>';
}
function insights(list){
  /* répartition par mention + critères forts et faibles (détail des mails) */
  var cats=[["tb","Très bien","≥ 16"],["b","Bien","14–16"],["ab","Assez bien","12–14"],["p","Passable","10–12"],["i","Insuffisant","< 10"]],cnt={};
  list.forEach(function(n){var k=mention(on20(n))[1];cnt[k]=(cnt[k]||0)+1;});
  var bar='<div class="nt-dist" role="img" aria-label="'+esc(cats.filter(function(c){return cnt[c[0]];}).map(function(c){return cnt[c[0]]+" "+c[1];}).join(", "))+'">'+cats.filter(function(c){return cnt[c[0]];}).map(function(c){return '<i class="nt-m '+c[0]+'" style="flex:'+cnt[c[0]]+'" title="'+esc(c[1]+" : "+cnt[c[0]])+'"></i>';}).join("")+'</div>'+
    '<ul class="nt-dist-l">'+cats.map(function(c){return '<li><i class="nt-m '+c[0]+'"></i>'+c[1]+' <span class="muted">'+c[2]+'</span><b class="num">'+(cnt[c[0]]||0)+'</b></li>';}).join("")+'</ul>';
  var crit=[];list.forEach(function(n){(n.details||[]).forEach(function(d){crit.push({label:d.label,v:d.note/d.sur*20,titre:n.titre});});});
  crit.sort(function(a,b){return b.v-a.v;});
  var top=crit.slice(0,3),low=crit.length>3?crit.slice(-3).reverse():[];
  function cl(c){return '<li><span class="grow"><b>'+esc(c.label)+'</b><small>'+esc(c.titre)+'</small></span><span class="nt-mini"><i style="width:'+Math.max(2,c.v/20*100)+'%"></i></span><b class="num">'+fmt20(c.v)+'</b></li>';}
  var trend="";if(list.length>=4){var h2=Math.floor(list.length/2),a1=avgOf(list.slice(0,h2)),a2=avgOf(list.slice(h2)),d=a2-a1;
    trend='<p class="nt-trend '+(d>0.25?"up":d<-0.25?"down":"flat")+'">'+icon(d>0.25?"trend":d<-0.25?"alert":"minus")+'<span>'+(d>0.25?"Tu progresses : ":d<-0.25?"Petit recul : ":"Niveau stable : ")+'moyenne de <b>'+fmt20(a2)+'</b> sur tes '+(list.length-h2)+' dernières notes contre <b>'+fmt20(a1)+'</b> avant.</span></p>';}
  return '<div class="nt-cols"><section class="card"><div class="sec-head"><h2 class="sec">Répartition</h2></div>'+bar+trend+'</section>'+
    '<section class="card"><div class="sec-head"><h2 class="sec">Critères</h2><span class="hint">Détail lu dans les mails</span></div>'+
    (crit.length?'<p class="nt-sub">'+icon("award")+'Points forts</p><ul class="nt-crit">'+top.map(cl).join("")+'</ul>'+(low.length?'<p class="nt-sub">'+icon("target")+'À travailler</p><ul class="nt-crit">'+low.map(cl).join("")+'</ul>':''):'<p class="hint">Les mails avec le détail par critère (QCM, soutenance…) apparaîtront ici.</p>')+'</section></div>';
}
function noteListHTML(all){
  var hidden=noteList(true).filter(function(n){return n.hidden;}).length,open=S.ui.noteOpen;
  var rows=all.slice().reverse().map(function(n){var v=on20(n),mt=mention(v),d=parseKey(n.date),isOpen=open===n.id;
    return '<div class="nt-row'+(isOpen?" open":"")+'"><button type="button" class="nt-head" data-act="note-toggle" data-id="'+esc(n.id)+'" aria-expanded="'+isOpen+'">'+
      '<span class="lesson-date"><span class="ld-d num">'+d.getDate()+'</span><span class="ld-m">'+esc(fMonthS.format(d).replace(".",""))+'</span></span>'+
      '<span class="grow"><b>'+esc(n.titre)+'</b><small>'+esc([typeLabel(n.type),n.prof,coefOf(n)!==1?"coef "+fmtN(coefOf(n)):"",d.getFullYear()!==new Date().getFullYear()?String(d.getFullYear()):""].filter(Boolean).join(" · "))+
      ' <span class="chip '+(n.source==="mail"?"plain":"cours")+'">'+icon(n.source==="mail"?"mail":"edit")+(n.source==="mail"?(n.edited?"Mail, modifiée":"Mail"):"Manuelle")+'</span></small></span>'+
      '<span class="nt-score"><b class="num">'+fmt20(n.note)+'</b><span>/'+fmtN(n.sur)+'</span></span><span class="chip nt-m '+mt[1]+'">'+mt[0]+'</span>'+icon(isOpen?"arrowUp":"right","nt-chev")+'</button>'+
      (isOpen?noteDetail(n):'')+'</div>';}).join("");
  return '<section aria-labelledby="nl-h"><div class="sec-head"><h2 class="sec" id="nl-h">Toutes mes notes</h2><span class="hint num">'+all.length+'</span></div><div class="card list-card nt-list">'+rows+'</div>'+
    (hidden?'<p class="hint nt-hidden">'+hidden+' note'+(hidden>1?"s":"")+' masquée'+(hidden>1?"s":"")+'. <button class="linklike" type="button" data-act="notes-unhide">Réafficher</button></p>':'')+'</section>';
}
function typeLabel(t){for(var i=0;i<NOTE_TYPES.length;i++)if(NOTE_TYPES[i][0]===t)return NOTE_TYPES[i][1];return "";}
function noteDetail(n){
  var det=n.details||[];
  return '<div class="nt-detail">'+(det.length?'<ul class="nt-crit">'+det.map(function(d){var v=d.note/d.sur*20;return '<li><span class="grow"><b>'+esc(d.label)+'</b>'+(d.poids?'<small>'+fmtN(d.poids)+' % de la note</small>':'')+'</span><span class="nt-mini"><i style="width:'+Math.max(2,v/20*100)+'%"></i></span><b class="num">'+fmt20(d.note)+'/'+fmtN(d.sur)+'</b></li>';}).join("")+'</ul>':'')+
    (n.malus?'<p class="hint">Malus : '+fmtN(n.malus)+' %</p>':'')+(n.comment?'<p class="nt-comment">'+esc(n.comment)+'</p>':'')+
    '<div class="row">'+'<button class="btn sm" type="button" data-act="note-edit" data-id="'+esc(n.id)+'">'+icon("edit")+'Modifier</button>'+
    (n.mailId?'<button class="btn sm ghost" type="button" data-act="note-mail" data-id="'+esc(n.mailId)+'">'+icon("mail")+'Voir le mail</button>':'')+
    '<button class="btn sm ghost" type="button" data-act="titan-ask" data-q="'+esc("Analyse ma note « "+n.titre+" » ("+fmt20(n.note)+"/"+fmtN(n.sur)+(det.length?", détail : "+det.map(function(d){return d.label+" "+fmt20(d.note)+"/"+fmtN(d.sur);}).join(" ; "):"")+") et donne-moi 3 conseils concrets pour progresser.")+'">'+icon("sparkle")+'Conseils de Titan</button></div></div>';
}

/* ---------- Courbe (SVG dessiné à la largeur réelle) ---------- */
function drawNotesChart(){
  var box=document.getElementById("notes-chart");if(!box)return;var list=periodNotes();if(!list.length){box.innerHTML="";return;}
  var W=Math.max(320,box.clientWidth),H=Math.max(220,Math.min(320,Math.round(W*0.34))),pl=34,pr=56,pt=14,pb=28,obj=Number(S.settings.notesObjectif)||0;
  var pts=[],s=0,c=0;list.forEach(function(n,i){var v=on20(n),k=coefOf(n);s+=v*k;c+=k;pts.push({n:n,v:v,a:s/c,t:parseKey(n.date).getTime(),i:i});});
  var vals=pts.map(function(p){return p.v;}).concat(obj?[obj]:[]),lo=Math.min.apply(null,vals);
  var yMin=Math.max(0,Math.min(10,Math.floor((lo-1)/2)*2)),yMax=20;
  var t0=pts[0].t,t1=pts[pts.length-1].t,multiYear=parseKey(list[0].date).getFullYear()!==parseKey(list[list.length-1].date).getFullYear();
  /* points le même jour : légèrement écartés pour rester lisibles */
  /* une note = un pas, dans l'ordre chronologique (plusieurs notes le même jour restent lisibles) */
  function X(p){return pl+(pts.length<2?(W-pl-pr)/2:p.i/(pts.length-1)*(W-pl-pr));}
  function Y(v){return pt+(yMax-v)/(yMax-yMin)*(H-pt-pb);}
  pts.forEach(function(p){p.x=X(p);p.y=Y(p.v);p.ya=Y(p.a);});
  var step=yMax-yMin>12?4:2,g="";
  for(var v=yMin;v<=yMax;v+=step)g+='<line class="gl" x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text class="ax" x="'+(pl-8)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+v+'</text>';
  if(yMin<10)g+='<line class="ref" x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(10)+'" y2="'+Y(10)+'"/>';
  if(obj)g+='<line class="obj" x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(obj)+'" y2="'+Y(obj)+'"/><text class="ax obj-t" x="'+(pl+6)+'" y="'+(Y(obj)-6)+'">Objectif '+fmt20(obj)+'</text>';
  /* axe du temps : quelques dates */
  var nT=Math.min(pts.length,Math.max(2,Math.floor((W-pl-pr)/90))),used={},lastLbl="",lastX=-999;
  for(var j=0;j<nT;j++){var p=pts[Math.round(j*(pts.length-1)/Math.max(1,nT-1))];if(!p||used[p.i])continue;used[p.i]=1;var lbl=parseKey(p.n.date).getDate()+" "+fMonthS.format(parseKey(p.n.date))+(multiYear?" "+String(parseKey(p.n.date).getFullYear()).slice(2):"");if(lbl===lastLbl||p.x-lastX<70)continue;lastLbl=lbl;lastX=p.x;
    g+='<text class="ax" x="'+p.x+'" y="'+(H-8)+'" text-anchor="'+(p.x<pl+20?"start":p.x>W-pr-20?"end":"middle")+'">'+esc(lbl)+'</text>';}
  var line=pts.map(function(p,i){return (i?"L":"M")+p.x.toFixed(1)+" "+p.y.toFixed(1);}).join(" ");
  var area=pts.length>1?line+" L"+pts[pts.length-1].x.toFixed(1)+" "+(H-pb)+" L"+pts[0].x.toFixed(1)+" "+(H-pb)+" Z":"";
  var avgL=pts.map(function(p,i){return (i?"L":"M")+p.x.toFixed(1)+" "+p.ya.toFixed(1);}).join(" ");
  var last=pts[pts.length-1];
  var lbA=last.ya,lbN=last.y;if(Math.abs(lbA-lbN)<14){if(lbA<lbN)lbA-=7,lbN+=7;else lbA+=7,lbN-=7;}
  box.innerHTML='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><defs><linearGradient id="nt-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ar0"/><stop offset="1" class="ar1"/></linearGradient></defs>'+g+
    (area?'<path d="'+area+'" fill="url(#nt-area)"/>':'')+
    '<path class="ln-note" d="'+line+'"/><path class="ln-avg" d="'+avgL+'"/>'+
    pts.map(function(p){return '<circle class="dt-note" cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="4.5"/>';}).join("")+
    '<circle class="dt-avg" cx="'+last.x.toFixed(1)+'" cy="'+last.ya.toFixed(1)+'" r="4"/>'+
    '<text class="lb" x="'+(last.x+9)+'" y="'+(lbN+4)+'">'+fmt20(last.v)+'</text><text class="lb avg" x="'+(last.x+9)+'" y="'+(lbA+4)+'">moy. '+fmt20(last.a)+'</text>'+
    '<line class="xh" id="nt-xh" x1="0" x2="0" y1="'+pt+'" y2="'+(H-pb)+'" visibility="hidden"/><circle class="dt-hl" id="nt-hl" r="7" visibility="hidden"/>'+
    '<rect class="hit" x="'+pl+'" y="0" width="'+(W-pl-pr+20)+'" height="'+H+'"/></svg>';
  var svg=box.querySelector("svg"),tip=document.getElementById("notes-tip"),xh=document.getElementById("nt-xh"),hl=document.getElementById("nt-hl");
  function hide(){xh.setAttribute("visibility","hidden");hl.setAttribute("visibility","hidden");tip.hidden=true;}
  svg.addEventListener("pointermove",function(e){var r=svg.getBoundingClientRect(),x=e.clientX-r.left,best=null;
    pts.forEach(function(p){if(!best||Math.abs(p.x-x)<Math.abs(best.x-x))best=p;});if(!best)return hide();
    xh.setAttribute("x1",best.x);xh.setAttribute("x2",best.x);xh.setAttribute("visibility","visible");hl.setAttribute("cx",best.x);hl.setAttribute("cy",best.y);hl.setAttribute("visibility","visible");
    var n=best.n;tip.innerHTML='<b>'+esc(n.titre)+'</b><small>'+esc(cap(fDMY.format(parseKey(n.date))))+'</small><span class="tr"><i class="lg-note"></i>Note<b class="num">'+fmt20(n.note)+'/'+fmtN(n.sur)+(n.sur!==20?' ('+fmt20(best.v)+'/20)':'')+'</b></span><span class="tr"><i class="lg-avg"></i>Moyenne<b class="num">'+fmt20(best.a)+'/20</b></span>';
    tip.hidden=false;var bx=box.offsetLeft,by=box.offsetTop,tw=tip.offsetWidth,left=bx+best.x+14;if(left+tw>bx+W)left=bx+best.x-tw-14;tip.style.left=left+"px";tip.style.top=(by+Math.max(4,best.y-30))+"px";});
  svg.addEventListener("pointerleave",hide);
}

/* ---------- Ajout / modification ---------- */
function detailsToText(det){return (det||[]).map(function(d){return d.label+(d.poids?" ("+fmtN(d.poids)+"%)":"")+" : "+fmtN(d.note)+"/"+fmtN(d.sur);}).join("\n");}
function openNoteEdit(id){
  var n=id?S.notes.get(id):null;closePalette();M={type:"note",id:id||null};
  openSheet('<header><h2>'+(n?"Modifier la note":"Ajouter une note")+'</h2><button class="btn ghost icon" type="button" data-act="close-modal" aria-label="Fermer">'+icon("x")+'</button></header><form id="note-form" class="body" autocomplete="off" novalidate>'+
    (n&&n.source==="mail"?'<p class="hint">'+icon("mail")+' Note lue dans un mail. Une fois modifiée, elle ne sera plus mise à jour par la synchro.</p>':'')+
    '<div class="field"><label for="nt-titre">Intitulé</label><input type="text" id="nt-titre" value="'+esc(n?n.titre:"")+'" placeholder="Ex. Projet Cybersécurité et IA"></div>'+
    '<div class="grid2"><div class="field"><label for="nt-type">Type</label><select id="nt-type">'+NOTE_TYPES.map(function(t){return '<option value="'+t[0]+'"'+((n?n.type:"examen")===t[0]?" selected":"")+'>'+t[1]+'</option>';}).join("")+'</select></div>'+
    '<div class="field"><label for="nt-date">Date</label><input type="date" id="nt-date" value="'+esc(n?n.date:todayKey())+'"></div></div>'+
    '<div class="grid3 nt-grid"><div class="field"><label for="nt-note">Note</label><input type="number" id="nt-note" class="amount-in" step="0.01" min="0" value="'+esc(n?n.note:"")+'" placeholder="15,5"></div>'+
    '<div class="field"><label for="nt-sur">Sur</label><input type="number" id="nt-sur" step="1" min="1" value="'+esc(n?n.sur:20)+'"></div>'+
    '<div class="field"><label for="nt-coef">Coefficient</label><input type="number" id="nt-coef" step="0.5" min="0.5" value="'+esc(n?coefOf(n):1)+'"></div></div>'+
    '<div class="field"><label for="nt-det">Détail par critère <span class="muted">(facultatif)</span></label><textarea id="nt-det" rows="4" placeholder="Une ligne par critère, par exemple :&#10;QCM (10%) : 19/20&#10;Soutenance (20%) : 15/20">'+esc(n?detailsToText(n.details):"")+'</textarea><p class="hint">Si tu laisses la note vide, elle est calculée à partir du détail (pondéré par les %).</p></div>'+
    '<div class="field"><label for="nt-com">Commentaire <span class="muted">(facultatif)</span></label><input type="text" id="nt-com" value="'+esc(n&&n.comment||"")+'"></div>'+
    '<p class="field-error" id="nt-err" role="alert" hidden></p><button type="submit" hidden></button></form>'+
    '<footer>'+(n?'<button class="btn danger" type="button" data-act="note-del" data-id="'+esc(n.id)+'">'+icon("trash")+(n.source==="mail"?"Masquer":"Supprimer")+'</button>':'')+
    (n&&n.source==="mail"&&n.edited?'<button class="btn ghost" type="button" data-act="note-reset" data-id="'+esc(n.id)+'">Revenir au mail</button>':'')+
    '<span class="spacer"></span><button class="btn ghost" type="button" data-act="close-modal">Annuler</button><button class="btn primary" type="button" data-act="note-save">'+icon("check")+'Enregistrer</button></footer>',"sm");
  document.getElementById("note-form").addEventListener("submit",function(e){e.preventDefault();saveNote();});
  document.getElementById(n?"nt-note":"nt-titre").focus();
}
function saveNote(){
  if(!M||M.type!=="note")return;var g=function(i){return document.getElementById(i).value;},err=document.getElementById("nt-err");
  var titre=g("nt-titre").trim(),date=g("nt-date"),sur=gNum(g("nt-sur"))||20,coef=gNum(g("nt-coef"))||1,note=gNum(g("nt-note"));
  var det=parseGradeText(g("nt-det")),details=det.details.concat(det.final?[det.final]:[]).filter(function(d){return !FINAL_RE.test(d.label);});
  if(note==null&&det.final)note=r2(det.final.note/det.final.sur*sur);
  if(note==null&&details.length){var w=weightedOf(details);if(w!=null)note=r2(w*sur/20);}
  var bad=!titre?"Donne un intitulé à la note.":!/^\d{4}-\d{2}-\d{2}$/.test(date)?"Choisis une date.":note==null?"Indique la note (ou son détail par critère).":note<0||note>sur?"La note doit être comprise entre 0 et "+fmtN(sur)+".":"";
  if(bad){err.hidden=false;err.textContent=bad;return;}
  var old=M.id?S.notes.get(M.id):null;
  var n=Object.assign({},old||{id:uid(),source:"manuel",created:Date.now(),seen:true,hidden:false},{titre:titre,type:g("nt-type"),date:date,note:note,sur:sur,coef:coef,details:details,comment:g("nt-com").trim(),updated:Date.now()});
  if(old&&old.source==="mail"&&!sameGrade(old,n))n.edited=true;
  closeModal(true);put("notes",n);toast(old?"Note modifiée":"Note ajoutée : "+fmt20(note)+"/"+fmtN(sur));
}

ACTS["note-new"]=function(){openNoteEdit(null);};
ACTS["note-edit"]=function(t){openNoteEdit(t.getAttribute("data-id"));};
ACTS["note-save"]=function(){saveNote();};
ACTS["note-toggle"]=function(t){var id=t.getAttribute("data-id");S.ui.noteOpen=S.ui.noteOpen===id?null:id;render();};
ACTS["note-mail"]=function(t){var id=t.getAttribute("data-id");if(typeof mailById==="function"&&!mailById(id)){toast("Ce mail n'est plus dans le carnet : cherche-le dans Gmail.");return;}go("cours",{mailSel:id});if(typeof markMailRead==="function")markMailRead(id);};
ACTS["note-del"]=function(t){var n=S.notes.get(t.getAttribute("data-id"));if(!n)return;closeModal(true);
  if(n.source==="mail"){put("notes",Object.assign({},n,{hidden:true}));}else del("notes",n.id);
  toast(n.source==="mail"?"Note masquée":"Note supprimée",{label:"Annuler",fn:function(){put("notes",Object.assign({},n,{hidden:false}));}});};
ACTS["note-reset"]=function(t){var n=S.notes.get(t.getAttribute("data-id"));if(!n)return;closeModal(true);var m=typeof mailById==="function"?mailById(n.mailId):null,p=m&&parseGradeMail(m);
  put("notes",Object.assign({},n,p||{},{edited:false}));toast(p?"Note remise comme dans le mail":"Mail introuvable : la note sera remise à la prochaine synchro");if(!p)syncGrades(false);};
ACTS["notes-sync"]=function(){if(S.mail&&S.mail.account&&typeof syncMail==="function")syncMail(false);syncGrades(true);};
ACTS["notes-period"]=function(t){S.grades.period=t.getAttribute("data-p");render();};
ACTS["notes-unhide"]=function(){var l=[];S.notes.forEach(function(n){if(n.hidden)l.push(Object.assign({},n,{hidden:false}));});putMany("notes",l);toast(l.length+" note"+(l.length>1?"s":"")+" réaffichée"+(l.length>1?"s":""));};
