"use strict";
/* Mon Carnet : chaque nouveau mail de l'école est lu par Titan. Les rendez-vous, examens, réunions, dates de rendu…
   qu'il contient sont ajoutés tout seuls à l'agenda, avec une notification urgente ou normale. */

var MA={busy:false,queue:[],done:null};
function maDone(){if(MA.done)return MA.done;MA.done=new Set();try{JSON.parse(localStorage.getItem("carnet-mail-agenda")||"[]").forEach(function(id){MA.done.add(id);});}catch(e){}return MA.done;}
function maSave(){try{localStorage.setItem("carnet-mail-agenda",JSON.stringify(Array.from(maDone()).slice(-800)));}catch(e){}}
/* tri rapide avant l'IA : un mail sans aucune date, heure ou mot de rendez-vous n'est pas envoyé */
var MA_HINT=/\b\d{1,2}\s*(h|:)\s*\d{0,2}\b|\b\d{1,2}\/\d{1,2}\b|\b(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|demain|apr[eè]s-demain|janvier|f[eé]vrier|mars|avril|mai|juin|juillet|ao[uû]t|septembre|octobre|novembre|d[eé]cembre|semaine prochaine)\b|rendez-vous|\brdv\b|convocation|r[eé]union|examen|partiel|soutenance|entretien|oral|date limite|deadline|[àa] rendre|report[eé]|annul[eé]|d[eé]plac[eé]|rattrapage/i;
function maEligible(m){
  if(!m||!m.id||maDone().has(m.id))return false;
  var age=Date.now()-new Date(m.date).getTime();if(!(age<5*864e5))return false;
  return MA_HINT.test((m.subject||"")+" "+(m.snippet||"")+" "+(m.text||""));
}
/* appelé après chaque synchro des mails */
function mailAgendaScan(){
  if(S.settings.mailAgenda===false||!fileApi||!fileApi.aiChat||!S.mail||!S.mail.list)return;
  var first=localStorage.getItem("carnet-mail-agenda")==null;
  S.mail.list.forEach(function(m){
    /* première fois : on ne remonte pas tout l'historique, seulement les 2 derniers jours */
    if(first&&Date.now()-new Date(m.date).getTime()>2*864e5){maDone().add(m.id);return;}
    if(maEligible(m)&&MA.queue.indexOf(m)<0)MA.queue.push(m);
    else if(!maDone().has(m.id)&&Date.now()-new Date(m.date).getTime()>=5*864e5)maDone().add(m.id);
  });
  maSave();
  MA.queue=MA.queue.slice(0,6);
  maNext();
}
function maBody(m){
  if(m.text!=null)return Promise.resolve(m.text);
  if(!fileApi.mailBody)return Promise.resolve(m.snippet||"");
  return fileApi.mailBody(m.id).then(function(r){if(r&&r.ok){m.text=r.text||"";return m.text;}return m.snippet||"";},function(){return m.snippet||"";});
}
var MA_SYS="Tu lis un mail reçu par un étudiant (école, auto-école, stage, administration). Tu repères les rendez-vous et événements datés qui le concernent directement : cours déplacé ou ajouté, examen, partiel, soutenance, oral, réunion, rendez-vous, entretien, date limite de rendu.\n"+
  "Règles : ignore les publicités, newsletters, événements déjà passés et dates qui ne le concernent pas. Calcule les dates relatives (« demain », « lundi prochain ») à partir de la date du mail. Ne devine jamais une heure absente : laisse \"\".\n"+
  "« urgent » vaut true si le mail annonce une annulation, un changement ou un événement dans les 48 h, ou demande une action rapide.\n"+
  "Réponds UNIQUEMENT avec un objet JSON, sans texte autour :\n"+
  "{\"evenements\":[{\"titre\":\"court et clair\",\"date\":\"AAAA-MM-JJ\",\"heure\":\"HH:MM ou vide\",\"fin\":\"HH:MM ou vide\",\"lieu\":\"\",\"note\":\"une phrase utile\",\"type\":\"ecole|travail|perso|sante|sport|sortie|autre\",\"annule\":false}],\"urgent\":false,\"raison\":\"une phrase\"}";
function maParse(txt){
  var s=String(txt||"").replace(/```(json)?/gi,"").trim(),a=s.indexOf("{"),b=s.lastIndexOf("}");if(a<0||b<a)return null;
  try{return JSON.parse(s.slice(a,b+1));}catch(e){return null;}
}
function maNorm(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();}
function maSame(a,b){var x=maNorm(a),y=maNorm(b);return x===y||(x.length>5&&y.indexOf(x)>=0)||(y.length>5&&x.indexOf(y)>=0);}
function maNext(){
  if(MA.busy||!MA.queue.length)return;
  var m=MA.queue.shift();MA.busy=true;
  maBody(m).then(function(text){
    var d=new Date(m.date),when=isNaN(d)?todayKey():keyOf(d);
    var user="Date du mail : "+when+" ("+cap(new Intl.DateTimeFormat("fr-FR",{weekday:"long"}).format(isNaN(d)?new Date():d))+"). Aujourd'hui : "+todayKey()+".\nDe : "+senderName(m.from)+"\nObjet : "+(m.subject||"")+"\n\n"+String(text||m.snippet||"").replace(/\s+\n/g,"\n").slice(0,4000);
    return fileApi.aiChat({messages:[{role:"system",content:MA_SYS},{role:"user",content:user}]});
  }).then(function(r){
    MA.busy=false;
    if(!r||!r.ok){if(r&&(r.error==="nokey"||r.error==="key")){MA.queue=[];return;}MA.queue.unshift(m);setTimeout(maNext,60000);return;}
    maDone().add(m.id);maSave();
    maApply(m,maParse(r.message&&r.message.content));
    maNext();
  },function(){MA.busy=false;});
}
function maApply(m,res){
  if(!res)return;
  var tk=todayKey(),added=[],cancelled=[];
  (Array.isArray(res.evenements)?res.evenements:[]).slice(0,5).forEach(function(e){
    if(!e||!validDate(e.date)||e.date<tk||!String(e.titre||"").trim())return;
    var h=normTime(e.heure),f=normTime(e.fin),dur=h&&f?Math.max(15,toMin(f)-toMin(h)):60;
    var same=Array.from(S.events.values()).filter(function(x){return x.date===e.date&&(maSame(x.titre,e.titre)||(x.mailId===m.id));});
    if(e.annule){same.forEach(function(x){cancelled.push(x);});return;}
    if(same.length)return;
    var cat=["ecole","travail","perso","sante","sport","sortie","autre"].indexOf(e.type)>=0?e.type:"ecole";
    var ev=buildEvents({titre:e.titre,date:e.date,heure:h||"",duree:dur,allDay:!h,lieu:e.lieu||"",note:(e.note?e.note+"\n":"")+"Ajouté par Titan d'après le mail « "+(m.subject||"")+" » ("+senderName(m.from)+").",cat:cat,source:"mail"})[0];
    ev.mailId=m.id;added.push(ev);
  });
  if(added.length)putMany("events",added);
  var soon=function(date){var dd=(parseKey(date)-parseKey(tk))/864e5;return dd<=1;};
  added.forEach(function(ev){
    pushNotif({cat:"agenda",type:"ajoute",urgent:!!res.urgent||soon(ev.date),title:"Ajouté à l'agenda : "+ev.titre,body:evWhen(ev)+(ev.lieu?" · "+ev.lieu:"")+" · d'après le mail de "+senderName(m.from),date:ev.date});
  });
  cancelled.forEach(function(ev){
    pushNotif({cat:"agenda",type:"supprime",urgent:true,title:"Annulé d'après un mail : "+ev.titre,body:evWhen(ev)+" · vérifie et supprime-le de ton agenda si c'est bien le cas.",date:ev.date});
  });
  if(!added.length&&!cancelled.length&&res.urgent){
    pushNotif({cat:"mail",type:"mail",urgent:true,title:"Mail important : "+(m.subject||senderName(m.from)),body:String(res.raison||m.snippet||"").slice(0,160),ref:m.id,view:"cours"});
  }
  if(added.length&&S.ready)toast(added.length===1?"Titan a ajouté « "+added[0].titre+" » à ton agenda":"Titan a ajouté "+added.length+" événements à ton agenda",{label:"Annuler",fn:function(){added.forEach(function(x){S.events.delete(x.id);});render();persist();}});
}
