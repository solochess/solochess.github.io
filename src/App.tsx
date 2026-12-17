import { createSignal } from "solid-js";

export default function App() {
  const [count, setCount] = createSignal(0);

  return (
    <main>
      <h1>Hello, Solochess ♟️</h1>
      <button onClick={() => setCount((c) => c + 1)}>Clicked {count()} times</button>
    </main>
  );
}
