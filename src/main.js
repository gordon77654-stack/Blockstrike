import { Game } from './game.js?build=enemyfix1';

window.addEventListener('DOMContentLoaded', () => {
  try {
    new Game(document.querySelector('#screen'));
  } catch (error) {
    const notice = document.querySelector('#notice');
    if (notice) notice.textContent = `STARTUP ERROR: ${error.message}`;
    console.error(error);
  }
});
