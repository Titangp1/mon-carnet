"use strict";
/* Mon Carnet : visite guidée (mini tuto). Se lance après l'accueil du premier lancement,
   et à tout moment depuis Réglages ou la recherche (Ctrl K). Une bulle pointe chaque rubrique. */

var TOUR_VIDEO="https://github.com/Titangp1/mon-carnet/releases/download/v4.7.0/Mon-Carnet-Presentation.mp4";
var TOUR=null;

function tourSteps(){
  var st=S.settings,nav=function(v){return '#nav button[data-view="'+v+'"]';};
  var l=[
    {center:true,t:"Bienvenue"+(st.prenom?" "+st.prenom:"")+" !",d:"Voici ton carnet en une minute : où trouver chaque chose et comment t'en servir. Tu peux passer à tout moment et revoir cette visite dans Réglages."},
    {sel:nav("jour"),view:"jour",t:"Aujourd'hui",d:"Ta journée d'un coup d'œil : cours, leçons, rendez-vous, tâches à faire et derniers mails. Les « Premiers pas » t'aident à relier tes services."},
    {sel:nav("agenda"),view:"agenda",t:"Agenda",d:"Ta semaine ou ton mois. Clique sur un créneau vide pour ajouter un événement (révisions, sport, rendez-vous…)."}];
  if(st.modConduite!==false)l.push({sel:nav("conduite"),view:"conduite",t:"Conduite",d:"Relie ton compte Sarool : tes leçons apparaissent, et le carnet peut réserver tout seul les créneaux libres qui tombent sur tes temps libres."});
  if(st.modEcole!==false){
    l.push({sel:nav("cours"),view:"cours",t:"Cours",d:"Les mails de tes profs et de l'école, au même endroit (lecture seule). Relie ta boîte avec un mot de passe d'application Google."});
    l.push({sel:nav("notes"),view:"notes",t:"Notes",d:"Tes notes sont récupérées toutes seules dans les mails de l'école. Tu suis ta moyenne, ton objectif et ta courbe de progression, et tu peux en ajouter à la main."});}
  l.push({sel:"#titan-btn",t:"Titan, ton assistant",d:"Pose une question ou demande une action : « ajoute révisions jeudi 18 h », « résume mes mails »… Raccourci Ctrl J. Il faut une clé d'IA gratuite (Réglages)."});
  if(st.modPro!==false)l.push({sel:nav("clients"),view:"clients",t:"Activité",d:"Clients, rendez-vous, factures PDF et montant à déclarer à l'Urssaf : tout est dans Clients, Tâches et Finances."});
  else l.push({sel:nav("taches"),view:"taches",t:"Tâches",d:"Tes choses à faire, avec une date limite si besoin. Coche-les quand c'est fait."});
  l.push({sel:".cmdk",t:"Tout retrouver",d:"Ctrl K : cherche un cours, un mail, un événement, ou lance une action sans quitter la page."});
  l.push({sel:'.top [data-act="new-event"]',t:"Ajouter",d:"Ajoute un événement en un clic (raccourci Ctrl N)."});
  l.push({sel:"#notif-btn",t:"Notifications",d:"Cours déplacés ou annulés, nouvelles notes, mails importants : tout arrive ici et dans les notifications Windows."});
  l.push({sel:'#nav-foot button[data-view="reglages"]',view:"reglages",t:"Réglages",d:"Ton profil, tes services (emploi du temps, boîte mail, Sarool, clé d'IA), l'apparence et tes sauvegardes. Tes données restent sur ce PC."});
  l.push({center:true,end:true,t:"Tu es prêt !",d:"Commence par relier tes services avec les « Premiers pas » de la page Aujourd'hui. Pour tout voir en vidéo, regarde la présentation."});
  return l;
}
function tourVisible(el){if(!el)return false;var r=el.getBoundingClientRect();return r.width>0&&r.height>0&&el.offsetParent!==null;}
function startTour(){
  if(TOUR)return;closeModal(true);closePalette();if(S.titan&&S.titan.open&&typeof closeTitan==="function")closeTitan();
  TOUR={i:0,steps:tourSteps(),from:S.ui.view};
  var el=document.createElement("div");el.id="tour";el.className="tour";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","tour-t");
  el.innerHTML='<div class="tour-hole" aria-hidden="true"></div><div class="tour-pop glass" tabindex="-1"></div>';
  document.body.appendChild(el);
  el.addEventListener("click",function(e){var b=e.target.closest("[data-tour]");if(!b)return;var a=b.getAttribute("data-tour");if(a==="next")tourGo(TOUR.i+1);else if(a==="prev")tourGo(TOUR.i-1);else if(a==="end")endTour(false);else if(a==="skip")endTour(true);});
  document.addEventListener("keydown",tourKey,true);window.addEventListener("resize",tourPlace);
  tourGo(0);
}
function tourKey(e){if(!TOUR)return;if(e.key==="Escape"){e.preventDefault();e.stopPropagation();endTour(true);}else if(e.key==="ArrowRight"||e.key==="Enter"){e.preventDefault();e.stopPropagation();if(TOUR.i<TOUR.steps.length-1)tourGo(TOUR.i+1);else endTour(false);}else if(e.key==="ArrowLeft"){e.preventDefault();e.stopPropagation();tourGo(TOUR.i-1);}}
function tourGo(i){
  if(!TOUR)return;var n=TOUR.steps.length;if(i<0)i=0;
  /* une rubrique masquée (module désactivé, petit écran) est sautée */
  var dir=i>=TOUR.i?1:-1;while(i>0&&i<n&&TOUR.steps[i].sel&&!tourVisible(document.querySelector(TOUR.steps[i].sel)))i+=dir;
  if(i>=n){endTour(false);return;}if(i<0)i=0;
  TOUR.i=i;var s=TOUR.steps[i];
  if(s.view&&S.ui.view!==s.view){S.ui.view=s.view;render();}
  var pop=document.querySelector("#tour .tour-pop"),last=i===n-1,real=TOUR.steps.filter(function(x){return !x.center;}).length,num=TOUR.steps.slice(0,i+1).filter(function(x){return !x.center;}).length;
  pop.innerHTML=(s.center?'<span class="tour-logo"><svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true"><use href="#logo-app"/></svg></span>':'<p class="tour-step num">'+num+' / '+real+'</p>')+
    '<h2 id="tour-t">'+esc(s.t)+'</h2><p>'+esc(s.d)+'</p>'+
    '<div class="tour-dots" aria-hidden="true">'+TOUR.steps.map(function(x,k){return '<i'+(k===i?' class="on"':'')+'></i>';}).join("")+'</div>'+
    '<div class="tour-foot">'+(i===0?'<button class="btn ghost sm" type="button" data-tour="skip">Passer</button>':last?'':'<button class="btn ghost sm" type="button" data-tour="prev">'+icon("left")+'Retour</button>')+
    '<span class="spacer"></span>'+(last?'<a class="btn sm" href="'+esc(TOUR_VIDEO)+'" target="_blank" rel="noopener">'+icon("external")+'Voir la vidéo</a><button class="btn primary sm" type="button" data-tour="end">C\'est parti</button>':'<button class="btn primary sm" type="button" data-tour="next">'+(i===0?"Commencer la visite":"Suivant")+icon("right")+'</button>')+'</div>';
  tourPlace();
  var b=pop.querySelector('[data-tour="next"],[data-tour="end"]');if(b)b.focus({preventScroll:true});
}
function tourPlace(){
  if(!TOUR)return;var root=document.getElementById("tour");if(!root)return;var s=TOUR.steps[TOUR.i],hole=root.querySelector(".tour-hole"),pop=root.querySelector(".tour-pop");
  var t=s.sel&&document.querySelector(s.sel),W=window.innerWidth,H=window.innerHeight;
  root.classList.toggle("centered",!t);
  if(!t){hole.style.cssText="left:"+W/2+"px;top:"+H/2+"px;width:0;height:0";pop.style.left=Math.max(16,(W-pop.offsetWidth)/2)+"px";pop.style.top=Math.max(16,(H-pop.offsetHeight)/2)+"px";return;}
  var r=t.getBoundingClientRect(),pad=6;
  hole.style.cssText="left:"+(r.left-pad)+"px;top:"+(r.top-pad)+"px;width:"+(r.width+pad*2)+"px;height:"+(r.height+pad*2)+"px";
  var pw=pop.offsetWidth,ph=pop.offsetHeight,x,y;
  if(r.right+16+pw<W){x=r.right+18;y=r.top+r.height/2-ph/2;}          /* à droite (menu) */
  else{x=Math.min(W-pw-16,Math.max(16,r.left+r.width/2-pw/2));y=r.bottom+16;if(y+ph>H-16)y=r.top-ph-16;} /* en dessous (barre du haut) */
  pop.style.left=Math.round(x)+"px";pop.style.top=Math.round(Math.max(16,Math.min(H-ph-16,y)))+"px";
}
function endTour(skipped){
  if(!TOUR)return;var root=document.getElementById("tour"),from=TOUR.from;TOUR=null;
  document.removeEventListener("keydown",tourKey,true);window.removeEventListener("resize",tourPlace);
  if(root){root.classList.add("out");setTimeout(function(){root.remove();},250);}
  if(!S.settings.tourDone)putSettings({tourDone:true});
  go(skipped?from||"jour":"jour");
  if(!skipped)toast("Bonne découverte ! La visite reste disponible dans Réglages.");
}
ACTS["tour"]=function(){startTour();};
