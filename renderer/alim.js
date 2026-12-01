"use strict";
/* Mon Carnet : catégorie « Alimentation ». Prix réels relevés dans les magasins autour de chez toi (Open Prices),
   panier de la semaine, magasins les moins chers, et recettes de Titan adaptées à ce qu'il te reste pour les courses. */

S.al={busy:false,err:null,data:null,locBusy:false,recBusy:false,open:null,editLoc:false,tab:"apercu",menuBusy:false,mopen:null,imgBusy:false,imgTry:0};
var AL_WEEK={pates:.5,riz:.5,oeufs:6,lait:1,pain:.5,beurre:.125,fromage:.2,jambon:.16,poulet:.4,thon:.14,sauce:.4,tomates:.4,lentilles:.25,pdt:1,carottes:.5,legumes:.5,pommes:1,yaourts:.5,cereales:.375,pizza:1};
function alUnit(u){return u==="pièce"?"pièce":u==="L"?"L":"kg";}
function alLoc(){return S.settings.alimLoc||null;}
function alRecipes(){try{return JSON.parse(localStorage.getItem("carnet-alim-recettes")||"null");}catch(e){return null;}}
function alSaveRecipes(r){try{localStorage.setItem("carnet-alim-recettes",JSON.stringify(r));}catch(e){}}

/* ---------- Budget nourriture ----------
   Calcul propre à cette page (l'enveloppe « Courses » de la page Banque ne change pas) : manger passe en premier.
   1. Base courses : ce que tu dépenses d'habitude en courses par mois (moyenne des derniers mois), moins ce que tu as
      déjà dépensé ce mois-ci ; jamais moins que l'enveloppe « Courses » de la Banque ni que AL_MIN_DAY € par jour et par personne.
   2. Plus la moitié de ce qu'il reste dans « Autres dépenses ».
   3. Plafonné à 70 % de ce qu'il te reste vraiment à dépenser : le reste garde de quoi vivre. */
var AL_MIN_DAY=4,AL_AUTRE_PART=.5,AL_CAP=.7;
function alBudget(){
  var man=Number(S.settings.alimBudget)||0,pers=Math.max(1,Number(S.settings.alimPers)||1);
  if(typeof bkPlan==="function"&&S.banque&&S.banque.accounts&&S.banque.accounts.length){
    var m=monthOf(todayKey()),p=bkPlan(m),dm=bkDaysIn(m),dl=p.dl,spent=(bySector(opsIn(m)).courses)||0;
    var habit=p.h.n?(p.h.sec.courses||0):0,floor=AL_MIN_DAY*pers;
    var cs=p.secs.filter(function(s){return s.k==="courses";})[0],env=cs&&cs.left>0?cs.left:0;
    var base=Math.max(Math.max(habit,floor*dm)-spent,floor*dl,env);
    var au=p.secs.filter(function(s){return s.k==="autre";})[0],extra=au&&au.left>0?au.left*AL_AUTRE_PART:0;
    var total=base+extra,free=p.free==null?null:Math.max(0,p.free),capped=false;
    if(free!=null&&total>free*AL_CAP){total=free*AL_CAP;capped=true;}
    total=Math.max(0,total);
    return {src:"banque",left:total,days:dl,perDay:total/dl,spent:spent,habit:habit,habitN:p.h.n,base:Math.min(base,total),extra:Math.max(0,Math.min(extra,total-Math.min(base,total))),capped:capped,free:free};
  }
  if(man)return {src:"manuel",left:man,days:7,perDay:man/7};
  return null;
}
function alWeekCost(key){var d=S.al.data;if(!d)return null;var t=0,n=0;d.items.forEach(function(i){var q=AL_WEEK[i.id],v=i[key];if(q&&v){t+=q*v;n++;}});return n?t:null;}

/* ---------- Données ---------- */
function alLoad(force){
  if(!fileApi||!fileApi.alimPrices){toast("L'alimentation fonctionne uniquement dans l'application installée.");return;}
  var L=alLoc();if(!L)return;S.al.busy=true;S.al.err=null;render();
  fileApi.alimPrices({lat:L.lat,lon:L.lon,force:!!force}).then(function(r){S.al.busy=false;if(r&&r.ok){S.al.data=r;S.al.imgTry=0;alImages();}else S.al.err=r&&r.error||"network";render();},
    function(){S.al.busy=false;S.al.err="network";render();});
}
function alSetLoc(L){putSettings({alimLoc:{lat:L.lat,lon:L.lon,city:L.city||"",postcode:L.postcode||"",src:L.src}});S.al.editLoc=false;S.al.data=null;alLoad(true);}
function alLocateIp(){
  if(!fileApi||!fileApi.alimLocate)return;S.al.locBusy=true;render();
  fileApi.alimLocate().then(function(r){S.al.locBusy=false;if(r&&r.ok){alSetLoc(r);toast("Position trouvée : "+(r.city||"près de chez toi"));}else{render();toast("Position introuvable par l'adresse IP : tape ta ville.");}},function(){S.al.locBusy=false;render();});
}
function alGeocode(q){
  if(!fileApi||!fileApi.alimGeocode||!String(q||"").trim())return;S.al.locBusy=true;render();
  fileApi.alimGeocode(q).then(function(r){S.al.locBusy=false;if(r&&r.ok)alSetLoc(r);else{render();toast(r&&r.error==="introuvable"?"Ville introuvable : essaie avec le code postal.":"Recherche impossible pour le moment.");}},function(){S.al.locBusy=false;render();});
}
function initAlim(){
  if(fileApi&&fileApi.alimCached)fileApi.alimCached().then(function(r){var L=alLoc();if(r&&r.ok&&L&&Math.abs(r.lat-L.lat)<.02&&Math.abs(r.lon-L.lon)<.02){S.al.data=r;alImages();if(S.ui.view==="alim")render();}});
  alRegisterTitan();
}

/* ---------- Page ---------- */
function viewAlim(){
  var L=alLoc(),d=S.al.data,b=alBudget();
  var h='<header class="page-head"><div><p class="eyebrow">'+icon("pin")+(L?esc("Autour de "+(L.city||"chez toi")+(L.postcode?" ("+L.postcode+")":"")):"Prix autour de chez toi")+'</p><h1 tabindex="-1">Alimentation</h1><p class="lede">'+
    (d?esc("Prix relevés en magasin "+(d.cached?"(mis à jour "+relTime(d.at)+")":"à l'instant")+" · "+d.items.reduce(function(a,i){return a+(i.n||0);},0)+" prix"):"Les prix des courses autour de chez toi, et des recettes qui tiennent dans ton budget.")+'</p></div><div class="head-actions">'+
    (L?'<button class="btn ghost" type="button" data-act="al-editloc">'+icon("pin")+'Changer de ville</button><button class="btn" type="button" data-act="al-refresh"'+(S.al.busy?" disabled":"")+'>'+(S.al.busy?'<span class="spin"></span>Lecture des prix…':icon("refresh")+'Actualiser les prix')+'</button>':'')+'</div></header>';
  if(!L||S.al.editLoc)return h+alLocCard(!!L);
  if(S.al.err&&!d)h+='<div class="notice info"><div><b>Prix injoignables pour le moment.</b> Vérifie ta connexion puis « Actualiser les prix ».</div></div>';
  if(!d){if(!S.al.busy&&!S.al.err)setTimeout(function(){alLoad(false);},0);return h+'<section class="hero-empty"><span class="he-ico">'+icon("box")+'</span><h2>Lecture des prix autour de '+esc(L.city||"chez toi")+'…</h2><p>Le carnet regarde les derniers prix relevés dans les supermarchés proches (Carrefour, Leclerc, Lidl, Auchan, Monoprix…).</p></section>';}
  h+='<div class="al-page">';
  var tabs=[["apercu","Vue d'ensemble"],["aliments","Aliments"],["menu","Menu de la semaine"]];
  h+='<div class="seg al-tabs" role="group" aria-label="Sous-pages">'+tabs.map(function(t){return '<button type="button" data-act="al-tab" data-tab="'+t[0]+'" aria-pressed="'+(S.al.tab===t[0])+'">'+t[1]+'</button>';}).join("")+'</div>';
  if(S.al.tab==="aliments")return h+alFoodsPage(d)+'</div>';
  if(S.al.tab==="menu")return h+alMenuPage(d,b)+'</div>';
  h+=alKpis(d,b);
  if(b&&b.src==="banque")h+=alSplitCard(b);
  h+=alRecipeCard(b);
  h+='<div class="nt-cols al-cols">'+alStoresCard(d)+alWeekCard(d,b)+'</div>';
  h+=alPricesCard(d);
  h+='<p class="hint bk-safe">'+icon("info")+'Prix : <b>Open Prices</b> (Open Food Facts), des tickets et étiquettes photographiés en magasin par des bénévoles, sur les 12 derniers mois. Ta position est arrondie à environ 1 km'+(L.src==="ip"?" (trouvée grâce à ton adresse IP)":"")+'. Titan ne reçoit que les prix et ton budget courses.</p></div>';
  return h;
}
function alLocCard(has){
  return '<section class="hero-empty al-loc"><span class="he-ico">'+icon("pin")+'</span><h2>'+(has?"Changer de ville":"Où fais-tu tes courses ?")+'</h2><p>Le carnet cherche les prix relevés dans les magasins autour de toi. Ta position est arrondie à environ 1 km.</p>'+
    '<div class="row" style="justify-content:center"><button class="btn primary" type="button" data-act="al-ip"'+(S.al.locBusy?" disabled":"")+'>'+(S.al.locBusy?'<span class="spin"></span>Recherche…':icon("pin")+'Me localiser automatiquement')+'</button></div>'+
    '<form class="al-city" data-al-city><input type="text" data-al-cityin placeholder="Ou tape ta ville ou ton code postal (ex. Villeurbanne, 69100)" aria-label="Ville ou code postal"><button class="btn" type="submit">Chercher</button></form>'+
    '<p class="hint">« Me localiser » utilise ton adresse IP (service ipapi.co) : c\'est approximatif, à quelques kilomètres près.</p>'+(has?'<button class="linklike" type="button" data-act="al-editloc">Annuler</button>':'')+'</section>';
}
function alKpis(d,b){
  function tile(lbl,big,sub,cls){return '<section class="card nt-kpi'+(cls?" "+cls:"")+'"><p class="card-label">'+lbl+'</p><p class="big num">'+big+'</p>'+(sub?'<p class="card-sub">'+sub+'</p>':'')+'</section>';}
  var wk=alWeekCost("median"),wl=alWeekCost("low"),best=d.stores&&d.stores[0];
  return '<div class="nt-kpis al-kpis">'+
    tile("Budget nourriture",b?euro2(b.left):"–",b?(b.src==="banque"?"Jusqu'à la fin du mois ("+b.days+" jour"+(b.days>1?"s":"")+")":"Budget que tu as fixé"):'<label class="al-bud">Budget de la semaine <input type="number" min="0" step="5" data-set="alimBudget" data-type="num" value="'+esc(S.settings.alimBudget||"")+'" placeholder="ex. 40"> €</label><br><small>ou relie ta banque</small>')+
    tile("Par jour",b?euro2(b.perDay)+'<span> / jour</span>':"–",b&&wl?(b.perDay*7>=wl?"Assez pour le panier de base":"Serré : vise les petits prix"):"","bk-free")+
    tile("Panier de la semaine",wk?euro2(wk):"–",wl?"≈ "+euro2(wl)+" en visant les petits prix":"")+
    tile("Magasin le moins cher",best?esc(best.name):"–",best?(best.index<1?"−"+Math.round((1-best.index)*100)+" % vs la moyenne":"dans la moyenne")+(best.km!=null?" · "+String(best.km).replace(".",",")+" km":""):"Pas assez de relevés autour")+
  '</div>';
}
function alSplitCard(b){
  var tot=b.base+b.extra||1,pb=Math.round(b.base/tot*100);
  return '<section class="card al-split"><div class="sec-head"><div><h2 class="sec">D\'où vient ton budget nourriture</h2><p class="hint">Manger passe en premier : ce budget est calculé ici, à part de l\'enveloppe « Courses » de la page Banque.</p></div></div>'+
    '<div class="al-split-bar" aria-hidden="true"><i style="width:'+pb+'%"></i><i class="x" style="width:'+(100-pb)+'%"></i></div><ul class="al-split-l">'+
    '<li><span class="dot"></span><span class="grow"><b>Base courses</b><small>'+(b.habitN?"D'habitude "+euro2(b.habit)+" de courses par mois (moyenne de "+b.habitN+" mois)":"Pas encore assez d'historique : au moins "+euro2(AL_MIN_DAY)+" par jour")+(b.spent?", "+euro2(b.spent)+" déjà dépensés ce mois-ci":"")+". Jamais moins que l'enveloppe Courses de ta banque."+'</small></span><b class="num">'+euro2(b.base)+'</b></li>'+
    '<li><span class="dot x"></span><span class="grow"><b>Pris sur « Autres dépenses »</b><small>La moitié de ce qu\'il reste dans ce secteur de la page Banque</small></span><b class="num">'+euro2(b.extra)+'</b></li></ul>'+
    (b.capped?'<p class="hint">'+icon("info")+'Limité à 70 % de ce qu\'il te reste à dépenser ('+euro2(b.free)+'), pour garder de quoi payer le reste.</p>':'')+'</section>';
}
function alStoresCard(d){
  var s=d.stores||[];
  return '<section class="card"><div class="sec-head"><div><h2 class="sec">Où c\'est le moins cher</h2><p class="hint">Indice de prix des magasins proches, comparé à la moyenne autour de toi.</p></div></div>'+
    (s.length?'<ul class="al-stores">'+s.map(function(x,i){var pct=Math.round((x.index-1)*100);return '<li><span class="al-rank num">'+(i+1)+'</span><span class="grow"><b>'+esc(x.name)+'</b><small>'+esc((x.city||"")+(x.km!=null?" · "+String(x.km).replace(".",",")+" km":"")+" · "+x.n+" prix relevés")+'</small></span><span class="al-idx '+(pct<=-5?"good":pct>=5?"bad":"")+'">'+(pct<=0?"−":"+")+Math.abs(pct)+' %</span></li>';}).join("")+'</ul>':'<p class="hint">Pas encore assez de prix relevés par magasin autour de toi.</p>')+'</section>';
}
function alWeekCard(d,b){
  var rows=d.items.filter(function(i){return AL_WEEK[i.id]&&i.median;}).map(function(i){var q=AL_WEEK[i.id];return '<li><span class="grow">'+esc(i.name)+' <small class="muted">'+esc(String(q).replace(".",",")+" "+alUnit(i.unit))+'</small></span><b class="num">'+euro2(q*i.median)+'</b></li>';}).join("");
  var wk=alWeekCost("median"),wl=alWeekCost("low");
  return '<section class="card"><div class="sec-head"><div><h2 class="sec">Panier de base pour 1 semaine</h2><p class="hint">Quantités pour une personne, au prix courant autour de toi.</p></div></div><ul class="al-week">'+rows+'</ul>'+
    '<p class="al-total"><span>Total</span><b class="num">'+euro2(wk||0)+'</b></p><p class="hint">En choisissant les produits les moins chers : ≈ '+euro2(wl||0)+'.'+(b?" Ton budget pour 7 jours : "+euro2(b.perDay*7)+".":"")+'</p></section>';
}
function alPricesCard(d){
  var rows=d.items.map(function(i){if(!i.median)return '<tr><td><b>'+esc(i.name)+'</b></td><td colspan="4" class="muted">Pas assez de prix relevés</td></tr>';
    var u=" / "+alUnit(i.unit),open=S.al.open===i.id;
    return '<tr class="al-row'+(open?" open":"")+'" data-act="al-item" data-id="'+i.id+'"><td><b>'+esc(i.name)+'</b><small>'+i.n+' prix'+(i.radius?" · "+i.radius+" km":" · France")+'</small></td><td class="num">'+euro2(i.median)+'<small>'+u+'</small></td><td class="num good">'+euro2(i.low)+'<small>'+u+'</small></td><td class="num">'+(i.pack?euro2(i.pack):"–")+'</td><td>'+(i.cheapest?esc(i.cheapest.loc||""):"")+'</td></tr>'+
      (open&&i.cheapest?'<tr class="al-det"><td colspan="5">Le moins cher repéré : <b>'+esc(i.cheapest.name||i.name)+'</b> à '+euro2(i.cheapest.price)+' ('+euro2(i.cheapest.per)+u+') chez '+esc(i.cheapest.loc+(i.cheapest.city?", "+i.cheapest.city:""))+'. Fourchette habituelle : '+euro2(i.low)+' à '+euro2(i.high)+u+'.</td></tr>':'');}).join("");
  return '<section class="card"><div class="sec-head"><div><h2 class="sec">Prix autour de toi</h2><p class="hint">Prix courant (médiane), petit prix (les 20 % les moins chers) et prix habituel d\'un paquet. Clique sur une ligne pour le détail.</p></div></div>'+
    '<div class="al-table"><table><thead><tr><th>Produit</th><th>Prix courant</th><th>Petit prix</th><th>Un paquet</th><th>Le moins cher chez</th></tr></thead><tbody>'+rows+'</tbody></table></div></section>';
}

/* ---------- Recettes (Titan) ---------- */
function alRecipeCard(b){
  var R=alRecipes(),st=S.settings;
  var opts='<div class="al-ropts"><label>Recettes <select data-set="alimNb" data-type="num">'+[3,5,7].map(function(n){return '<option value="'+n+'"'+((Number(st.alimNb)||5)===n?" selected":"")+'>'+n+'</option>';}).join("")+'</select></label>'+
    '<label>Personnes <select data-set="alimPers" data-type="num">'+[1,2,3,4].map(function(n){return '<option value="'+n+'"'+((Number(st.alimPers)||1)===n?" selected":"")+'>'+n+'</option>';}).join("")+'</select></label>'+
    '<label class="grow">Régime, goûts, allergies <input type="text" data-set="alimGouts" data-type="str" value="'+esc(st.alimGouts||"")+'" placeholder="ex. végétarien, pas de champignons, j\'ai un micro-ondes"></label></div>';
  var body="";
  if(R&&R.recettes&&R.recettes.length){
    body='<p class="al-rsum">'+esc(R.resume||"")+'</p><div class="al-recipes">'+R.recettes.map(function(r,i){var open=S.al.ropen===i;
      return '<article class="al-rec'+(open?" open":"")+'"><button type="button" class="al-rhead" data-act="al-rec" data-i="'+i+'" aria-expanded="'+open+'"><span class="grow"><b>'+esc(r.titre)+'</b><small>'+esc([r.temps,r.portions?r.portions+" part"+(r.portions>1?"s":""):"",r.type].filter(Boolean).join(" · "))+'</small></span><span class="al-cost"><b class="num">'+euro2(r.cout_portion||0)+'</b><small>par part</small></span></button>'+
        (open?'<div class="al-rbody"><div><h4>Ingrédients</h4><ul>'+(r.ingredients||[]).map(function(g){return '<li><span class="grow">'+esc(g.nom)+(g.quantite?' <small class="muted">'+esc(g.quantite)+'</small>':'')+'</span>'+(g.prix?'<b class="num">'+euro2(g.prix)+'</b>':'')+'</li>';}).join("")+'</ul></div><div><h4>Étapes</h4><ol>'+(r.etapes||[]).map(function(e){return '<li>'+esc(e)+'</li>';}).join("")+'</ol>'+(r.astuce?'<p class="hint">'+icon("sparkle")+esc(r.astuce)+'</p>':'')+'</div></div>':'')+'</article>';}).join("")+'</div>'+
      (R.courses&&R.courses.length?'<div class="al-shop"><div class="sec-head"><h3 class="sec">Liste de courses</h3><span class="row"><b class="num">≈ '+euro2(R.total||0)+'</b><button class="btn sm" type="button" data-act="al-copy">'+icon("copy")+'Copier</button><button class="btn sm" type="button" data-act="al-task">'+icon("checks")+'En faire une tâche</button></span></div><ul>'+R.courses.map(function(c){return '<li>'+esc(c)+'</li>';}).join("")+'</ul></div>':'')+
      '<p class="hint">Recettes proposées '+esc(relTime(R.at))+' pour un budget de '+euro2(R.budget||0)+'. Les prix sont des estimations à partir des relevés autour de toi.</p>';
  }else body='<p class="hint">'+(b?"Titan te propose des repas simples qui tiennent dans tes "+euro2(b.left)+" de budget nourriture jusqu'à la fin du mois, avec les prix de ton quartier.":"Titan te propose des repas simples et pas chers, calculés avec les prix de ton quartier.")+'</p>';
  return '<section class="card bk-ai al-rcard"><div class="sec-head"><div><h2 class="sec">'+icon("sparkle")+'Recettes de Titan</h2><p class="hint">Adaptées à ton budget nourriture et aux prix autour de toi.</p></div>'+
    '<button class="btn sm'+(R?"":" primary")+'" type="button" data-act="al-recipes"'+(S.al.recBusy?" disabled":"")+'>'+(S.al.recBusy?'<span class="spin"></span>Titan cuisine…':icon("sparkle")+(R?"D'autres idées":"Proposer des recettes"))+'</button></div>'+opts+body+'</section>';
}
function alPriceText(){var d=S.al.data;if(!d)return "";return d.items.filter(function(i){return i.median;}).map(function(i){return "- "+i.name+" : "+euro2(i.median)+" / "+alUnit(i.unit)+" (petit prix "+euro2(i.low)+", un paquet ≈ "+(i.pack?euro2(i.pack):"?")+")";}).join("\n");}
function alMakeRecipes(){
  if(!fileApi||!fileApi.aiChat){toast("Titan fonctionne uniquement dans l'application installée.");return;}
  var b=alBudget(),st=S.settings,nb=Number(st.alimNb)||5,pers=Number(st.alimPers)||1,old=alRecipes();
  var budget=b?Math.min(b.left,b.perDay*Math.min(b.days,7)):null;
  S.al.recBusy=true;render();
  var sys="Tu es Titan, l'assistant de Mon Carnet. Tu proposes des recettes simples, rapides et pas chères pour un étudiant, en français. Tu calcules les coûts avec les prix fournis (prix courants ou petits prix autour de chez lui) et tu respectes le budget. "+
    "Réponds UNIQUEMENT avec un objet JSON valide, sans texte autour, de la forme : {\"resume\":\"une phrase sur le budget et l'idée générale\",\"recettes\":[{\"titre\":\"\",\"type\":\"déjeuner|dîner|petit-déjeuner\",\"temps\":\"20 min\",\"portions\":1,\"cout_total\":0,\"cout_portion\":0,\"ingredients\":[{\"nom\":\"\",\"quantite\":\"\",\"prix\":0}],\"etapes\":[\"\"],\"astuce\":\"\"}],\"courses\":[\"ligne de liste de courses avec quantité\"],\"total\":0}. "+
    "Les prix d'ingrédients sont la part utilisée dans la recette (ex. 100 g de pâtes = 0,23 €). Ingrédients de base du placard (sel, poivre, huile, épices) : prix 0. 3 à 6 étapes courtes par recette.";
  var user="Prix autour de chez moi"+(alLoc()&&alLoc().city?" ("+alLoc().city+")":"")+" :\n"+alPriceText()+"\n\n"+
    (budget!=null?"Budget pour ces repas : "+euro2(budget)+" (budget nourriture restant "+euro2(b.left)+" pour "+b.days+" jours).":"Budget : le moins cher possible, environ 3 € par repas.")+"\n"+
    "Je veux "+nb+" recettes différentes, pour "+pers+" personne"+(pers>1?"s":"")+", qui partagent des ingrédients pour limiter le gaspillage."+(st.alimGouts?"\nMes contraintes : "+st.alimGouts:"")+
    (old&&old.recettes?"\nÉvite ces recettes déjà proposées : "+old.recettes.map(function(r){return r.titre;}).join(", "):"");
  fileApi.aiChat({messages:[{role:"system",content:sys},{role:"user",content:user}]}).then(function(r){S.al.recBusy=false;
    if(!r||!r.ok){toast(typeof titanErr==="function"?titanErr(r):"Titan est indisponible.");render();return;}
    var j=alParse(r.message&&r.message.content);
    if(!j||!Array.isArray(j.recettes)||!j.recettes.length){toast("Titan n'a pas réussi à préparer les recettes : réessaie.");render();return;}
    j.at=Date.now();j.budget=budget||0;alSaveRecipes(j);S.al.ropen=0;render();
  },function(){S.al.recBusy=false;toast("Titan est injoignable.");render();});
}
function alParse(t){var s=String(t||"").replace(/```(json)?/gi,"").trim(),a=s.indexOf("{"),b=s.lastIndexOf("}");if(a<0||b<a)return null;try{return JSON.parse(s.slice(a,b+1));}catch(e){return null;}}

/* Titan (la conversation principale) peut lire les prix autour de chez toi */
function alRegisterTitan(){
  if(typeof TITAN_TOOLS==="undefined"||typeof T!=="function"||TITAN_TOOLS.some(function(t){return t.function&&t.function.name==="prix_courses";}))return;
  TITAN_TOOLS.push(T("prix_courses","Prix des produits alimentaires courants relevés dans les magasins autour de l'utilisateur (prix courant, petit prix, magasins les moins chers) et son budget courses. Pour toute question de courses, de repas, de recettes ou de prix.",{}));
  TOOL_STEP.prix_courses="Je regarde les prix autour de toi…";
  if(typeof VIEW_NAMES!=="undefined")VIEW_NAMES.alim="Alimentation (prix autour de chez toi, recettes)";
  TITAN_TOOLS.forEach(function(t){var p=t.function&&t.function.name==="ouvrir_page"&&t.function.parameters&&t.function.parameters.properties&&t.function.parameters.properties.page;if(p&&p.enum&&p.enum.indexOf("alim")<0)p.enum.push("alim");});
  var prev=runTool;runTool=function(name,a){if(name==="prix_courses"){var d=S.al.data,b=alBudget();if(!d)return {ok:false,erreur:"Prix pas encore chargés : la page Alimentation permet d'indiquer sa ville."};
    return {ok:true,ville:alLoc()&&alLoc().city,prix:alPriceText(),magasins_moins_chers:(d.stores||[]).slice(0,4).map(function(s){return s.name+" ("+(s.index<1?"−":"+")+Math.abs(Math.round((s.index-1)*100))+" %)";}),menu_semaine:alMenu()&&alMenu().jours?alMenu().jours.map(function(j){return j.jour+" : "+(j.repas||[]).map(function(r){return r.titre;}).join(" / ");}):"pas encore préparé (page Alimentation, Menu de la semaine)",aliments_achetes:alBoughtNames(),budget_nourriture:b?euro2(b.left)+" pour "+b.days+" jours"+(b.src==="banque"?" (habitudes "+euro2(b.base)+" + part des autres dépenses "+euro2(b.extra)+")":""):"inconnu"};}return prev(name,a);};
}

ACTS["al-tab"]=function(t){S.al.tab=t.getAttribute("data-tab");S.al.open=null;S.al.mopen=null;if(S.al.tab==="aliments")alImages();render();var m=document.getElementById("main");if(m)m.scrollTop=0;};
ACTS["al-buy"]=function(t){var id=t.getAttribute("data-id"),cur=alBought().slice(),i=cur.indexOf(id);if(i<0)cur.push(id);else cur.splice(i,1);putSettings({alimAchats:cur});render();};
ACTS["al-buyall"]=function(){var all=S.al.data?S.al.data.items.filter(function(i){return i.median;}).map(function(i){return i.id;}):[];putSettings({alimAchats:alBought().length===all.length?[]:all});render();};
ACTS["al-food"]=function(t){var id=t.getAttribute("data-id");S.al.open=S.al.open===id?null:id;render();};
ACTS["al-menu"]=function(){alMakeMenu();};
ACTS["al-meal"]=function(t){var k=t.getAttribute("data-k");S.al.mopen=S.al.mopen===k?null:k;render();};
ACTS["al-mcopy"]=function(){var R=alMenu();if(R&&R.courses)copy(R.courses.join("\n"),"Liste de courses copiée");};
ACTS["al-mtask"]=function(){var R=alMenu();if(!R||!R.courses||typeof put!=="function")return;put("taches",{id:uid(),titre:"Courses de la semaine : "+R.courses.length+" articles (≈ "+euro2(R.total||0)+")",note:R.courses.join("\n"),fait:false,created:Date.now(),echeance:todayKey()});toast("Tâche « Courses de la semaine » ajoutée");};
ACTS["al-ip"]=function(){alLocateIp();};
ACTS["al-editloc"]=function(){S.al.editLoc=!S.al.editLoc;render();};
ACTS["al-refresh"]=function(){alLoad(true);};
ACTS["al-item"]=function(t){var id=t.getAttribute("data-id");S.al.open=S.al.open===id?null:id;render();};
ACTS["al-rec"]=function(t){var i=Number(t.getAttribute("data-i"));S.al.ropen=S.al.ropen===i?null:i;render();};
ACTS["al-recipes"]=function(){alMakeRecipes();};
ACTS["al-copy"]=function(){var R=alRecipes();if(R&&R.courses)copy(R.courses.join("\n"),"Liste de courses copiée");};
ACTS["al-task"]=function(){var R=alRecipes();if(!R||!R.courses||typeof put!=="function")return;put("taches",{id:uid(),titre:"Courses : "+R.courses.length+" articles (≈ "+euro2(R.total||0)+")",note:R.courses.join("\n"),fait:false,created:Date.now(),echeance:todayKey()});toast("Tâche « Courses » ajoutée");};
document.addEventListener("submit",function(e){if(e.target&&e.target.hasAttribute&&e.target.hasAttribute("data-al-city")){e.preventDefault();var i=e.target.querySelector("[data-al-cityin]");if(i)alGeocode(i.value);}});
/* ---------- Photos des produits (Open Food Facts) ---------- */
var AL_EMO={pates:"🍝",riz:"🍚",oeufs:"🥚",lait:"🥛",pain:"🥖",beurre:"🧈",fromage:"🧀",jambon:"🥓",poulet:"🍗",thon:"🐟",sauce:"🥫",tomates:"🍅",lentilles:"🫘",pdt:"🥔",carottes:"🥕",legumes:"🥦",pommes:"🍎",yaourts:"🥄",cereales:"🥣",pizza:"🍕"};
function alImg(url,id,cls){var safe=/^https:\/\/images\.openfoodfacts\.org\//.test(url||"")?url:"";
  return '<span class="al-ph'+(cls?" "+cls:"")+'" aria-hidden="true"><span class="al-emo">'+(AL_EMO[id]||"🛒")+'</span>'+(safe?'<img src="'+esc(safe)+'" alt="" loading="lazy" referrerpolicy="no-referrer" decoding="async">':'')+'</span>';}
function alImages(){
  var d=S.al.data;if(!d||!fileApi||!fileApi.alimImages||S.al.imgBusy||S.al.imgTry>=4)return;
  var codes=[];for(var r=0;r<8;r++)d.items.forEach(function(it){var p=(it.products||[])[r];if(p&&p.code&&!p.img&&!p.tried)codes.push(p.code);});
  if(!codes.length)return;S.al.imgBusy=true;S.al.imgTry++;
  fileApi.alimImages(codes).then(function(res){S.al.imgBusy=false;var map=res&&res.map||{},got=0;
    d.items.forEach(function(it){(it.products||[]).forEach(function(p){if(p.code in map){p.tried=1;if(map[p.code]){p.img=map[p.code];got++;}}});var w=(it.products||[]).filter(function(p){return p.img;})[0];if(w&&!it.img)it.img=w.img;});
    if(got&&S.ui.view==="alim")render();
    if(res&&res.left>0)setTimeout(alImages,res.blocked?90000:1500);},function(){S.al.imgBusy=false;});
}

/* ---------- Sous-page « Aliments » ---------- */
function alBought(){var a=S.settings.alimAchats;if(Array.isArray(a))return a;return S.al.data?S.al.data.items.filter(function(i){return i.median;}).map(function(i){return i.id;}):[];}
function alBoughtNames(){var b=alBought(),d=S.al.data,out=d?d.items.filter(function(i){return b.indexOf(i.id)>=0;}).map(function(i){return i.name;}):[];var x=String(S.settings.alimExtra||"").trim();if(x)out=out.concat(x.split(/[,;\n]+/).map(function(s){return s.trim();}).filter(Boolean));return out;}
function alFoodsPage(d){
  var b=alBought(),u=function(i){return " / "+alUnit(i.unit);},n=d.items.filter(function(i){return i.median;}).length;
  var cards=d.items.map(function(i){var on=b.indexOf(i.id)>=0,open=S.al.open===i.id;
    var c='<article class="al-food'+(on?" on":"")+(open?" open":"")+'"><button type="button" class="al-fhead" data-act="al-food" data-id="'+i.id+'" aria-expanded="'+open+'">'+alImg(i.img,i.id)+
      '<span class="al-fname"><b>'+esc(i.name)+'</b><small>'+(i.median?euro2(i.median)+u(i)+' · petit prix '+euro2(i.low):'Pas assez de prix relevés')+'</small></span></button>'+
      '<button type="button" class="al-buy" data-act="al-buy" data-id="'+i.id+'" aria-pressed="'+on+'">'+(on?icon("check")+"J'en achète":"Je n'en achète pas")+'</button>';
    if(open){var ps=i.products||[];
      c+='<div class="al-prods">'+(ps.length?ps.map(function(p){return '<div class="al-prod">'+alImg(p.img,i.id,"lg")+'<b>'+esc(p.name)+'</b><small>'+esc([p.mark,p.qty].filter(Boolean).join(" · "))+'</small><span class="al-pp"><b class="num">'+euro2(p.price)+'</b><small>'+euro2(p.per)+u(i)+'</small></span>'+(p.store?'<small class="al-where">'+icon("pin")+esc(p.store)+(p.storePrice&&p.storePrice<p.price?" · "+euro2(p.storePrice):"")+'</small>':'')+'</div>';}).join(""):'<p class="hint">Aucun produit précis relevé autour de toi.</p>')+'</div>';}
    return c+'</article>';}).join("");
  return '<section class="card"><div class="sec-head"><div><h2 class="sec">Les aliments autour de toi</h2><p class="hint">Les produits les plus relevés dans les magasins proches, avec leur photo (Open Food Facts). Clique sur un aliment pour voir les produits, indique ce que tu achètes : Titan prépare ton menu de la semaine avec.</p></div>'+
    '<button class="btn sm" type="button" data-act="al-buyall">'+(b.length===n?"Tout décocher":"Tout cocher")+'</button></div>'+
    '<div class="al-foods">'+cards+'</div>'+
    '<div class="field al-extra"><label for="al-extra">Autres aliments que tu achètes souvent</label><input id="al-extra" type="text" data-set="alimExtra" data-type="str" value="'+esc(S.settings.alimExtra||"")+'" placeholder="ex. oignons, crème fraîche, tortillas, bananes"></div>'+
    '<p class="hint">'+b.length+' aliment'+(b.length>1?"s":"")+' coché'+(b.length>1?"s":"")+'. Les photos se chargent petit à petit et restent ensuite sur ton PC.</p></section>';
}

/* ---------- Sous-page « Menu de la semaine » ---------- */
var AL_DAYS=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
function alMenu(){try{return JSON.parse(localStorage.getItem("carnet-alim-menu")||"null");}catch(e){return null;}}
function alSaveMenu(r){try{localStorage.setItem("carnet-alim-menu",JSON.stringify(r));}catch(e){}}
function alMenuPage(d,b){
  var R=alMenu(),st=S.settings,rep=String(st.alimRepas||"2"),wk=b?b.perDay*7:null,today=(new Date().getDay()+6)%7;
  var opts='<div class="al-ropts"><label>Repas par jour <select data-set="alimRepas" data-type="str">'+[["1","Dîner"],["2","Déjeuner et dîner"],["3","Petit-déjeuner, déjeuner, dîner"]].map(function(o){return '<option value="'+o[0]+'"'+(rep===o[0]?" selected":"")+'>'+o[1]+'</option>';}).join("")+'</select></label>'+
    '<label>Personnes <select data-set="alimPers" data-type="num">'+[1,2,3,4].map(function(n){return '<option value="'+n+'"'+((Number(st.alimPers)||1)===n?" selected":"")+'>'+n+'</option>';}).join("")+'</select></label>'+
    '<label class="grow">Régime, goûts, allergies <input type="text" data-set="alimGouts" data-type="str" value="'+esc(st.alimGouts||"")+'" placeholder="ex. végétarien, pas de champignons, j\'ai un micro-ondes"></label></div>';
  var names=alBoughtNames();
  var h='<section class="card bk-ai al-menu"><div class="sec-head"><div><h2 class="sec">'+icon("sparkle")+'Menu de la semaine</h2><p class="hint">Un repas différent chaque jour, préparé par Titan avec les aliments que tu achètes ('+names.length+', à choisir dans « Aliments ») et les prix autour de toi'+(wk?', pour '+euro2(wk)+' sur 7 jours':'')+'.</p></div>'+
    '<button class="btn sm'+(R?"":" primary")+'" type="button" data-act="al-menu"'+(S.al.menuBusy?" disabled":"")+'>'+(S.al.menuBusy?'<span class="spin"></span>Titan prépare la semaine…':icon("sparkle")+(R?"Refaire le menu":"Préparer mon menu"))+'</button></div>'+opts;
  if(!R||!R.jours){return h+'<p class="hint">'+(names.length?"Titan va répartir tes aliments sur les 7 jours, en réutilisant les restes pour ne rien gaspiller.":"Coche d'abord ce que tu achètes dans « Aliments ».")+'</p></section>';}
  h+='<p class="al-rsum">'+esc(R.resume||"")+'</p><div class="al-days">'+R.jours.slice(0,7).map(function(j,di){var isT=di===today;
    return '<div class="al-day'+(isT?" today":"")+'"><h3>'+esc(j.jour||AL_DAYS[di])+(isT?' <span class="al-tday">Aujourd\'hui</span>':'')+'</h3>'+(j.repas||[]).map(function(r,ri){var k=di+"-"+ri,open=S.al.mopen===k;
      return '<button type="button" class="al-meal'+(open?" open":"")+'" data-act="al-meal" data-k="'+k+'" aria-expanded="'+open+'"><small>'+esc(r.type||"")+(r.temps?" · "+esc(r.temps):"")+'</small><b>'+esc(r.titre||"")+'</b><span class="num">'+euro2(r.cout||0)+'</span></button>';}).join("")+
      (j.total?'<p class="al-dtot">'+euro2(j.total)+' la journée</p>':'')+'</div>';}).join("")+'</div>';
  if(S.al.mopen){var p=S.al.mopen.split("-"),j=R.jours[+p[0]],r=j&&j.repas&&j.repas[+p[1]];
    if(r)h+='<div class="al-mdet"><div class="sec-head"><h3 class="sec">'+esc((j.jour||"")+" · "+(r.type||"")+" : "+r.titre)+'</h3><button class="btn ghost sm" type="button" data-act="al-meal" data-k="'+esc(S.al.mopen)+'">Fermer</button></div><div class="al-rbody"><div><h4>Ingrédients</h4><ul>'+(r.ingredients||[]).map(function(g){return '<li><span class="grow">'+esc(g.nom)+(g.quantite?' <small class="muted">'+esc(g.quantite)+'</small>':'')+'</span>'+(g.prix?'<b class="num">'+euro2(g.prix)+'</b>':'')+'</li>';}).join("")+'</ul></div><div><h4>Étapes</h4><ol>'+(r.etapes||[]).map(function(e){return '<li>'+esc(e)+'</li>';}).join("")+'</ol>'+(r.astuce?'<p class="hint">'+icon("sparkle")+esc(r.astuce)+'</p>':'')+'</div></div></div>';}
  if(R.courses&&R.courses.length)h+='<div class="al-shop"><div class="sec-head"><h3 class="sec">Liste de courses de la semaine</h3><span class="row"><b class="num">≈ '+euro2(R.total||0)+'</b><button class="btn sm" type="button" data-act="al-mcopy">'+icon("copy")+'Copier</button><button class="btn sm" type="button" data-act="al-mtask">'+icon("checks")+'En faire une tâche</button></span></div><ul>'+R.courses.map(function(c){return '<li>'+esc(c)+'</li>';}).join("")+'</ul></div>';
  return h+'<p class="hint">Menu préparé '+esc(relTime(R.at))+(R.budget?' pour un budget de '+euro2(R.budget):'')+'. Les prix sont des estimations à partir des relevés autour de toi.</p></section>';
}
function alMakeMenu(){
  if(!fileApi||!fileApi.aiChat){toast("Titan fonctionne uniquement dans l'application installée.");return;}
  var names=alBoughtNames();if(!names.length){toast("Coche d'abord ce que tu achètes dans « Aliments ».");S.al.tab="aliments";render();return;}
  var b=alBudget(),st=S.settings,pers=Number(st.alimPers)||1,rep=String(st.alimRepas||"2"),budget=b?Math.min(b.left,b.perDay*7):null,old=alMenu();
  var types=rep==="1"?"dîner":rep==="3"?"petit-déjeuner, déjeuner et dîner":"déjeuner et dîner";
  var bought=alBought(),d=S.al.data,prix=d.items.filter(function(i){return i.median&&bought.indexOf(i.id)>=0;}).map(function(i){return "- "+i.name+" : "+euro2(i.median)+" / "+alUnit(i.unit)+" (petit prix "+euro2(i.low)+", un paquet ≈ "+(i.pack?euro2(i.pack):"?")+")";}).join("\n");
  S.al.menuBusy=true;render();
  var sys="Tu es Titan, l'assistant de Mon Carnet. Tu prépares le menu d'une semaine (lundi à dimanche) pour un étudiant, en français : repas simples, rapides, variés, pas chers, qui réutilisent les mêmes aliments et les restes pour ne rien gaspiller. Tu utilises surtout les aliments qu'il achète ; tu peux ajouter quelques produits courants pas chers (oignon, ail, crème, épices…) en le disant dans la liste de courses. Tu calcules les coûts avec les prix fournis et tu respectes le budget. "+
    "Réponds UNIQUEMENT avec un objet JSON valide, sans texte autour : {\"resume\":\"une ou deux phrases sur l'idée de la semaine et le budget\",\"jours\":[{\"jour\":\"Lundi\",\"total\":0,\"repas\":[{\"type\":\"déjeuner\",\"titre\":\"\",\"temps\":\"15 min\",\"cout\":0,\"ingredients\":[{\"nom\":\"\",\"quantite\":\"\",\"prix\":0}],\"etapes\":[\"\"],\"astuce\":\"\"}]}],\"courses\":[\"ligne de liste de courses avec quantité pour la semaine\"],\"total\":0}. "+
    "Exactement 7 jours, de Lundi à Dimanche. cout = coût du repas pour toutes les personnes. Les prix d'ingrédients sont la part utilisée. Sel, poivre, huile : prix 0. 3 à 5 étapes courtes.";
  var user="Aliments que j'achète, avec les prix autour de chez moi"+(alLoc()&&alLoc().city?" ("+alLoc().city+")":"")+" :\n"+prix+
    (st.alimExtra?"\nJ'achète aussi : "+st.alimExtra:"")+"\n\nRepas à prévoir chaque jour : "+types+", pour "+pers+" personne"+(pers>1?"s":"")+".\n"+
    (budget!=null?"Budget nourriture pour la semaine : "+euro2(budget)+".":"Budget : le moins cher possible, environ 3 € par repas.")+
    (st.alimGouts?"\nMes contraintes : "+st.alimGouts:"")+(old&&old.jours?"\nChange des plats de la semaine dernière : "+old.jours.map(function(j){return (j.repas||[]).map(function(r){return r.titre;}).join(", ");}).join(", "):"");
  fileApi.aiChat({messages:[{role:"system",content:sys},{role:"user",content:user}]}).then(function(r){S.al.menuBusy=false;
    if(!r||!r.ok){toast(typeof titanErr==="function"?titanErr(r):"Titan est indisponible.");render();return;}
    var j=alParse(r.message&&r.message.content);
    if(!j||!Array.isArray(j.jours)||j.jours.length<5){toast("Titan n'a pas réussi à préparer le menu : réessaie.");render();return;}
    j.at=Date.now();j.budget=budget||0;alSaveMenu(j);S.al.mopen=null;render();toast("Menu de la semaine prêt");
  },function(){S.al.menuBusy=false;toast("Titan est injoignable.");render();});
}
