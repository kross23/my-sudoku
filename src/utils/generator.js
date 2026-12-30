import { countSolutions, solve } from './validators.js';

export const BLANKS = Object.freeze({ easy: 40, medium: 45, hard: 51 });
export const normalizeDifficulty = value => Object.hasOwn(BLANKS, value) ? value : 'easy';
const range = n => Array.from({ length: n }, (_, i) => i);
function shuffle(values) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

// Permute bands/stacks, their rows/columns and digit labels; transpose at random.
function transform(grid) {
  const axis = () => shuffle(range(3)).flatMap(group => shuffle(range(3)).map(i => group * 3 + i));
  const rows = axis(), cols = axis(), labels = [0, ...shuffle(range(9).map(i => i + 1))];
  const transpose = Math.random() < 0.5;
  return rows.map(r => cols.map(c => labels[transpose ? grid[c][r] : grid[r][c]]));
}
const full = range(9).map(r => range(9).map(c => (r * 3 + Math.floor(r / 3) + c) % 9 + 1));

export function generate(difficulty = 'easy') {
  const target = BLANKS[normalizeDifficulty(difficulty)];
  const solution = transform(full), pazl = solution.map(row => [...row]);
  let blanks = 0;
  for (const i of shuffle(range(81))) {
    const r = Math.floor(i / 9), c = i % 9;
    pazl[r][c] = 0;
    if (countSolutions(pazl) !== 1) pazl[r][c] = solution[r][c];
    else if (++blanks === target) return { pazl, solution };
  }
  // If deletion stalls, start from a known unique 30-clue puzzle instead of
  // looping indefinitely. Adding any subset of solution digits preserves uniqueness.
  const seed = ['530070000','600195000','098000060','800060003','400803001',
    '700020006','060000280','000419005','000080079'].map(row => Array.from(row, Number));
  const fallback = transform(seed), answer = fallback.map(row => [...row]);
  solve(answer);
  const empty = range(81).filter(i => !fallback[Math.floor(i / 9)][i % 9]);
  for (const i of shuffle(empty).slice(target)) {
    const r = Math.floor(i / 9), c = i % 9;
    fallback[r][c] = answer[r][c];
  }
  return { pazl: fallback, solution: answer };
}
