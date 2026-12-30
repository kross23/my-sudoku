export class Controls {
  constructor(container, game, board, scoreboard) {
    this.container = container;
    this.game = game;
    this.board = board;
    this.scoreboard = scoreboard;
    this.render();
  }

  render() {
    const panel = document.createElement('div');
    panel.className = 'controls';
    const addButton = (label, className, onClick) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.className = className;
      button.addEventListener('click', onClick);
      panel.appendChild(button);
      return button;
    };
    this.digits = new Map();
    for (let n = 1; n <= 9; n++) {
      const button = addButton(n, 'numButton', () => this.onNumberClick(n));
      const badge = document.createElement('small');
      badge.className = 'remaining';
      button.append(badge);
      this.digits.set(n, { button, badge });
    }
    this.levelButtons = new Map();
    for (const [level, label] of [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']]) {
      this.levelButtons.set(level, addButton(label, 'controlButton', () => this.onDifficultyClick(level)));
    }
    addButton('Новая игра', 'controlButton', () => this.onNewGameClick());
    this.clearButton = addButton('Очистить', 'controlButton', () => this.onClearClick());
    this.container.replaceChildren(panel);
    this.updateControls();
  }

  updateControls() {
    const ended = this.game.hasLost() || this.game.checkSolution();
    if (ended) this.scoreboard.finish(!this.game.hasLost());
    this.clearButton.disabled = ended;
    const remaining = Array(10).fill(9);
    for (const [r, row] of this.game.currentBoard.entries()) {
      for (const [c, value] of row.entries()) {
        if (value && !this.game.isMistake(r, c)) remaining[value]--;
      }
    }
    for (const [n, { button, badge }] of this.digits) {
      badge.textContent = remaining[n];
      button.disabled = ended || remaining[n] === 0;
      button.setAttribute('aria-label', `Цифра ${n}, осталось: ${remaining[n]}`);
    }
    for (const [level, button] of this.levelButtons) {
      const active = this.game.difficulty === level;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }
  }

  editableSelection() {
    const cell = this.board.getSelected();
    if (!cell || this.game.isCellFixed(cell.row, cell.col) || this.game.checkSolution()) return null;
    return cell;
  }

  onNumberClick(number) {
    if (this.game.hasLost() || this.game.checkSolution()) return;
    const cell = this.board.getSelected();
    if (!cell || this.game.getCell(cell.row, cell.col) !== 0) {
      this.board.highlightNumber(number);
      return;
    }
    const { row, col } = cell;
    this.game.setCell(row, col, number);
    this.board.refresh();
    this.updateControls();
  }

  onClearClick() {
    const cell = this.editableSelection();
    if (!cell) return;
    this.game.setCell(cell.row, cell.col, 0);
    this.board.refresh();
    this.updateControls();
  }

  onDifficultyClick(difficulty) {
    this.game.newGame(difficulty);
    this.scoreboard.start(this.game.difficulty);
    this.board.clearSelection();
    this.board.render();
    this.updateControls();
  }

  onNewGameClick() {
    this.onDifficultyClick(this.game.difficulty);
  }
}
