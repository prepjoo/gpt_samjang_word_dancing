import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { clock, cues, relay, omit, daily, validShop } from "./rules.mjs";
const read = (p) => readFileSync(new URL(p, import.meta.url));
const json = (p) => JSON.parse(read("data/" + p + ".json"));
const a = json("assets"),
  c = json("content"),
  s = json("settings");
assert.equal(new Set(a.map((x) => x.id)).size, 44);
assert.equal(a.length, 44);
for (const i of a) {
  const b = read("public/art/" + i.id + ".webp");
  assert.ok(b.length > 1024 && i.alt && i.width && i.height);
  assert.ok(b.toString("ascii", 8, 12) === "WEBP");
}
assert.deepEqual(
  c.stages.map((x) => x.minutes),
  [15, 25, 50, 30, 30, 30, 10],
);
assert.deepEqual(
  c.stages.map((x) => x.count),
  [24, 10, 18, 10, 10, null, null],
);
assert.equal(c.questions.length, 12);
assert.ok(
  c.questions.every((p) => p.length === 2 && p.every((x) => x.endsWith("?"))),
);
assert.equal(c.topics.length, 10);
assert.ok(c.traps.every((t) => t.choices[t.index] && t.why));
for (const [id] of [...c.animals, ...c.roles])
  assert.ok(a.some((x) => x.id === id));
assert.deepEqual(
  [2, 3, 1].map((n) => cues[n]),
  ["왜?", "정말?", "그래서?"],
);
assert.deepEqual(omit(relay, 2), [1, 3, 3, 3, 3, 1]);
assert.equal(omit(relay, 1).length, 6);
assert.equal(omit(relay, 3).length, 4);
assert.equal(clock(29999).signal, false);
assert.deepEqual(clock(30000), { remaining: 0, signal: true, extra: 0 });
assert.equal(clock(33500).extra, 3);
assert.equal(
  daily(new Date(2026, 11, 26, 0)),
  daily(new Date(2026, 11, 26, 23)),
);
assert.ok(s.sampleQuestionNumbers.every((n) => c.questions[n - 1]));
assert.ok(
  !validShop(null) &&
    !validShop("javascript:void(0)") &&
    validShop("https://example.org"),
);
console.log(
  "PASS | 자료 44개, 질문·주제, 단계 구성, 역할, 생략, 타이머, 날짜, 링크",
);
assert.equal(s.title, "삼장법사의 워드댄싱");
