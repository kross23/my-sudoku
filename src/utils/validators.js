const index = n => Number.isInteger(n) && n >= 0 && n < 9;
const digit = n => Number.isInteger(n) && n >= 1 && n <= 9;
const shape = board => Array.isArray(board) && board.length === 9 &&
  Array.from(board).every(row => Array.isArray(row) && row.length === 9);
const box = (r, c) => Math.floor(r / 3) * 3 + Math.floor(c / 3);

export function isValid(board, row, col, value) {
  if (!shape(board) || !index(row) || !index(col) || !digit(value)) return false;
  for (let i = 0; i < 9; i++) {
    if (i !== col && board[row][i] === value) return false;
    if (i !== row && board[i][col] === value) return false;
    const r = row - row % 3 + Math.floor(i / 3), c = col - col % 3 + i % 3;
    if ((r !== row || c !== col) && board[r][c] === value) return false;
  }
  return true;
}

// Bit n denotes digit n. Always branch on the least ambiguous remaining cell.
function search(board, limit, save) {
  if (!shape(board)) return 0;
  const grid = board.map(row => [...row]);
  const rows = Array(9).fill(0), cols = Array(9).fill(0), boxes = Array(9).fill(0);
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    const n = grid[r][c];
    if (n === 0) continue;
    const b = box(r, c), bit = 1 << n;
    if (!digit(n) || ((rows[r] | cols[c] | boxes[b]) & bit)) return 0;
    rows[r] |= bit; cols[c] |= bit; boxes[b] |= bit;
  }
  let count = 0;
  function visit() {
    let row = -1, col, candidates, best = 10;
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
      if (grid[r][c]) continue;
      const mask = 0x3fe & ~(rows[r] | cols[c] | boxes[box(r, c)]);
      if (!mask) return;
      let size = 0;
      for (let bits = mask; bits; bits &= bits - 1) size++;
      if (size < best) { best = size; candidates = mask; row = r; col = c; }
    }
    if (row === -1) { count++; if (save) save(grid); return; }
    const b = box(row, col);
    for (let bits = candidates; bits && count < limit; bits &= bits - 1) {
      const bit = bits & -bits;
      grid[row][col] = 31 - Math.clz32(bit);
      rows[row] |= bit; cols[col] |= bit; boxes[b] |= bit;
      visit();
      rows[row] ^= bit; cols[col] ^= bit; boxes[b] ^= bit;
      grid[row][col] = 0;
    }
  }
  visit();
  return count;
}

export const countSolutions = (board, limit = 2) => {
  if (!Number.isSafeInteger(limit) || limit <= 0) throw new RangeError('Invalid solution limit');
  return search(board, limit);
};

export const solve = board => search(board, 1, solution => {
  solution.forEach((row, r) => row.forEach((n, c) => { board[r][c] = n; }));
}) === 1;
