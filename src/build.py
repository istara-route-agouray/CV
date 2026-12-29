"""Usage : python3 -I build.py fichier.xlsx dossier_npm sortie.html"""
import openpyxl,json,base64,sys,re,os
xl,npm,out=sys.argv[1:4]
wb=openpyxl.load_workbook(xl,data_only=True)
E="ISTA Route Agouray Meknès"
FIX={"Maitriser et d’intervenir sur les systèmes ci-après : Capteurs; Actionneurs; Système de gestion électronique":"Maîtriser les capteurs, les actionneurs et le système de gestion électronique, et intervenir dessus",
"Maitriser la fonction et intervenir de façon efficace sur les composants ci-après : Les différents capteurs; Les actionneurs; Le système de gestion électronique":"Maîtriser la fonction des capteurs, des actionneurs et du système de gestion électronique, et intervenir efficacement dessus"}
def acc(s): # majuscules accentuées et coquilles visibles sur un CV
    s=re.sub(r"\bE(?=(lectr|tabli|tudi|tude|labor|ducation|tablir))","É",s)
    return s.replace("frigoriques","frigorifiques")
comp={}
for e,n,f,c,code in wb["Compétences"].iter_rows(min_row=2,max_col=5,values_only=True):
    if e==E:
        c=re.sub(r"\s+"," ",c.replace("\xad","")).strip()
        comp.setdefault(code,[]).append(acc(FIX.get(c,c)))
D=[]
for r in wb["Filières"].iter_rows(min_row=2,values_only=True):
    if r[0]!=E: continue
    dip="Diplômante" in r[8]
    D.append(dict(code=r[9],niveau=r[1],groupe=r[1] if dip else "Formations qualifiantes",diplomante=dip,nom=acc(r[2].strip()),secteur=acc(r[3].strip()),competences=comp[r[9]]))
    assert len(comp[r[9]])==int(r[6]),r[2]
# filières diplômantes de tous les établissements du fichier, par niveau (pour « autres diplômes »)
N={}
for r in wb["Filières"].iter_rows(min_row=2,values_only=True):
    if r[0] and "Diplômante" in (r[8] or ""):
        n=re.sub(r"^Technicien( Spécialisé)?( en)? (?=[A-ZÉ])","",acc(re.sub(r"\s+"," ",r[2]).strip()))
        N.setdefault(r[1],set()).add(n)
import unicodedata
cle=lambda s:unicodedata.normalize("NFD",s).encode("ascii","ignore").lower()
N={k:sorted(v,key=cle) for k,v in N.items()}
print({k:len(v) for k,v in N.items()})
b=lambda p:base64.b64encode(open(os.path.join(npm,"node_modules",p),"rb").read()).decode()
face=lambda f,w,p:f'@font-face{{font-family:"{f}";font-weight:{w};src:url(data:font/woff2;base64,{b(p)}) format("woff2")}}\n'
fonts=face("Source Sans 3","200 900","@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2")+"".join(face("Barlow",w,f"@fontsource/barlow/files/barlow-latin-{w}-normal.woff2") for w in (500,600,700))
t=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"template.html"),encoding="utf-8").read()
here=os.path.dirname(os.path.abspath(__file__))
t=t.replace("/*NIVEAUX*/",json.dumps(N,ensure_ascii=False,indent=1))
t=t.replace("/*PROP*/",open(os.path.join(here,"propositions.js"),encoding="utf-8").read()).replace("/*FONTS*/",fonts).replace("/*DATA*/",json.dumps(D,ensure_ascii=False,indent=1))
# polices TrueType statiques pour le PDF
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
import io
def ttf(path,w=None):
    f=TTFont(os.path.join(npm,"node_modules",path))
    if w: f=instantiateVariableFont(f,{"wght":w})
    for tb in ("GSUB","GPOS","GDEF","fpgm","prep","cvt ","gasp","DSIG","STAT"):
        if tb in f: del f[tb]
    f.flavor=None; o=io.BytesIO(); f.save(o); return base64.b64encode(o.getvalue()).decode(),set(f.getBestCmap())
SS="@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2"
P={"S4":ttf(SS,400),"S6":ttf(SS,650),"B5":ttf("@fontsource/barlow/files/barlow-latin-500-normal.woff2"),"B7":ttf("@fontsource/barlow/files/barlow-latin-700-normal.woff2")}
car="".join(chr(c) for c in sorted(set.intersection(*[v[1] for v in P.values()])) if c>=32)
js="const POLICES_PDF="+json.dumps({k:v[0] for k,v in P.items()})+";\nconst CARACTERES_PDF="+json.dumps(car)+";"
J=open(os.path.join(npm,"node_modules/jspdf/dist/jspdf.umd.min.js"),encoding="utf-8").read().replace("</script","<\\/script")
J=re.sub(r"//# sourceMappingURL.*","",J)
t=t.replace("/*POLICES*/",js).replace("/*JSPDF*/",J).replace("/*PDF*/",open(os.path.join(here,"pdf.js"),encoding="utf-8").read())
open(out,"w",encoding="utf-8").write(t)
print(len(D),"filières",sum(len(d["competences"]) for d in D),"compétences",len(t)//1024,"Ko")
