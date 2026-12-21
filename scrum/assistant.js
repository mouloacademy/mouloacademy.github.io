const assistant = document.querySelector('#assistant-scrum');
assistant.addEventListener('submit', async (event) => {
  event.preventDefault();
  const question = document.querySelector('#question-scrum').value.trim();
  if (!question) return;

  const title = document.querySelector('main h1').textContent.trim();
  const lesson = document.querySelector('main article').innerText.trim();
  const instructions = 'Réponds en français comme un tuteur Scrum. Appuie-toi sur le Guide Scrum 2020 et distingue les règles des pratiques facultatives.';
  const field = document.querySelector('#assistant-prompt');
  const status = document.querySelector('#assistant-status');
  field.value = [instructions, title, lesson, question].join('\n\n');
  field.hidden = false;
  try {
    await navigator.clipboard.writeText(field.value);
    status.textContent = 'Question copiée. Ouvre ChatGPT, colle-la et envoie-la.';
  } catch {
    field.focus();
    field.select();
    status.textContent = 'Sélectionne et copie la question ci-dessous, puis colle-la dans ChatGPT.';
  }
});
