import { useCallback, useState } from "react";
import { NavigationType, useLocation, useNavigate, useNavigationType } from "react-router";

function currentHistoryIndex(): number {
  const state: unknown = window.history.state;
  if (
    typeof state === "object" &&
    state !== null &&
    "idx" in state &&
    typeof state.idx === "number"
  ) {
    return state.idx;
  }
  return 0;
}

interface HistoryPosition {
  key: string;
  index: number;
  maxIndex: number;
}

/** In-app back/forward state, derived from the router's history index. */
export function useNavHistory() {
  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();
  const [position, setPosition] = useState<HistoryPosition>(() => {
    const index = currentHistoryIndex();
    return { key: location.key, index, maxIndex: index };
  });

  // Derive the new position during render when the location changes (no effect needed).
  if (position.key !== location.key) {
    const index = currentHistoryIndex();
    // A new entry (PUSH) discards everything that was "forward".
    const maxIndex =
      navigationType === NavigationType.Push ? index : Math.max(position.maxIndex, index);
    setPosition({ key: location.key, index, maxIndex });
  }

  const { index, maxIndex } = position;
  const goBack = useCallback(() => {
    if (index > 0) void navigate(-1);
  }, [index, navigate]);
  const goForward = useCallback(() => {
    if (index < maxIndex) void navigate(1);
  }, [index, maxIndex, navigate]);
  return { canGoBack: index > 0, canGoForward: index < maxIndex, goBack, goForward };
}
