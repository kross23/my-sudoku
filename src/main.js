import './css/style.scss';
import { SudokuGame } from './modells/SudokuGames.js';
import { Board } from './components/Boards.js';
import { Controls } from './components/Controls.js';
import { Scoreboard } from './components/Scoreboard.js';

const game = new SudokuGame();
game.newGame();
const boardContainer = document.createElement('div');
boardContainer.id = 'board';
boardContainer.className = 'board';
const controlContainer = document.createElement('div');
controlContainer.id = 'controls-container';
const scoreContainer = document.createElement('section');
document.getElementById('app').append(scoreContainer, boardContainer, controlContainer);
const scoreboard = new Scoreboard(scoreContainer);
scoreboard.start(game.difficulty);
const board = new Board(boardContainer, game);
new Controls(controlContainer, game, board, scoreboard);
