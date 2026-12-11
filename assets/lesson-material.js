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
