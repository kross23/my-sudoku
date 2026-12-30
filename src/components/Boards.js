export class Board {
  constructor(container, game) {
    this.container = container;
    this.game = game;
    this.selected = null;
    this.highlightDigit = 0;
    this.render();
  }

  render() {
    const grid = document.createElement('div');
    grid.className = 'sudoku-grid';
    this.grid = grid;
    this.cells = [];
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'cell';
        cell.dataset.row = row;
        cell.dataset.col = col;
        if (this.game.isCellFixed(row, col)) cell.classList.add('fixed');
        if (col === 2 || col === 5) cell.classList.add('thick-right');
        if (row === 2 || row === 5) cell.classList.add('thick-bottom');
        cell.addEventListener('click', () => this.onCellClick(row, col));
        grid.appendChild(cell);
        this.cells.push(cell);
      }
    }
    this.errorCount = document.createElement('output');
    this.errorCount.className = 'inputEr';
    this.errorCount.setAttribute('aria-label', 'Количество ошибок');
    const label = document.createElement('div');
    label.append('Ошибки: ', this.errorCount);
    this.status = document.createElement('div');
    this.status.setAttribute('role', 'status');
    this.container.replaceChildren(label, this.status, grid);
    this.refresh();
  }

  refresh() {
    this.errorCount.textContent = this.game.getErrors();
    const lost = this.game.hasLost();
    this.grid.classList.toggle('lost', lost);
    this.status.textContent = lost ? 'Игра окончена' : this.game.checkSolution() ? 'Победа! Судоку решено.' : '';
    for (const cell of this.cells) {
      const row = Number(cell.dataset.row);
      const col = Number(cell.dataset.col);
      const value = this.game.getCell(row, col);
      const mistake = this.game.isMistake(row, col);
      cell.classList.toggle('mistake', mistake);
      cell.textContent = value || '';
      cell.setAttribute('aria-label', `Строка ${row + 1}, столбец ${col + 1}: ${value || 'пусто'}${mistake ? ', ошибка' : this.game.isCellFixed(row, col) ? ', подсказка' : ''}`);
    }
    this.updateSelection();
  }

  onCellClick(row, col) {
    this.highlightDigit = 0;
    this.selected = { row, col };
    this.updateSelection();
  }

  updateSelection() {
    const s = this.selected;
    const value = s ? this.game.getCell(s.row, s.col) : this.highlightDigit;
    for (const cell of this.cells) {
      const row = Number(cell.dataset.row);
      const col = Number(cell.dataset.col);
      const selected = !!s && s.row === row && s.col === col;
      // Keep the selected cell visually distinct from its highlighted peers.
      cell.classList.toggle('selected', selected);
      cell.classList.toggle('highlight', !selected && ((s && (row === s.row || col === s.col)) || (value !== 0 && this.game.getCell(row, col) === value)));
      cell.classList.toggle('highlight-block', !!s && !selected && Math.floor(row / 3) === Math.floor(s.row / 3) && Math.floor(col / 3) === Math.floor(s.col / 3));
      cell.setAttribute('aria-pressed', String(selected));
    }
  }

  getSelected() { return this.selected; }

  highlightNumber(value) {
    this.selected = null;
    this.highlightDigit = value;
    this.updateSelection();
  }

  clearSelection() { this.highlightNumber(0); }
}
