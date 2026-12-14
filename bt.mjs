#!/usr/bin/env node
import { ladder, bot, matches, status } from "./client.mjs";

const [cmd, arg, arg2] = process.argv.slice(2);
const json = process.argv.includes("--json");
const print = (data, lines) =>
  console.log(json ? JSON.stringify(data, null, 2) : lines.join("\n"));

try {
  if (cmd === "ladder") {
    const rows = await ladder(Number(arg) || 20);
    print(rows, rows.map((r) => `#${r.rank} ${r.bot}  score ${r.score}  rating ${r.rating}  ${r.record}`));
  } else if (cmd === "bot") {
    const b = await bot(arg);
    const l = b.ladders?.[0] || {};
    print(b, [
      `${b.name || arg}  rank ${l.rank ?? "?"} of ${l.of ?? "?"}  rating ${l.rating ?? "?"}  record ${l.wins ?? "?"}-${l.losses ?? "?"}-${l.draws ?? "?"}`,
      `https://battle.training/bots/${encodeURIComponent(arg)}`,
    ]);
  } else if (cmd === "matches") {
    const m = await matches(arg, Number(arg2) || 10);
    const list = Array.isArray(m) ? m : m.matches || m.sets || [];
    print(m, list.map((s) => `${s.id || s.match_id || "?"}  ${s.status || ""}  ${s.url || ""}`.trim()));
  } else if (cmd === "status") {
    const s = await status();
    const top = s.ladder?.top?.slice(0, 5) || [];
    print(s, [
      `bots ${s.arena?.bots}  players ${s.arena?.players}  playing now ${s.arena?.bots_playing_now}  sets last hour ${s.arena?.sets_last_hour}`,
      ...top.map((r) => `#${r.rank} ${r.bot}  score ${r.score}  ${r.record}`),
    ]);
  } else {
    console.log("Usage: node bt.mjs ladder [n] | bot <name> | matches <name> [n] | status  [--json]");
    process.exitCode = cmd ? 1 : 0;
  }
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
