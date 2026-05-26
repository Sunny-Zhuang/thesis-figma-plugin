import type { MainToUi, UiToMain } from '@shared/messages';

type Listener = (msg: MainToUi) => void;

const listeners = new Set<Listener>();

window.addEventListener('message', (e: MessageEvent) => {
  const data = e.data?.pluginMessage as MainToUi | undefined;
  if (!data || typeof data !== 'object') return;
  console.log('[dsl-helper:ui] ← main', data);
  listeners.forEach((l) => l(data));
});

export function postToMain(msg: UiToMain): void {
  console.log('[dsl-helper:ui] → main', msg);
  parent.postMessage({ pluginMessage: msg }, '*');
}

export function onMainMessage(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
