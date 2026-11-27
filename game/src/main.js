// main.js: boot the game. The canvas fills the window at a fixed
// internal resolution; a ?shot= name freezes one composed frame for
// screenshots, otherwise the game runs live from its menu.

import { VIEW } from './config.js';
import { createGame } from './game.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const game = createGame(canvas);
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

if (shot) {
  // A staged screenshot: paint the frozen frame, then signal readiness.
  if (applyShot(game, shot)) {
    game.paintOnce();
    requestAnimationFrame(() => {
      game.paintOnce();
      window.__shotReady = true;
    });
  } else {
    window.__shotReady = true;
  }
} else {
  game.start();
}
