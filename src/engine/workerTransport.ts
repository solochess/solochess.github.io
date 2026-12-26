import type { Transport } from "./uci";

/** Runs the vendored Stockfish build in a Web Worker (served from public/vendor/stockfish). */
export function createWorkerTransport(): Transport {
  const url = `${import.meta.env.BASE_URL}vendor/stockfish/stockfish-19-lite-single.js`;
  const worker = new Worker(url);
  return {
    post: (command) => worker.postMessage(command),
    onLine: (cb) => {
      worker.onmessage = (e: MessageEvent<string>) => cb(String(e.data));
    },
    terminate: () => worker.terminate(),
  };
}
