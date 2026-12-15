const danceSteps=[
 ["Observer le résultat","Choisis un clip vertical court qui montre le personnage en pied."],
 ["Définir ton objectif","Prépare un clip pour apprendre le montage. Les vues des exemples ne prédisent ni tes résultats ni tes revenus."],
 ["Préparer les mouvements","Filme ta propre danse, choisis un mouvement proposé par l’outil ou utilise un clip que tu as l’autorisation de réutiliser."],
 ["Créer le personnage","Crée un personnage fictif en 3D, en pied, avec les bras et les jambes visibles. Prépare une image verticale au format 9:16."],
 ["Animer le personnage","Ajoute l’image du personnage et le clip de mouvement dans l’outil d’animation. Vérifie le rythme, les jambes et les déformations."],
 ["Finaliser et exporter","Relis le résultat, exporte le clip et vérifie les droits sur les médias et la musique avant de le publier."]
];
const androidSteps=[
  ["Ouvrir À propos du téléphone","Ouvre les Paramètres, puis À propos du téléphone. Sur certains modèles, ce menu s’appelle Mon téléphone."],
  ["Activer les options développeur","Cherche Numéro de build, éventuellement dans Informations sur le logiciel. Appuie dessus sept fois et confirme avec le code de verrouillage si Android te le demande."],
  ["Ouvrir les options développeur","Reviens dans Paramètres, puis ouvre Système → Options pour les développeurs. Si le menu porte un autre nom ou se trouve ailleurs, utilise la recherche des Paramètres."],
  ["Régler les trois animations","Passe à 0,5× l’échelle d’animation des fenêtres, l’échelle d’animation des transitions et l’échelle de durée d’animation. Tu peux aussi désactiver les animations. Remets les trois valeurs sur 1× pour retrouver l’effet habituel."]
];
const wordSteps=[
  ["Ouvrir un navigateur","Ouvre ton navigateur web et clique dans la barre d’adresse en haut de la fenêtre."],
  ["Saisir word.new","Tape word.new dans la barre d’adresse, puis appuie sur Entrée."],
  ["Se connecter si nécessaire","Si Microsoft te le demande, connecte-toi avec ton compte Microsoft personnel ou ton compte scolaire si ton établissement te donne accès à Word pour le web."],
  ["Commencer à écrire","Quand le document vierge s’ouvre, donne-lui un titre et commence à écrire dans Word pour le web."]
];
const guides={
  word: {
    image:"astuce-word.png",
    alt:"Infographie Word : ouvrir le navigateur, saisir word.new, se connecter si nécessaire et écrire",
    steps:wordSteps,
    links:{1:["Ouvrir word.new","https://word.new/"]}
  },
  dance: {
    image:"astuce-danse.png",
    alt:"Infographie de référence avec les six étapes",
    steps:danceSteps,
    links:{2:["Ouvrir SnapTik","https://snaptik.app/"],4:["Ouvrir Kling AI — Motion Control","https://kling.ai/app/motion-control"]}
  },
  android: {
    image:"astuce-android.png",
    alt:"Infographie Android : trouver le numéro de build et passer les trois animations à 0,5×",
    steps:androidSteps,
    links:{}
  }
};
export async function showITGuide(anchor,supabase,guideId){
  const guide=guides[guideId];
  if(!guide) return;
  const {steps,links}=guide;
  const panel=document.createElement("section");
  panel.className="card";
  panel.style.marginTop="1rem";
  panel.innerHTML=`<h2>Guide visuel en ${steps.length} étapes</h2>
    <img alt="${guide.alt}" style="width:100%;height:auto" hidden>
    <p class="image-status" role="status">Chargement de l’infographie…</p>
    <h3 aria-live="polite"></h3><p class="step-copy"></p>
    <p class="step-tools" hidden><a target="_blank" rel="noopener noreferrer"></a></p>
    <div style="display:flex;flex-wrap:wrap;gap:.5rem">
      <button type="button" class="btn btn-outline">Étape précédente</button>
      <button type="button" class="btn">Étape suivante</button>
    </div>`;
  anchor.after(panel);
  const title=panel.querySelector("h3"),copy=panel.querySelector(".step-copy"),img=panel.querySelector("img"),
    status=panel.querySelector(".image-status"),[back,next]=panel.querySelectorAll("button");
  const tools=panel.querySelector(".step-tools");
  const toolLink=tools.querySelector("a");
  let i=0;
  function show(){
    title.textContent=`Étape ${i+1} sur ${steps.length} — ${steps[i][0]}`;
    copy.textContent=steps[i][1];
    const link=links[i];
    tools.hidden=!link;
    if(link) {
      toolLink.textContent=link[0];
      toolLink.href=link[1];
    }
    back.disabled=i===0;next.disabled=i===steps.length-1;
  }
  back.addEventListener("click",()=>{i--;show();});
  next.addEventListener("click",()=>{i++;show();});
  show();
  const {data,error}=await supabase.storage.from("astuces-it-media").createSignedUrl(guide.image,120);
  if(error || !data?.signedUrl){status.textContent="L’infographie est momentanément indisponible.";return;}
  img.addEventListener("load",()=>{img.hidden=false;status.hidden=true;},{once:true});
  img.addEventListener("error",()=>{status.textContent="L’infographie n’a pas pu être affichée.";},{once:true});
  img.src=data.signedUrl;
}
