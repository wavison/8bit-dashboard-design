const bases = [345, 522, 481, 368, 512, 245, 399, 441];
const minute = 60_000;

const requestedState = new URLSearchParams(window.location.search).get("state");
export const demoState = ["stale", "offline"].includes(requestedState) ? requestedState : "fresh";

export function sampleReadings(period) {
  const end = Math.floor(Date.now() / minute) * minute;
  const windowMinutes = Number.parseInt(period, 10) * 60;
  const since = end - windowMinutes * minute;
  const age = demoState === "stale" ? 12 : 0;
  const history = [];
  for (let offset = windowMinutes; offset >= age; offset--) {
    if (offset >= 36 && offset <= 42) continue;
    history.push({
      collected_at: new Date(end - offset * minute).toISOString(),
      ...Object.fromEntries(bases.map((base, index) => [
        "s" + index,
        Math.round(base + 16 * Math.sin(offset / 16 + index) + 5 * Math.cos(offset / 4 + index)),
      ])),
    });
  }
  return {
    now: new Date(end).toISOString(),
    since: new Date(since).toISOString(),
    latest: history.at(-1) ?? null,
    history,
  };
}
