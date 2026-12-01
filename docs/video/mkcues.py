import json
plan=json.load(open('plan.json',encoding='utf-8'));S={s['id']:s for s in plan['shots']}
LM={'click':(0.001,-19.9),'click-alt':(0.001,-21.4),'pop':(0.001,-15.1),'toggle':(0.001,-18.9),'typing':(0.001,-26.4),
    'whoosh':(0.202,-19.1),'sweep':(0.342,-17.5),'success':(0.003,-13.9),'resolve':(0.003,-11.5),'ding-dong':(0.002,-11.8)}
half=30/116
A=[ # (plan, id, temps dans le plan, son, gain, description)
 ('intro','logo-pop',.2,'pop',2.2,'la tuile du logo apparaît'),('intro','check-draw',.8,'click-alt',3.0,'la coche se trace'),
 ('intro','spark',1.15,'resolve',1.3,"l'étincelle s'allume"),
 ('hook','enter',0,'whoosh',2.6,'on traverse le logo vers les mots'),
 *[('hook',f'word-{i}',.05+i*half,'click',2.6,f'mot {i+1} de l\'accroche') for i in range(4)],
 ('hook','line',.05+4*half,'pop',1.8,'« Tout au même endroit » apparaît'),
 ('today','enter',0,'whoosh',2.4,"la fenêtre de l'appli entre"),('today','click-agenda',5.0,'click',3.2,'clic sur Agenda'),
 ('agenda','enter',0,'whoosh',2.0,"l'agenda se lève"),*[('agenda',f'ev-{k}',1.0+k*.17,'pop',1.3,f'événement {k+1} arrive') for k in (0,3,6,9,12)],
 ('notes','enter',0,'whoosh',2.4,'la page Notes entre'),('notes','curve',3.9,'sweep',2.4,'la courbe se dessine'),('notes','tooltip',6.0,'pop',1.8,'le détail de la note apparaît'),
 ('conduite','enter',0,'whoosh',2.2,'la page Conduite entre'),('conduite','switch',1.55,'toggle',3.0,'la réservation automatique s\'active'),
 ('conduite','booked',2.4,'success',1.8,'leçon réservée'),
 ('titan','enter',0,'whoosh',2.2,'Titan entre'),('titan','typing',.9,'typing',4.0,'on tape la demande'),('titan','typing2',1.55,'typing',4.0,'suite de la frappe'),
 ('titan','send',2.9,'click',3.0,'envoi'),('titan','answer',3.6,'pop',1.8,'Titan répond'),
 ('pro','enter',0,'whoosh',2.4,'la page Finances entre'),('pro','amount',2.0,'success',1.4,'le montant Urssaf est calculé'),
 ('banque','enter',0,'whoosh',2.2,'la page Banque descend'),('banque','perday',2.0,'success',1.4,'le montant par jour est calculé'),
 ('banque','click',2.6,'click',3.2,'clic sur Analyser'),('banque','answer',3.2,'pop',1.8,'le coach répond'),
 ('ctrlk','key-ctrl',.15,'click-alt',3.4,'touche Ctrl'),('ctrlk','key-k',.67,'click-alt',3.4,'touche K'),('ctrlk','press',1.18,'click',3.4,'les touches sont pressées'),
 ('ctrlk','palette',2.2,'pop',1.8,'la recherche s\'ouvre'),('ctrlk','typing',2.7,'typing',4.0,'on tape « notes »'),
 ('outro','enter',0,'whoosh',2.4,'fin'),('outro','logo',.7,'resolve',1.6,'la coche du logo final'),
]
cues=[]
for s in plan['shots']: s['actions']=[]
for sid,aid,at,kind,gain,desc in A:
    S[sid]['actions'].append({'id':f'{sid}-{aid}','at':round(at,3),'action':desc,'soundRequired':True})
    off,_=LM[kind]; t=S[sid]['start']+at
    cues.append({'at':round(t-off,4),'syncOffset':off,'actionId':f'{sid}-{aid}','file':f'assets/sfx/{kind}.wav','gain':gain,'role':'sfx','kind':kind})
plan['audio']['cues']=sorted(cues,key=lambda c:c['at']); plan['audio']['ducking']={'enabled':True}
json.dump(plan,open('plan.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(len(cues),'cues')
