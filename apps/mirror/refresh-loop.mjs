export class RefreshLoop {
  #paused = true;
  #activeUntil = 0;
  #timer;
  #running;
  #generation = 0;
  constructor(update, interval = 10_000) {
    this.update = update;
    this.interval = interval;
  }
  get paused() { return this.#paused; }
  allowed = () => !this.#paused && Date.now() < this.#activeUntil;
  heartbeat() {
    if (this.#paused) return;
    if (Date.now() >= this.#activeUntil) { this.pause(); return; }
    this.#activeUntil = Date.now() + 5000;
    if (!this.#running && !this.#timer) this.#timer = setTimeout(() => this.#run(), 0);
  }
  pause() {
    this.#paused = true;
    this.#generation++;
    clearTimeout(this.#timer);
    this.#timer = undefined;
  }
  resume() {
    const wasPaused = this.#paused;
    this.#paused = false;
    this.#activeUntil = Date.now() + 5000;
    this.heartbeat();
    if (wasPaused || !this.#timer) void this.#run();
  }
  async #run() {
    clearTimeout(this.#timer);
    this.#timer = undefined;
    if (this.#running) return;
    if (!this.allowed()) { this.pause(); return; }
    const generation = this.#generation;
    this.#running = true;
    clearTimeout(this.#timer);
    this.#timer = undefined;
    try { await this.update(); }
    finally {
      this.#running = false;
      if (this.allowed()) {
        // A resume during an in-flight paused update still gets a fresh preview.
        this.#timer = setTimeout(() => this.#run(), generation === this.#generation ? this.interval : 0);
      }
    }
  }
}
