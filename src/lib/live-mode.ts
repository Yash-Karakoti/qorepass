export function isLiveChainMode(): boolean {
  return import.meta.env.VITE_USE_MOCKS !== "true";
}

export function chainModeLabel(): "live" | "mock" {
  return isLiveChainMode() ? "live" : "mock";
}
