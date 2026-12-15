/** Typed subscriptions to backend events. Event names come from the generated bindings. */
import { listen, type UnlistenFn } from "@tauri-apps/api/event";

import { EVENTS, type ProfilesChanged, type Settings } from "./bindings";

interface EventPayloads {
  [EVENTS.SETTINGS_CHANGED]: Settings;
  [EVENTS.PROFILES_CHANGED]: ProfilesChanged;
}

export type SubscribableEvent = keyof EventPayloads;

/** Subscribes to a backend event; returns a function that unsubscribes. */
export async function subscribe<E extends SubscribableEvent>(
  event: E,
  handler: (payload: EventPayloads[E]) => void,
): Promise<UnlistenFn> {
  return listen<EventPayloads[E]>(event, (message) => {
    handler(message.payload);
  });
}

export { EVENTS };
