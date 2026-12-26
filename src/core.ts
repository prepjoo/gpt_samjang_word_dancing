import { openDB } from "idb";
import content from "../data/content.json";
import settings from "../data/settings.json";
import { daily } from "../rules.mjs";
export const keyFor = (n: number, deep = false) =>
  "q" + String(n).padStart(2, "0") + (deep ? ".deep" : ".easy");
export const today = () =>
  keyFor(daily(new Date(), settings.sampleQuestionNumbers));
export const num = (q: string) => Number(q.slice(1, 3));
export const deep = (q: string) => q.endsWith("deep");
export const question = (q: string) => content.questions[num(q) - 1][+deep(q)];
export const other = (q: string) =>
  keyFor(1 + ((num(q) + Math.floor(Math.random() * 11)) % 12), deep(q));
export const roles = [
  "혼자 네 역할을 모두 맡아요",
  "질문자 한 명과 제자 셋을 맡을 한 명",
  "질문자 한 명과 제자 셋을 나눠 맡을 두 명",
  "한 사람당 한 역할",
  "네 명이 맡고 다음 판에 교대해요",
];
export type Check = "yes" | "retry" | "unsure" | null;
export type Take = {
  durationMs: number;
  checks: [Check, Check, Check, Check];
  blob?: Blob;
  audioId: string | null;
};
export type Entry = {
  id: string;
  createdAt: string;
  questionKey: string;
  questionText: string;
  attempts: Take[];
  source: "trial" | "guide" | "course";
  contentVersion: number;
};
export const uid = () => crypto.getRandomValues(new Uint32Array(4)).join("-");
export const progress = {
  course: { done: [] as number[], questionKey: "", sessionIds: [] as string[] },
  guide: { stage: 0, face: 0, step: 0, players: 1 },
  prefs: { sound: false, reduce: false },
};
export let memory = false;
export let sessionQ = "";
export function remember(q: string) {
  sessionQ = q;
}
let connection: ReturnType<typeof openDB> | undefined;
export const db = () =>
  (connection ??= openDB("samjitalk", 1, {
    upgrade(d) {
      for (const [name, indexes] of Object.entries({
        sessions: ["createdAt", "questionKey"],
        audio: ["sessionId"],
        progress: [],
      })) {
        const s = d.createObjectStore(name, {
          keyPath: name === "progress" ? "key" : "id",
        });
        indexes.forEach((i) => s.createIndex(i, i));
      }
    },
  }));
export async function init() {
  try {
    for (const { key, ...v } of await (await db()).getAll("progress"))
      Object.assign(progress[key as keyof typeof progress], v);
  } catch {
    memory = true;
  }
}
export async function put(key: keyof typeof progress) {
  try {
    await (await db()).put("progress", { key, ...progress[key] });
  } catch {
    memory = true;
  }
}
export async function save(e: Entry, audio: boolean) {
  const t = (await db()).transaction(["sessions", "audio"], "readwrite");
  const writes: Promise<unknown>[] = [];
  const attempts = e.attempts.map(({ blob, ...a }) => {
    const audioId = audio && blob?.size ? uid() : null;
    if (audioId && blob)
      writes.push(
        t
          .objectStore("audio")
          .add({ id: audioId, sessionId: e.id, blob, mime: blob.type }),
      );
    return { ...a, audioId };
  });
  await Promise.all([
    ...writes,
    t.objectStore("sessions").add({ ...e, attempts }),
    t.done,
  ]);
}
export async function erase(e: Entry, onlyAudio: boolean) {
  const t = (await db()).transaction(
    ["sessions", "audio", "progress"],
    "readwrite",
  );
  const s = t.objectStore("sessions");
  for (const a of e.attempts)
    if (a.audioId) await t.objectStore("audio").delete(a.audioId);
  if (onlyAudio)
    await s.put({
      ...e,
      attempts: e.attempts.map(({ blob, ...a }) => ({ ...a, audioId: null })),
    });
  else {
    await s.delete(e.id);
    const ids = progress.course.sessionIds.filter((i) => i !== e.id);
    await t
      .objectStore("progress")
      .put({ ...progress.course, key: "course", sessionIds: ids });
    await t.done;
    progress.course.sessionIds = ids;
  }
  await t.done;
}
export async function list(): Promise<Entry[]> {
  const d = await db(),
    rows: Entry[] = (
      await d.getAllFromIndex("sessions", "createdAt")
    ).reverse();
  for (const e of rows)
    for (const a of e.attempts)
      if (a.audioId) a.blob = (await d.get("audio", a.audioId))?.blob;
  return rows;
}
export async function reset() {
  const t = (await db()).transaction(
    ["sessions", "audio", "progress"],
    "readwrite",
  );
  await Promise.all([
    ...Array.from(t.objectStoreNames).map((k) => t.objectStore(k).clear()),
    t.done,
  ]);
}
