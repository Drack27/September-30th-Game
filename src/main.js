import { Game } from './Game.js';
import { Player } from './Player.js';

// Since `THREE` is loaded from a CDN, it's a global
window.THREE = THREE;

const game = new Game();
const player = new Player(game);

game.player = player; // Give game access to player for the animate loop
