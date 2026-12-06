// Küçük, bağımlılıksız durum deposu: set() → değişen anahtarlarla abonelere haber verir.
type Listener<T> = (state: T, changed: Set<keyof T>) => void;

export class Store<T extends object> {
  private state: T;
  private listeners = new Set<Listener<T>>();
  private pending = new Set<keyof T>();
  private scheduled = false;

  constructor(initial: T) { this.state = initial; }

  get(): T { return this.state; }

  set(patch: Partial<T>): void {
    let any = false;
    for (const k of Object.keys(patch) as (keyof T)[]) {
      if (this.state[k] !== patch[k]) { any = true; this.pending.add(k); }
    }
    if (!any) return;
    this.state = { ...this.state, ...patch };
    if (!this.scheduled) {
      this.scheduled = true;
      queueMicrotask(() => {
        this.scheduled = false;
        const changed = new Set(this.pending);
        this.pending.clear();
        for (const l of this.listeners) l(this.state, changed);
      });
    }
  }

  subscribe(l: Listener<T>): () => void { this.listeners.add(l); return () => this.listeners.delete(l); }
}
