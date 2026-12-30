import test from 'node:test';
import assert from 'node:assert/strict';
import { generate } from '../src/utils/generator.js';
import { isValid, solve, countSolutions } from '../src/utils/validators.js';
import { SudokuGame } from '../src/modells/SudokuGames.js';

const puzzle = ['530070000', '600195000', '098000060', '800060003', '400803001',
  '700020006', '060000280', '000419005', '000080079'].map(s => Array.from(s, Number));
const answer = ['534678912', '672195348', '198342567', '859761423', '426853791',
  '713924856', '961537284', '287419635', '345286179'].map(s => Array.from(s, Number));
const clone = grid => grid.map(row => [...row]);

test('solver counts without mutation and solves known puzzle in place', () => {
  const board = clone(puzzle);
  assert.equal(countSolutions(board), 1);
  assert.deepEqual(board, puzzle);
  assert.equal(solve(board), true);
  assert.deepEqual(board, answer);
  const blank = puzzle.map(row => row.map(() => 0));
  assert.equal(countSolutions(blank), 2);
  assert.equal(countSolutions(blank, 1), 1);
});

test('solver rejects contradictory givens, invalid digits and malformed boards', () => {
  for (const value of [5, -1, '3', 12]) {
    const bad = clone(puzzle); bad[0][2] = value;
    assert.equal(countSolutions(bad), 0); assert.equal(solve(bad), false);
    assert.equal(bad[0][2], value);
  }
  assert.equal(solve([]), false);
  assert.equal(isValid(puzzle, 0, 2, 5), false);
  assert.equal(isValid(puzzle, 0, 2, 4), true);
  assert.equal(isValid(puzzle, 0, 2, 0), false);
});

for (const [level, blanks] of Object.entries({ easy: 40, medium: 45, hard: 51 })) {
  test(`${level}: exact clue count and one valid solution`, () => {
    for (let i = 0; i < 6; i++) {
      const { pazl, solution } = generate(level);
      assert.equal(pazl.flat().filter(n => !n).length, blanks);
      const sets = [...solution, ...solution.map((_, c) => solution.map(row => row[c]))];
      for (let r = 0; r < 9; r += 3) for (let c = 0; c < 9; c += 3)
        sets.push(solution.slice(r, r + 3).flatMap(row => row.slice(c, c + 3)));
      for (const group of sets) assert.equal([...group].sort().join(''), '123456789');
      assert.equal(countSolutions(pazl), 1);
      const solved = clone(pazl); solve(solved); assert.deepEqual(solved, solution);
    }
  });
}

test('game protects clues, counts only wrong attempts, clears answers and resets cleanly', () => {
  const game = new SudokuGame(); assert.equal(game.checkSolution(), false); game.newGame('medium');
  const blanks = game.initialBoard.flatMap((row, r) => row.flatMap((v, c) => v ? [] : [[r,c]]));
  const [r,c] = blanks[0], n = game.solution[r][c];
  for (const args of [[-1,c,0],[r,9,n],[r,c,10],[r,c,'1']]) assert.equal(game.setCell(...args), false);
  const fixed = game.initialBoard.flat().findIndex(Boolean);
  assert.equal(game.setCell(Math.floor(fixed / 9), fixed % 9, 0), false);
  assert.equal(game.getErrors(), 0);
  assert.equal(game.setCell(r,c,n % 9 + 1), false); assert.equal(game.getErrors(), 1);
  assert.equal(game.getCell(r,c), n % 9 + 1); assert.equal(game.isMistake(r,c), true);
  assert.equal(game.setCell(r,c,0), true); assert.equal(game.isMistake(r,c), false);
  assert.equal(game.getErrors(), 1); assert.equal(game.setCell(r,c,n), true);
  assert.equal(game.initialBoard[r][c], 0); assert.equal(game.setCell(r,c,0), true);
  assert.equal(game.checkSolution(), false);
  for (const [y,x] of blanks) assert.equal(game.setCell(y,x,game.solution[y][x]), true);
  assert.equal(game.checkSolution(), true);
  game.newGame(); assert.equal(game.difficulty, 'medium'); assert.equal(game.getErrors(), 0);
  assert.equal(game.checkSolution(), false);
});
