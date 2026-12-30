import { generate, normalizeDifficulty } from '../utils/generator.js';

const index = value => Number.isInteger(value) && value >= 0 && value < 9;

export class SudokuGame {
  constructor(difficulty = 'easy') {
    this.initialBoard = [];
    this.currentBoard = [];
    this.solution = [];
    this.difficulty = normalizeDifficulty(difficulty);
    this.errors = 0;
  }

  newGame(difficulty = this.difficulty) {
    this.difficulty = normalizeDifficulty(difficulty);
    const { pazl, solution } = generate(this.difficulty);
    this.initialBoard = pazl;
    this.currentBoard = pazl.map(row => [...row]);
    this.solution = solution;
    this.errors = 0;
  }

  isCellFixed(row, col) {
    return index(row) && index(col) && (this.initialBoard[row]?.[col] ?? 0) !== 0;
  }

  getCell(row, col) { return this.currentBoard[row]?.[col]; }

  isMistake(row, col) {
    const value = this.getCell(row, col);
    return Boolean(value) && value !== this.solution[row][col];
  }

  setCell(row, col, value) {
    if (this.hasLost()) return false;
    if (!index(row) || !index(col) || !this.currentBoard[row] || this.isCellFixed(row, col) ||
        !Number.isInteger(value) || value < 0 || value > 9) return false;
    this.currentBoard[row][col] = value;
    if (this.isMistake(row, col)) {
      this.setErrors();
      return false;
    }
    return true;
  }

  checkSolution() {
    return this.currentBoard.length === 9 && this.currentBoard.every((row, r) =>
      row.length === 9 && row.every((n, c) => n === this.solution[r][c]));
  }

  getErrors() { return this.errors; }
  hasLost() { return this.errors >= 3; }
  setErrors() { this.errors++; }
}
