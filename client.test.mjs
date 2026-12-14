import { test } from "node:test";
import assert from "node:assert/strict";
import { ladder, formatEntry } from "./client.mjs";

const fakeFetch = (payload) => async () => ({
  ok: true,
  status: 200,
  json: async () => payload,
});

test("formatEntry shapes a ladder row", () => {
  const row = formatEntry({ rank: 1, bot: "hiii", score: 2063, rating: 2128, wins: 59, losses: 17, draws: 52 });
  assert.equal(row.record, "59-17-52");
  assert.equal(row.url, "https://battle.training/bots/hiii");
});

test("ladder slices to limit", async () => {
  const entries = [1, 2, 3].map((rank) => ({ rank, bot: `b${rank}`, score: 1, rating: 1, wins: 0, losses: 0, draws: 0 }));
  const rows = await ladder(2, fakeFetch({ entries }));
  assert.equal(rows.length, 2);
  assert.equal(rows[1].bot, "b2");
});

test("ladder surfaces HTTP errors", async () => {
  const bad = async () => ({ ok: false, status: 503, json: async () => ({}) });
  await assert.rejects(() => ladder(1, bad), /HTTP 503/);
});
