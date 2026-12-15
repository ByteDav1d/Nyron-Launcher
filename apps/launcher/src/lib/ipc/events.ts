/** Typed subscriptions to backend events. Event names come from the generated bindings. */
import { listen, type UnlistenFn } from "@tauri-apps/api/event";

import {
  type AccountsSnapshot,
  EVENTS,
  type LoginStep,
  type ProfilesChanged,
  type Settings,
} from "./bindings";

interface EventPayloads {
  [EVENTS.SETTINGS_CHANGED]: Settings;
  [EVENTS.PROFILES_CHANGED]: ProfilesChanged;
  [EVENTS.ACCOUNTS_CHANGED]: AccountsSnapshot;
  [EVENTS.ACCOUNTS_LOGIN_STEP]: LoginStep;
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
