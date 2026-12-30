const levels = { easy: 'Лёгкая', medium: 'Средняя', hard: 'Сложная' };
const format = ms => {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export class Scoreboard {
  constructor(panel) {
    panel.className = 'scoreboard';
    this.heading = document.createElement('strong');
    this.clock = document.createElement('span');
    this.clock.setAttribute('role', 'timer');
    this.records = document.createElement('div');
    this.records.className = 'records';
    panel.append(this.heading, this.clock, this.records);
    this.best = {};
  }

  readBest(level) {
    let best = this.best[level] ?? Infinity;
    try {
      const value = localStorage.getItem(`my-sudoku.best-ms.v1.${level}`);
      if (value !== null && /^\d+$/.test(value) && Number.isSafeInteger(Number(value))) best = Math.min(best, Number(value));
    } catch { /* Browser storage may be disabled; keep session records. */ }
    return this.best[level] = best;
  }

  showRecords() {
    const entries = Object.entries(levels).map(([level, label]) => {
      const best = this.readBest(level);
      return `${label}: ${Number.isFinite(best) ? format(best) : '—'}`;
    });
    this.records.textContent = `Лучшее время · ${entries.join(' · ')}`;
  }

  start(level) {
    clearInterval(this.interval);
    this.level = level;
    this.started = performance.now();
    this.heading.textContent = `Сложность: ${levels[level]}`;
    this.clock.textContent = 'Время: 00:00';
    this.showRecords();
    this.interval = setInterval(() => { this.clock.textContent = `Время: ${format(performance.now() - this.started)}`; }, 250);
  }

  finish(won) {
    if (this.started == null) return;
    const elapsed = Math.floor(performance.now() - this.started);
    clearInterval(this.interval);
    this.started = null;
    this.clock.textContent = `${won ? 'Время победы' : 'Время'}: ${format(elapsed)}`;
    if (won && elapsed < this.readBest(this.level)) {
      this.best[this.level] = elapsed;
      try { localStorage.setItem(`my-sudoku.best-ms.v1.${this.level}`, String(elapsed)); } catch { /* Session-only fallback. */ }
    }
    this.showRecords();
  }
}
