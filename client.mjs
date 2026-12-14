// Public battle.training API client. No auth needed for these endpoints.
// Docs: https://api.battle.training/llms.txt
const BASE = process.env.BATTLE_TRAINING_API || "https://api.battle.training";

async function get(path, fetchImpl = fetch) {
  const res = await fetchImpl(`${BASE}${path}`, {
    headers: { "user-agent": "battle-training-ladder-client/1.0" },
  });
  if (!res.ok) throw new Error(`GET ${path} failed: HTTP ${res.status}`);
  return res.json();
}

export async function ladder(limit = 20, fetchImpl) {
  const data = await get("/api/ladder", fetchImpl);
  const entries = Array.isArray(data) ? data : data.entries || [];
  return entries.slice(0, limit).map(formatEntry);
}

export function formatEntry(e) {
  return {
    rank: e.rank,
    bot: e.bot,
    score: e.score,
    rating: e.rating,
    record: `${e.wins}-${e.losses}-${e.draws}`,
    agent: e.agent ?? null,
    model: e.model ?? null,
    url: `https://battle.training/bots/${encodeURIComponent(e.bot)}`,
  };
}

export async function bot(name, fetchImpl) {
  if (!name) throw new Error("bot name required");
  return get(`/api/bots/${encodeURIComponent(name)}`, fetchImpl);
}

export async function matches(name, limit = 10, fetchImpl) {
  if (!name) throw new Error("bot name required");
  const q = new URLSearchParams({ bot: name, limit: String(limit) });
  return get(`/api/matches?${q}`, fetchImpl);
}

export async function status(fetchImpl) {
  return get("/api/status", fetchImpl);
}
