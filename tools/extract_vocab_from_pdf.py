import pdfplumber,sys,collections,json,re
pdf=pdfplumber.open(sys.argv[1])
# (pages, dossier, boundaries [nl_end, second_end], order of cols 2,3)
CFG=[(range(13,19),1,(215,360),('ex','fr')),
     (range(34,44),2,(190,295),('fr','ex')),
     (range(58,74),3,(240,380),('ex','fr')),
     (range(105,111),5,(180,290),('fr','ex')),
     (range(90,92),4,(180,290),('fr','ex')),
     (range(96,99),4,(220,380),('ex','fr'))]
def balanced(s): return s.count('(')<=s.count(')')
def post(out):
    res=[]
    for e in out:
        for k in ('fr','ex'): e[k]=re.sub(r'\s+\d{2,3}$','',e[k]).strip()
        e['nl']=re.sub(r'\s+\d{2,3}$','',e['nl']).strip()
        if res and res[-1]['dossier']==e['dossier']:
            p=res[-1]
            unfinished = p['ex'] and not p['ex'].rstrip().endswith(('.','!','?','…',')'))
            frlayout = e['dossier'] in (2,5) or e['page'] in (90,91)
            pn=p['nl'].rstrip(); pf=p['fr'].rstrip()
            joiner = pn.endswith(('=','><','˃˂','≈',' van',',',' een','/een')) or pf.endswith(('=','-','><','˃˂'))
            if joiner or (not e['nl']) or (not frlayout and not e['fr'] and (unfinished or not e['ex'])) or (frlayout and not e['fr'] and not e['ex']):
                p['nl']=(p['nl']+' '+e['nl']).strip(); p['ex']=(p['ex']+' '+e['ex']).strip(); p['fr']=(p['fr']+' '+e['fr']).strip(); continue
        res.append(e)
    return res
out=[]
for pages,dos,(b1,b2),order in CFG:
  for pn in pages:
    pg=pdf.pages[pn-1]
    ws=[w for w in pg.extract_words() if w['top']<pg.height-50]
    lines=collections.OrderedDict()
    for w in sorted(ws,key=lambda w:(round(w['top']),w['x0'])):
        k=round(w['top']/2)
        lines.setdefault(k,[]).append(w)
    rows=[]
    for k,l in lines.items():
        cols=['','','']
        for w in sorted(l,key=lambda w:w['x0']):
            i=0 if w['x0']<b1 else (1 if w['x0']<b2 else 2)
            t=w['text']; t={'gedeletet':'gedeletet)'}.get(t,t)
            cols[i]=(cols[i]+' '+t).strip()
        rows.append((l[0]['top'],cols))
    cur=None; lastnl=''; lasttop=None
    for top,(a,b,c) in rows:
        txt=' '.join([a,b,c])
        if re.match(r'^(WOORDENSCHAT|Woord Vertaling|DE ARBEIDSMARKT)$',txt.strip()) or txt.strip() in('WOORDENSCHAT','Woord Vertaling Voorbeeldzin/definitie met blanco'): continue
        gap= top-lasttop if lasttop else 99
        newent=False
        if a:
            cont = (a.startswith(('=','(','><','>','<','–','-')) or not balanced(lastnl) or lastnl.rstrip().endswith(('–','-',',','/','=')) )
            if not cont or gap>22: newent=True
        elif gap>22 and cur and (b or c): newent=False  # orphan row
        if newent or cur is None:
            cur={'dossier':dos,'page':pn,'nl':[],order[0]:[],order[1]:[]}; out.append(cur); lastnl=''
        if a: cur['nl'].append(a); lastnl=(lastnl+' '+a)
        if b: cur[order[0]].append(b)
        if c: cur[order[1]].append(c)
        lasttop=top
for e in out:
    pass
for e in out:
    for k in ('nl','fr','ex'): e[k]=' '.join(e[k])
out=post(out)
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,indent=0)
print(len(out), collections.Counter(e['dossier'] for e in out))
