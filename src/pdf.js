/* ===== PDF CRÉÉ DANS L'APPLICATION =====
   Relit la mise en page affichée et la redessine en vrai texte avec jsPDF : même rendu, sans fenêtre d'impression. */
function creerPDF(){
 const el=$("#cv"),MM=25.4/96,PH=297/MM;
 cv();const z0=el.style.transform;el.style.transform="none";
 const doc=new jspdf.jsPDF({unit:"mm",format:"a4",compress:true,putOnlyUsedFonts:true}),R=el.getBoundingClientRect();
 for(const k in POLICES_PDF){doc.addFileToVFS(k+".ttf",POLICES_PDF[k]);doc.addFont(k+".ttf",k,"normal")}
 const nb=Math.max(1,Math.round(el.offsetHeight/PH));for(let i=1;i<nb;i++)doc.addPage();
 doc.setProperties({title:nomFic().replace(/_/g," "),subject:"Curriculum vitae",author:(S.prenom+" "+S.nom).trim()});
 const coul=(c,f)=>{const m=c.match(/[\d.]+/g).map(Number),a=m[3]??1;return a==1?m.slice(0,3):m.slice(0,3).map((v,i)=>Math.round(v*a+f[i]*(1-a)))};
 const base=[1,3,5].map(i=>parseInt(S.couleur.substr(i,2),16));
 const rect=(x,y,w,h,c)=>{if((x+w)*MM>209.5)w=211/MM-x;for(let p=Math.floor(y/PH);p<nb&&p*PH<y+h-.01;p++){const a=Math.max(y,p*PH),b=Math.min(y+h,(p+1)*PH);if(b-a<.01)continue;doc.setPage(p+1);doc.setFillColor(...c);doc.rect(x*MM,(a-p*PH)*MM,w*MM,(b-a)*MM,"F")}};
 if(S.modele=="1")rect(0,0,66/MM,nb*PH,base);
 for(const e of el.querySelectorAll("*")){const st=getComputedStyle(e),r=e.getBoundingClientRect(),x=r.left-R.left,y=r.top-R.top;if(!r.width||!r.height)continue;
  if(!/^rgba\(.*, 0\)$|transparent/.test(st.backgroundColor))rect(x,y,r.width,r.height,coul(st.backgroundColor,[255,255,255]));
  const b=parseFloat(st.borderBottomWidth);if(b>0&&st.borderBottomStyle=="solid")rect(x,y+r.height-b,r.width,b,coul(st.borderBottomColor,e.closest(".side")?base:[255,255,255]));
  if(e.matches("li.k")&&st.backgroundImage!="none"){const c=1.6/MM;rect(x,y+parseFloat(st.paddingTop)+.55*parseFloat(st.fontSize),c,c,base)}
  if(e.tagName=="IMG"&&S.photo){const p=Math.floor(y/PH);doc.setPage(p+1);doc.addImage(S.photo,/^data:image\/png/.test(S.photo)?"PNG":"JPEG",x*MM,(y-p*PH)*MM,r.width*MM,r.height*MM)}}
 const mes=document.createElement("canvas").getContext("2d"),W=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),rg=document.createRange();
 const ecrire=(t,r,st)=>{const fs=parseFloat(st.fontSize),w=+st.fontWeight,bar=/^"?Barlow/.test(st.fontFamily),k=bar?(w>=600?"B7":"B5"):(w>=600?"S6":"S4");
  mes.font=`${st.fontWeight} ${fs}px ${st.fontFamily}`;const m=mes.measureText("H"),A=m.fontBoundingBoxAscent,D=m.fontBoundingBoxDescent,y=r.top-R.top,x=r.left-R.left,p=Math.min(nb-1,Math.floor((y+r.height/2)/PH)),bas=y+(r.height-(A+D))/2+A-p*PH,c=coul(st.color,[255,255,255]);
  doc.setPage(p+1);
  if([...t].every(ch=>CARACTERES_PDF.includes(ch))){doc.setFont(k,"normal");doc.setFontSize(fs*.75);doc.setTextColor(...c);doc.text(t,x*MM,bas*MM)}
  else{const q=4,cn=document.createElement("canvas"),g=cn.getContext("2d"),lw=Math.ceil(r.width)+2,lh=Math.ceil(r.height)+2;cn.width=lw*q;cn.height=lh*q;g.scale(q,q);g.font=mes.font;g.fillStyle=st.color;g.direction="ltr";g.fillText(t,0,(r.height-(A+D))/2+A);doc.addImage(cn.toDataURL("image/png"),"PNG",x*MM,(y-p*PH)*MM,lw*MM,lh*MM)}};
 for(let n;n=W.nextNode();){const st=getComputedStyle(n.parentElement),s=n.data;
  /* une écriture non latine (arabe) garde ses mots ensemble pour rester dans le bon sens */
  const re=/[\u0590-\u08ff]/.test(s)?/[^\n]+/g:/[^\s\u00a0]+[ \u00a0]?/g;
  for(let m;m=re.exec(s);){const zone=(a,b)=>{rg.setStart(n,a);rg.setEnd(n,b);return[...rg.getClientRects()].filter(r=>r.width>.1)};
   const a=m.index,b=a+m[0].length,mot=m[0].trimEnd(),rs=zone(a,a+mot.length);if(!rs.length)continue;
   if(rs.length==1)ecrire(m[0].replace(/\u00a0/g," "),rs[0],st);
   else{let L="",r0=null;for(let i=a;i<a+mot.length;i++){const r=zone(i,i+1)[0];if(!r)continue;if(r0&&Math.abs(r.top-r0.top)>2){ecrire(L,r0,st);L="";r0=null}r0=r0||r;L+=s[i]}if(L)ecrire(L+" ",r0,st)}}}
 el.style.transform=z0;
 return doc.output("blob")}
let urlPDF=null;
async function telechargerPDF(){const z=$("#pdfok");z.innerHTML='<p class="hint" role="status">Création du PDF…</p>';
 try{await document.fonts?.ready;await new Promise(r=>setTimeout(r,30));
  const blob=creerPDF(),nom=nomFic()+".pdf";if(urlPDF)URL.revokeObjectURL(urlPDF);urlPDF=URL.createObjectURL(blob);
  let fic=null;try{fic=new File([blob],nom,{type:"application/pdf"});if(!navigator.canShare?.({files:[fic]}))fic=null}catch(e){fic=null}
  z.innerHTML=`<div class="todo ok" role="status"><strong>Votre CV est prêt</strong><p><a class="btn p" id="lpdf" download="${esc(nom)}" href="${urlPDF}">Télécharger ${esc(nom)}</a> ${fic?'<button class="btn" id="spdf">Partager</button>':""}</p><p class="hint">Le fichier se trouve ensuite dans le dossier Téléchargements. Si rien ne se passe, l’application est ouverte dans une visionneuse : ouvrez-la dans Chrome ou Safari.</p></div>`;
  if(fic)$("#spdf").onclick=()=>navigator.share({files:[fic],title:nom}).catch(()=>{});
  $("#lpdf").click();z.scrollIntoView({block:"nearest"})}
 catch(e){console.error(e);z.innerHTML='<p class="warn" role="alert">Le PDF n’a pas pu être créé. Essayez le bouton « Imprimer », puis « Enregistrer au format PDF ».</p>'}}
/* photo : lecture directe du fichier, puis réduction */
async function lirePhoto(f){const m=$("#mphoto");m.textContent="Chargement de la photo…";
 try{let im;try{im=await createImageBitmap(f,{imageOrientation:"from-image"})}catch(e){
   const d=await new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=ko;r.readAsDataURL(f)});
   im=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=d})}
  const W=380,H=460,c=document.createElement("canvas");c.width=W;c.height=H;const z=Math.max(W/im.width,H/im.height),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,W,H);x.drawImage(im,(W-im.width*z)/2,(H-im.height*z)*.3,im.width*z,im.height*z);im.close?.();
  S.photo=c.toDataURL("image/jpeg",.88);form();maj()}
 catch(e){m.className="warn";m.textContent=/hei[cf]/i.test(f.type+f.name)?"Ce format (HEIC) n’est pas lu ici : faites une capture d’écran de la photo et choisissez-la.":"Image illisible : choisissez une photo JPG ou PNG."}}
/* visionneuse intégrée (WhatsApp, Facebook, gestionnaire de fichiers…) : la photo et l'enregistrement y sont souvent bloqués */
const VISIONNEUSE=/; wv\)|FBAN|FBAV|Instagram|WhatsApp|Line\//.test(navigator.userAgent)||(/iPhone|iPad/.test(navigator.userAgent)&&!/Safari|CriOS|FxiOS/.test(navigator.userAgent));
