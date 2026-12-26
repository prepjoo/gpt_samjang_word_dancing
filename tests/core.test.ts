import "fake-indexeddb/auto";
import { test, expect } from "vitest";
import { clock, daily, omit, relay, validShop } from "../rules.mjs";
import {
  roles,
  other,
  keyFor,
  save,
  erase,
  list,
  db,
  reset,
  type Entry,
} from "../src/core";
test("날짜 순환과 같은 난이도의 다른 질문", () => {
  expect([1, 2, 3, 4].map((i) => daily(new Date(2026, 0, i)))).toEqual([
    1, 6, 11, 1,
  ]);
  for (let i = 1; i <= 12; i++) {
    const q = keyFor(i, true);
    expect(other(q)).not.toBe(q);
    expect(other(q)).toMatch(/deep$/);
  }
});
test("역할과 생략", () => {
  expect(roles.length).toBe(5);
  expect(roles[2]).toContain("두 명");
  expect(omit(relay, 2)).toEqual([1, 3, 3, 3, 3, 1]);
  expect(omit(relay, 1)).toHaveLength(6);
  expect(omit(relay, 3)).toHaveLength(4);
});
test("시각 신호", () => {
  expect(clock(29999).remaining).toBe(1);
  expect(clock(30000).signal).toBe(true);
  expect(clock(33000).extra).toBe(3);
  expect(clock(120000).extra).toBe(90);
});
test("안전한 주소", () => {
  for (const v of [
    null,
    "javascript:alert(0)",
    "http://site.com",
    "https://a:b@site.com",
  ])
    expect(validShop(v)).toBe(false);
  expect(validShop("https://example.com")).toBe(true);
});
test("녹음 저장, 녹음만 삭제, 전체 초기화", async () => {
  const e: Entry = {
    id: "1",
    createdAt: "2026",
    questionKey: "q01.easy",
    questionText: "질문",
    source: "trial",
    contentVersion: 1,
    attempts: [
      {
        audioId: null,
        checks: [null, null, null, null],
        durationMs: 70,
        blob: new Blob(["voice"], { type: "audio/webm" }),
      },
    ],
  };
  await save(e, true);
  expect((await list())[0].attempts[0].blob?.size).toBe(5);
  await erase((await list())[0], true);
  expect(await (await db()).count("audio")).toBe(0);
  await erase((await list())[0], false);
  expect(await list()).toEqual([]);
  await save(e, false);
  expect((await list())[0].attempts[0].audioId).toBeNull();
  await reset();
  expect(await list()).toEqual([]);
});
import { count, readCount } from "../src/events";
test("기기 내 테스트 이벤트", () => {
  count("trial_start");
  expect(readCount("trial_start")).toBe(1);
  expect(readCount("shop_out")).toBe(0);
});
import { checkWord, mission, scenes, sentences, slots } from "../src/dancing";
test("그림 32장과 삼지작법의 두 근거, 네 증명", () => {
  expect(
    new Set(scenes.flatMap((_, i) => mission(i).cards.map((x) => x.id))).size,
  ).toBe(32);
  expect(slots.map((s) => s.n)).toEqual([1, 2, 3, 3, 2, 3, 3, 1]);
  for (const board of [
    [0, 1, 2, 3, 4, 5, 6, 7],
    [0, 4, 6, 5, 1, 3, 2, 7],
  ]) {
    board.forEach((id, i) => expect(checkWord(board, i, id)).toBe(""));
    expect(checkWord(board, 2, board[5])).toContain("다른 근거");
    expect(checkWord(board, 1, 8)).toContain("반례");
    expect(checkWord(board, 1, 9)).toContain("사실");
  }
  scenes.forEach((_, i) => expect(new Set(sentences(i)).size).toBe(10));
});
