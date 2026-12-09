export function showLessonMaterial(container, material) {
  function add(tag, value) {
    if (!value) return;
    const element = document.createElement(tag);
    element.textContent = value;
    container.append(element);
    return element;
  }

  add("p", material.intro);
  const figure = material.figure;
  if (figure?.src?.startsWith("data:image/png;base64,")) {
    const photo = document.createElement("img");
    photo.src = figure.src;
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
    add("p", "Capture AWS Samples · exemple de l’ancienne console");
  } else {
    add("p", material.caption);
  }

  add("pre", material.code);
  add("h2", "À réaliser");
  add("p", material.task);
  if (material.answer) {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = "Corrigé";
    const answer = document.createElement("p");
    answer.textContent = material.answer;
    details.append(summary, answer);
    container.append(details);
  }

  for (const { href, label } of material.links || []) {
    if (!href.startsWith("https://")) continue;
    const link = document.createElement("a");
    link.href = href;
    link.textContent = label;
    const paragraph = document.createElement("p");
    paragraph.append(link);
    container.append(paragraph);
  }
  add("p", material.check);
}
