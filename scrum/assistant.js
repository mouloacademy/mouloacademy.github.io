const assistant = document.querySelector('#assistant-scrum');
assistant.addEventListener('submit', (event) => {
  event.preventDefault();
  const question = document.querySelector('#question-scrum').value.trim();
  if (!question) return;
  const title = document.querySelector('main h1').textContent.trim();
  const lesson = document.querySelector('main article').textContent.trim();
  const instructions = "Tu es un tuteur Scrum indépendant. Réponds en français à partir du Guide Scrum 2020. Distingue les règles Scrum des pratiques facultatives. Si la question demande un quiz, attends la réponse avant de corriger.";
  const prompt = [instructions, title, lesson, question].join("\n\n");
  const destination = new URL('https://chatgpt.com/');
  destination.searchParams.set('q', prompt);
  const externalLink = document.createElement('a');
  externalLink.href = destination.href;
  externalLink.target = '_blank';
  externalLink.rel = 'noopener noreferrer';
  externalLink.click();
  document.querySelector('#assistant-status').textContent = 'La question s’ouvre dans ChatGPT.';
});
