import { UciEngine } from "./uci";
import { createWorkerTransport } from "./workerTransport";

let engine: Promise<UciEngine> | undefined;

/** Shared engine instance, started on first use (the WASM is only fetched when needed). */
export function getEngine(): Promise<UciEngine> {
  engine ??= (async () => {
    const e = new UciEngine(createWorkerTransport());
    await e.init();
    return e;
  })();
  return engine;
}
