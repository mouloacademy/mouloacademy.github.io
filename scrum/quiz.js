const quiz = document.querySelector('[data-scrum-quiz]');
quiz.addEventListener('submit', (event) => {
  event.preventDefault();
  const choice = new FormData(quiz).get('choix');
  if (choice === null) return;
  const status = quiz.querySelector('[role="status"]');
  const explanation = quiz.querySelector('[data-explanation]');
  status.hidden = false;
  status.textContent = choice === '1' ? 'Bonne réponse !' : 'Essaie encore.';
  explanation.hidden = choice !== '1';
});
