export function showLessonMaterial(container, material) {
  function add(tag, value) {
    if (!value) return;
    const element = document.createElement(tag);
    element.textContent = value;
    container.append(element);
    return element;
  }

  const links = (material.links || []).filter(({ href }) => href.startsWith("https://"));
  const docLinks = links.filter(({ href }) => !new URL(href).hostname.endsWith("youtube.com"));
  const videoLinks = links.filter(({ href }) => new URL(href).hostname.endsWith("youtube.com"));

  function addLinks(items, description) {
    if (!items.length) return;
    const paragraph = document.createElement("p");
    paragraph.append(description + " ");
    items.forEach(({ href, label }, index) => {
      if (index) paragraph.append(" · ");
      const link = document.createElement("a");
      link.href = href;
      link.textContent = label;
      paragraph.append(link);
    });
    container.append(paragraph);
  }

  add("p", material.intro);
  if (material.example) {
    add("h2", "Cas pratique");
    add("p", material.example);
  }
  const signup = docLinks.find(({ label }) => label === "Ouvrir le formulaire AWS");
  const console = docLinks.find(({ label }) => label === "Ouvrir la console AWS");
  if (signup) {
    addLinks([signup], "Pour saisir ton adresse e-mail et commencer l’inscription, ouvre le formulaire officiel.");
    addLinks(docLinks.filter(({ label }) => label === "Guide d’inscription officiel"), "Pour vérifier les étapes d’activation ou les justificatifs demandés, consulte le guide AWS.");
  } else {
    addLinks(docLinks, "Pour suivre cette procédure dans AWS, consulte le guide associé à cette leçon.");
  }
  const figures = [material.figure, material.builderProfileFigure, material.builderNavFigure, material.builderFigure, material.regionFigure, material.budgetFigure].filter(Boolean);
  if (!figures.length) add("p", material.caption);
  for (const figure of figures) {
    const source = figure.src || "";
    if (!/^data:image\/(png|jpeg);base64,/.test(source) && !/^prospection\/etape-[1-8]\.png$/.test(source)) continue;
    add("h2", figure.title);
    const photo = document.createElement("img");
    photo.src = source;
    photo.alt = figure.alt;
    photo.style.maxWidth = "100%";
    photo.style.height = "auto";
    const frame = document.createElement("figure");
    frame.style.position = "relative";
    frame.style.margin = "1rem 0";
    photo.style.display = "block";
    frame.append(photo);
    for (const [index, [x, y]] of (figure.points || []).entries()) {
      const pin = document.createElement("span");
      pin.textContent = index + 1;
      pin.setAttribute("aria-hidden", "true");
      Object.assign(pin.style, {
        position: "absolute",
        left: x + "%",
        top: y + "%",
        transform: "translate(-50%, -50%)",
        background: "#a32323",
        color: "white",
        border: "2px solid white",
        borderRadius: "50%",
        minWidth: "1.5rem",
        textAlign: "center",
      });
      frame.append(pin);
    }
    container.append(frame);
    const list = document.createElement("ol");
    for (const action of figure.actions) {
      const row = document.createElement("li");
      row.textContent = action;
      list.append(row);
    }
    container.append(list);
    add("p", figure.credit || "Capture AWS Samples · exemple de l’ancienne console");
  }

  if (Array.isArray(material.method) && material.method.length) {
    add("h2", "Méthode pas à pas");
    const steps = document.createElement("ol");
    for (const step of material.method) {
      const row = document.createElement("li");
      row.textContent = step;
      steps.append(row);
    }
    container.append(steps);
  }
  add("pre", material.code);
  add("h2", "À réaliser");
  add("p", material.task);
  if (console) addLinks([console], "Une fois ton compte activé, connecte-toi ici pour vérifier ton accès.");
  addLinks(videoLinks, "Pour voir le geste décrit dans cet exercice, ouvre directement le passage de la démonstration.");
  if (material.answer) {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = "Corrigé";
    const answer = document.createElement("p");
    answer.textContent = material.answer;
    details.append(summary, answer);
    container.append(details);
  }

  add("p", material.check);
  if (Array.isArray(material.listen) && material.figure?.credit === "Illustration pédagogique originale · MouloAcademy") showDutchPractice(container, material);
  if (material.book?.title && material.book?.description) {
    const card = document.createElement("section");
    card.className = "card";
    const title = document.createElement("h2");
    title.textContent = material.book.title;
    const description = document.createElement("p");
    description.textContent = material.book.description;
    card.append(title, description);
    for (const [label, href] of [
      ["Télécharger le livre inclus", material.book.courseUrl],
      ["Feuilleter un extrait", material.book.previewUrl],
      ["Voir la boutique Maketou", material.book.storeUrl],
    ]) {
      if (!href || !href.startsWith("https://")) continue;
      const link = document.createElement("a");
      link.className = "btn btn-outline";
      link.style.margin = "4px";
      link.href = href;
      link.textContent = label;
      card.append(link);
    }
    container.append(card);
  }
}

// Activities are rendered only for the Dutch course's protected material.
function showDutchPractice(container, material) {
  const clean = s => String(s).normalize("NFC").trim().toLowerCase().replace(/[’‘]/g, "'").replace(/[.!?…]+$/g, "").replace(/\s+/g," ");
  const pairs = (Array.isArray(material.practice) ? material.practice : String(material.figure?.alt || "").split(/\s*;\s*/).map(s => s.split(/\s+:\s+/).map(v => v.trim())))
    .filter(p => Array.isArray(p) && p.length === 2 && p.every(v => typeof v === "string" && v.trim()));
  const el = (tag, value, classes) => {
    const n = document.createElement(tag);
    if (value !== undefined) n.textContent = value;
    if (classes) n.className = classes;
    return n;
  };
  const button = (label, fn, outline = false) => {
    const b = el("button", label, "btn" + (outline ? " btn-outline" : ""));
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  };
  const section = el("section", undefined, "card");
  Object.assign(section.style, {margin:"24px 0", padding:"clamp(16px, 3vw, 28px)",borderTop:"5px solid #337c75"});
  section.append(el("h2", "Défi de la leçon"));
  const game = el("div");
  section.append(game);
  container.append(section);
  const shuffle = values => {
    const a = [...values];
    for (let i=a.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  };
  const listen = text => {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return false;
    const voice = speechSynthesis.getVoices().find(v => v.lang.toLowerCase() === "nl-be")
      || speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith("nl"));
    if (!voice && speechSynthesis.getVoices().length) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voice?.lang || "nl-BE";
    if (voice) u.voice = voice;
    u.rate = .83;
    speechSynthesis.speak(u);
    return true;
  };
  let round=[], failures=[], index=0, score=0, streak=0;
  function start(questions) {
    round = shuffle(questions || pairs.flatMap((p,i) => [{p,i,reverse:false},{p,i,reverse:true}]));
    failures=[]; index=0; score=0; streak=0;
    render();
  }
  function render() {
    game.replaceChildren();
    if (!round.length) {
      game.append(el("p","Le défi sera disponible avec le vocabulaire de cette leçon."));
      return;
    }
    if (index >= round.length) {
      game.append(el("h3", score === round.length ? "Défi réussi !" : "Défi terminé"),
        el("p", score + " / " + round.length + " bonnes réponses · " + score*10 + " points"));
      if(failures.length)game.append(button("Revoir mes erreurs", () => start([...failures])));
      game.append(button("Rejouer", () => start(), true));
      return;
    }
    const q=round[index], side=q.reverse?0:1, prompt=q.p[1-side], correct=q.p[side];
    const meta=el("p", "Question "+(index+1)+"/"+round.length+"  ·  "+score*10+" points  ·  Série "+streak);
    meta.className="muted";
    const meter=el("progress");
    meter.max=round.length; meter.value=index; meter.style.width="100%"; meter.setAttribute("aria-label","Progression du défi");
    const title=el("h3", q.reverse ? "Retrouve l’expression néerlandaise" : "Choisis le sens en français");
    const phrase=el("p",prompt);
    Object.assign(phrase.style,{fontSize:"1.45rem",fontWeight:"700",margin:"1rem 0"});
    phrase.lang=q.reverse?"fr":"nl";
    const status=el("p");
    status.setAttribute("role","status");status.setAttribute("aria-live","polite");status.style.minHeight="2.5rem";
    const choices=el("div");
    Object.assign(choices.style,{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,210px),1fr))",gap:"10px"});
    let answered=false;
    const next=button("Continuer",()=>{index++;render();game.querySelector("h3")?.focus();});
    next.style.display="none";
    function answer(value, choice) {
      if(answered || !String(value).trim())return;
      answered=true;
      const isCorrect=clean(value)===clean(correct);
      if(isCorrect){score++;streak++;}else{failures.push(q);streak=0;}
      status.textContent=isCorrect?"✓ Bonne réponse ! +10 points":"À revoir : "+correct;
      status.style.color=isCorrect?"#14634b":"#9d362e";
      [...choices.querySelectorAll("button,input")].forEach(b=>b.disabled=true);
      if(choice)choice.style.borderColor=isCorrect?"#187856":"#b44b43";
      meta.textContent="Question "+(index+1)+"/"+round.length+"  ·  "+score*10+" points  ·  Série "+streak;
      meter.value=index+1;next.style.display="";next.focus();
    }
    const all=[...new Set(pairs.map(p=>p[side]))];
    const alternatives=shuffle(all.filter(v=>clean(v)!==clean(correct))).slice(0,3);
    if(q.reverse && q.i%2===0 && !/[\/→—]/.test(correct) && correct.length<65 && !/[()…]/.test(correct)) {
      const field=el("input");
      field.type="text";field.lang="nl";field.autocomplete="off";field.spellcheck=false;field.placeholder="Ta réponse en néerlandais";
      field.setAttribute("aria-label","Réponse en néerlandais");
      field.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();answer(field.value);}});
      choices.append(field,button("Vérifier",()=>answer(field.value)));
    } else {
      shuffle([correct,...alternatives]).forEach(v=>{
        const choice=button(v,()=>answer(v,choice),true);
        Object.assign(choice.style,{whiteSpace:"normal",height:"auto",minHeight:"48px",textAlign:"left"});
        choice.lang=q.reverse?"nl":"fr";
        choices.append(choice);
      });
    }
    title.tabIndex=-1;
    game.append(meta,meter,title,phrase);
    if(!q.reverse)game.append(button("Écouter",()=>{if(!listen(prompt))status.textContent="Voix néerlandaise indisponible sur cet appareil.";},true));
    game.append(choices,status,next);
  }
  if(pairs.length>=2){game.append(el("p","Entraîne-toi dans les deux sens, gagne des points et révise tes erreurs."),button("Commencer le défi",()=>start()));}
  else {game.append(el("p","Le vocabulaire de ce défi n’est pas encore disponible."));}

  const translation=el("section",undefined,"card");
  Object.assign(translation.style,{margin:"24px 0",padding:"clamp(16px, 3vw, 28px)"});
  translation.append(el("h2","Traduire un mot ou une phrase"));
  const label=el("label","Sens de traduction");
  const direction=el("select");
  [["nl|fr","Néerlandais → Français"],["fr|nl","Français → Néerlandais"]].forEach(([v,t])=>{const o=el("option",t);o.value=v;direction.append(o);});
  label.append(direction);
  const inputLabel=el("label","Texte à traduire");
  const input=el("textarea");
  input.rows=3;input.maxLength=500;input.placeholder="Écris ici…";input.style.width="100%";inputLabel.append(input);
  const output=el("p");output.setAttribute("role","status");output.style.whiteSpace="pre-wrap";output.style.overflowWrap="anywhere";
  const hint=el("p","Le dictionnaire de la leçon fonctionne sans connexion. Pour les autres phrases, MyMemory propose une traduction gratuite dans la limite de son quota. N’envoie pas de données personnelles.");
  hint.className="muted";
  const ctrl=el("div");Object.assign(ctrl.style,{display:"flex",gap:"10px",flexWrap:"wrap",margin:"12px 0"});
  let version=0;
  const translate=button("Traduire",async()=>{
    const value=input.value.trim(), lang=direction.value;
    if(!value){output.textContent="Écris un mot ou une phrase.";return;}
    const source=lang==="nl|fr"?0:1,target=1-source;
    const known=pairs.find(p=>clean(p[source])===clean(value));
    if(known){output.textContent=known[target]+" (vocabulaire de la leçon)";return;}
    if(new TextEncoder().encode(value).length>500){output.textContent="Texte trop long pour la traduction intégrée. Utilise Google Traduction.";return;}
    if(!window.confirm("Envoyer ce texte à MyMemory pour obtenir une traduction ? N’y inclus aucune information privée."))return;
    const current=++version;
    translate.disabled=true;output.textContent="Traduction en cours…";
    const url=new URL("https://api.mymemory.translated.net/get");
    url.searchParams.set("q",value);url.searchParams.set("langpair",lang);
    try {
      const res=await fetch(url,{signal:AbortSignal.timeout(10000),credentials:"omit",referrerPolicy:"no-referrer"});
      if(!res.ok)throw new Error("unavailable");
      const data=await res.json();
      if(Number(data.responseStatus)!==200 || typeof data.responseData?.translatedText!=="string")throw new Error("unavailable");
      if(current===version)output.textContent=data.responseData.translatedText+" (MyMemory)";
    }catch{if(current===version)output.textContent="Traduction momentanément indisponible. Essaie Google Traduction.";}
    finally{translate.disabled=false;}
  });
  const google=button("Ouvrir Google Traduction",()=>{
    const [sl,tl]=direction.value.split("|");
    const url=new URL("https://translate.google.com/");
    url.searchParams.set("sl",sl);url.searchParams.set("tl",tl);url.searchParams.set("op","translate");
    // Open the free service without sending student text automatically.
    window.open(url.toString(),"_blank","noopener,noreferrer");
  },true);
  input.addEventListener("input",()=>{version++;output.textContent="";});
  direction.addEventListener("change",()=>{version++;output.textContent="";});
  ctrl.append(translate,google);
  translation.append(label,inputLabel,hint,ctrl,output);
  container.append(translation);
}

