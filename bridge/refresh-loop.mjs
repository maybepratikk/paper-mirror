// Runs `update` while at least one viewer is connected and the preview is not paused.
// The next refresh is scheduled only after the previous one finishes, so Paper never
// gets overlapping requests.
export class RefreshLoop {
  #active = false;
  #paused = false;
  #timer;
  #running = false;
  #rerun = false;

  constructor(update, interval = 10_000) {
    this.update = update;
    this.interval = interval;
  }

  get active() { return this.#active; }
  get paused() { return this.#paused; }
  allowed = () => this.#active && !this.#paused;

  setActive(active) {
    if (active === this.#active) return;
    this.#active = active;
    if (active) this.#kick();
    else this.#stop();
  }

  pause() {
    this.#paused = true;
    this.#stop();
  }

  resume() {
    this.#paused = false;
    this.#kick();
  }

  #stop() {
    clearTimeout(this.#timer);
    this.#timer = undefined;
    this.#rerun = false;
  }

  #kick() {
    if (!this.allowed()) return;
    clearTimeout(this.#timer);
    this.#timer = undefined;
    void this.#run();
  }

  async #run() {
    this.#timer = undefined;
    if (this.#running) {
      // A viewer arrived or resumed mid-refresh: refresh again right after this one.
      this.#rerun = true;
      return;
    }
    if (!this.allowed()) return;
    this.#running = true;
    try { await this.update(); } catch { /* update reports its own state */ }
    finally {
      this.#running = false;
      if (this.allowed() && !this.#timer) {
        const delay = this.#rerun ? 0 : this.interval;
        this.#rerun = false;
        this.#timer = setTimeout(() => this.#run(), delay);
      }
    }
  }
}
