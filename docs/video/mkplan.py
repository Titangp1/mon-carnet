import json
BPM=116; BAR=4*60/BPM
spec=[("intro",2,"title","Mon Carnet","Tes cours, tes notes, ton permis et ton budget. Au même endroit."),
("hook",1,"montage","Tout au même endroit","Cours, notes, permis et budget, dans une seule appli."),
("today",3,"workspace","Ta journée, d'un coup d'œil","La page Aujourd'hui rassemble ton prochain cours, tes leçons, tes tâches et ce qui arrive cette semaine."),
("agenda",3,"workspace","Ta semaine se remplit toute seule","L'emploi du temps de l'école et tes leçons de conduite arrivent directement dans l'agenda."),
("notes",4,"detail","Tes notes arrivent par mail","Le carnet lit les mails de l'école : ta moyenne, ton objectif et ta courbe de progression se mettent à jour."),
("conduite",2,"detail","Le permis en pilote automatique","Le carnet réserve une leçon dès qu'un créneau libre tombe sur ton temps libre."),
("titan",3,"workspace","Titan, ton assistant","Demande-lui d'ajouter un événement, de résumer tes mails ou de faire le point sur tes notes."),
("pro",2,"detail","Ton activité, en règle","Factures PDF, encaissements et montant à déclarer à l'Urssaf, calculés pour toi."),
("banque",3,"workspace","Ton argent, sous contrôle","Le carnet lit ton compte en lecture seule, range tes dépenses par secteur, et Titan te dit ce que tu peux encore dépenser."),
("ctrlk",3,"macro","Ctrl K, et tout est là","Un cours, un mail, une note ou une action : quelques lettres suffisent."),
("outro",3,"end","Mon Carnet","Gratuit. Tes données restent sur ton PC.")]
src={"today":"repo:renderer/views.js","agenda":"repo:renderer/views.js","notes":"repo:renderer/notes.js","conduite":"repo:renderer/conduite.js","titan":"repo:renderer/titan.js","pro":"repo:renderer/views.js","ctrlk":"repo:renderer/actions.js","banque":"repo:renderer/banque.js"}
t=0;shots=[]
for id,bars,ty,h,d in spec:
    s=round(t,3);e=round(t+bars*BAR,3);t+=bars*BAR
    shots.append({"id":id,"start":s,"end":e,"type":ty,"headlineEn":"","headline":h,"plainExplanation":d,"description":d,"descriptionAt":0.5,
      "claim":id in src,"source":[src[id]] if id in src else [],"component":"public/app (renderer réel de Mon Carnet)" if id in src else None,"actions":[]})
dur=round(t+0.8,3); shots[-1]['end']=dur
plan={"demo":False,"product":"Mon Carnet","style":"repo","width":1920,"height":1080,"fps":30,"duration":dur,"repo":r"C:\Users\Titan\Documents\mon-carnet",
 "scope":{"versions":"v4.9.0","platforms":["desktop-windows"]},"bpm":BPM,"audioRequired":True,"sfxRequired":True,
 "typography":{"mode":"monolingual","language":"fr","titleFont":"Bricolage Grotesque 800","bodyFont":"Instrument Sans","exceptionReason":"Film en français pour des utilisateurs francophones (demande de l'utilisateur) ; polices de l'appli (renderer/fonts)."},
 "audio":{"ducking":{"enabled":False},"music":{"file":"assets/music.wav","gain":0.9},"cues":[]},"shots":shots}
json.dump(plan,open('plan.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
for s in shots: print(s["id"],s["start"],s["end"])
print("durée",dur)
