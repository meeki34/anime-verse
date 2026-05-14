type EventCallback = (data: Record<string, unknown>) => void;

const listeners: Map<string, Set<EventCallback>> = new Map();

export function on(event: string, cb: EventCallback) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event)!.add(cb);
  return () => listeners.get(event)?.delete(cb);
}

export function emit(event: string, data: Record<string, unknown>) {
  listeners.get(event)?.forEach((cb) => cb(data));
}
