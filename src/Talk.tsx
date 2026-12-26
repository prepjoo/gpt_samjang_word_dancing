import { count } from "./events";
import { useEffect, useRef, useState } from "react";
import { enableSound, signal } from "./signal";
import { clock } from "../rules.mjs";
import {
  progress as p,
  put,
  remember,
  uid,
  save,
  question,
  type Take,
  type Check,
  memory,
} from "./core";
import {
  Art,
  Hand,
  Picker,
  Player,
  Compare,
  go,
  labels,
  options,
  complete,
} from "./ui";
import { Mic, Timer } from "lucide-react";
import content from "../data/content.json";
export const privacy =
  "같은 기기와 브라우저를 쓰는 사람도 기록을 볼 수 있어요. 브라우저 데이터를 지우면 사라져요.";
const close = (s?: MediaStream) => s?.getTracks().forEach((t) => t.stop());
export function Talk({
  initial,
  day = 0,
  finish,
  exit,
  solo = false,
}: {
  initial: string;
  day?: number;
  finish?: () => void;
  exit?: () => void;
  solo?: boolean;
}) {
  const [q, Q] = useState(initial),
    [phase, P] = useState("pick"),
    [mic, M] = useState(false),
    [msg, N] = useState(""),
    [pending, W] = useState(false),
    [takes, T] = useState<Take[]>([]),
    [idx, I] = useState(0),
    [ms, D] = useState(0),
    [keep, K] = useState(false),
    [busy, B] = useState(false);
  const ticket = useRef(0),
    rec = useRef<MediaRecorder | null>(null),
    start = useRef(0),
    active = useRef(false),
    saving = useRef(false);
  function change(s: string) {
    P(s);
    scrollTo(0, 0);
  }
  function cancel() {
    ticket.current++;
    W(false);
    M(false);
    N("");
  }
  function clean() {
    chunks.current = [];
    ticket.current++;
    active.current = false;
    const r = rec.current;
    if (r?.state === "recording") r.stop();
    close(r?.stream);
    rec.current = null;
  }
  function stop(interrupted = false) {
    if (!active.current) return;
    active.current = false;
    const durationMs = Math.min(performance.now() - start.current, 120000);
    const r = rec.current,
      id = ticket.current;
    function review(blob?: Blob) {
      if (ticket.current !== id) return;
      chunks.current = [];
      rec.current = null;
      if (interrupted) N("중단됐어요. 이번 말을 확인해 주세요.");
      if (r && !blob?.size) {
        N("녹음이 남지 않았어요. 다시 시도하거나 함께 떠올려요.");
        if (takes[idx]) {
          change("review");
          return;
        }
      }
      const copy = takes.slice();
      copy[idx] = {
        durationMs,
        checks: [null, null, null, null],
        audioId: null,
        blob: blob?.size ? blob : undefined,
      };
      T(copy);
      change("review");
    }
    if (r) {
      change("stop");
      r.onstop = () =>
        review(
          new Blob(chunks.current, {
            type: chunks.current[0]?.type || r.mimeType,
          }),
        );
      if (r.state !== "inactive") r.stop();
      close(r.stream);
    } else review();
  }
  const chunks = useRef<Blob[]>([]);
  function speak() {
    start.current = performance.now();
    active.current = true;
    D(0);
    N("");
    change("speak");
  }
  async function request(test: boolean) {
    if (!test && p.prefs.sound) enableSound();
    const id = ++ticket.current;
    W(true);
    N("이 기기에서만 들어요. 저장하지 않으면 끝날 때 지워요.");
    let stream: MediaStream | undefined;
    try {
      if (
        !isSecureContext ||
        !navigator.mediaDevices?.getUserMedia ||
        !window.MediaRecorder
      )
        throw Error();
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (ticket.current !== id || document.hidden) {
        close(stream);
        if (ticket.current === id) cancel();
        return;
      }
      W(false);
      M(true);
      if (test) {
        close(stream);
        return;
      }
      let r: MediaRecorder | undefined;
      for (const mimeType of ["audio/webm;codecs=opus", "audio/mp4", ""]) {
        try {
          if (!mimeType || MediaRecorder.isTypeSupported(mimeType)) {
            r = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
            r.start();
            break;
          }
        } catch {
          r = undefined;
        }
      }
      if (!r) throw Error();
      rec.current = r;
      chunks.current = [];
      r.ondataavailable = (e) => {
        if (ticket.current === id && e.data.size) chunks.current.push(e.data);
      };
      r.onerror = () => stop(true);
      stream.getTracks().forEach((t) => (t.onended = () => stop(true)));
      speak();
    } catch {
      close(stream);
      if (id === ticket.current) {
        W(false);
        M(false);
        N("마이크를 사용할 수 없어요. 녹음 없이 말해 볼까요?");
      }
    }
  }
  useEffect(() => () => clean(), []);
  useEffect(() => {
    const hide = () => {
      if (document.hidden) {
        if (pending) cancel();
        stop(true);
      }
    };
    const leave = (e: BeforeUnloadEvent) => {
      if (active.current && rec.current) e.preventDefault();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("beforeunload", leave);
    document.body.dataset.record = String(!!rec.current);
    let signaled = false;
    const timer = ["think", "speak"].includes(phase)
      ? setInterval(() => {
          const elapsed = performance.now() - start.current;
          D(elapsed);
          if (phase === "think" && elapsed >= 10000) clearInterval(timer);
          if (phase === "speak" && elapsed >= 30000 && !signaled) {
            signaled = true;
            if (p.prefs.sound) signal();
          }
          if (phase === "speak" && elapsed >= 120000) stop();
        }, 100)
      : undefined;
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("beforeunload", leave);
      delete document.body.dataset.record;
    };
  }, [phase, pending]);
  function prepare(i: number) {
    if (p.prefs.sound) enableSound();
    I(i);
    start.current = performance.now();
    D(0);
    N("");
    change("think");
  }
  async function end(mode: number) {
    if (saving.current) return;
    saving.current = true;
    B(true);
    try {
      if (mode) {
        const id = uid();
        await save(
          {
            id,
            createdAt: new Date().toISOString(),
            questionKey: q,
            questionText: question(q),
            source: day ? "course" : finish ? "guide" : "trial",
            attempts: takes,
            contentVersion: content.version,
          },
          mode === 2,
        );
        if (day) {
          p.course.sessionIds.push(id);
          await put("course");
        }
      }
      if (!finish) {
        count("trial_finish");
        if (idx) count("retry_finish");
      }
      if (day === 1) {
        remember(q);
        p.course.questionKey = keep ? q : "";
        complete(1);
        await put("course");
      }
      chunks.current = [];
      T([]);
      N("");
      change(mode ? "saved" : "done");
    } catch {
      N(
        "이 기기에 저장할 공간이 부족하거나 저장이 차단됐어요. 지금 듣거나 이전 기록을 지울 수 있어요.",
      );
      saving.current = false;
    } finally {
      B(false);
    }
  }
  const a = takes[idx],
    hint = a?.checks.findIndex((c) => c !== "yes"),
    time = clock(ms);
  return (
    <>
      <div className="bar">
        <b>{solo ? "혼자 읽기" : idx + 1 + "차 · 30초 말하기"}</b>
        <button
          onClick={() => {
            if (finish) {
              if (!rec.current || confirm("녹음을 종료하고 버릴까요?"))
                finish();
            } else go(day ? "course" : "");
          }}
        >
          나가기
        </button>
      </div>
      {msg && <p role="status">{msg}</p>}
      {pending && <button onClick={cancel}>녹음 없이 계속</button>}
      {phase === "pick" && (
        <>
          {solo ? (
            <h2>남은 카드만 읽고 녹음을 들어 보세요.</h2>
          ) : (
            <Picker q={q} set={Q} manual={!!finish} locked={!!finish} />
          )}
          {day === 1 && (
            <label>
              <input type="checkbox" checked={keep} onChange={() => K(!keep)} />
              8일차에 쓸 질문 번호와 난이도만 이 기기에 기억해요. 끄면 재접속 시
              직접 골라요.
            </label>
          )}
          <button
            disabled={pending}
            aria-pressed={mic}
            onClick={() => (mic ? cancel() : request(true))}
          >
            <Mic />
            녹음 {mic ? "끄기" : "켜기"}
          </button>
          <button
            disabled={pending}
            className="primary"
            onClick={() => {
              if (!finish) count("trial_start");
              prepare(0);
            }}
          >
            {msg && !mic && !pending ? "녹음 없이 계속" : "생각 시작"}
          </button>
        </>
      )}
      {["think", "speak", "review"].includes(phase) && !solo && (
        <h2>{question(q)}</h2>
      )}
      {phase === "think" && (
        <>
          {msg && !pending && !mic && (
            <button onClick={speak}>녹음 없이 계속</button>
          )}
          <h3>생각을 모아요</h3>
          <div className="time">
            {Math.max(0, Math.ceil((10000 - ms) / 1000))}초
          </div>
          <button
            disabled={pending}
            className="primary"
            onClick={() => (mic ? request(false) : speak())}
          >
            {ms >= 10000 ? "말하기 시작" : "바로 말하기"}
          </button>
          <button disabled={pending} onClick={() => prepare(idx)}>
            조금 더 생각하기
          </button>
        </>
      )}
      {phase === "speak" && (
        <>
          <h3 aria-live="polite">
            {time.signal ? "하던 말을 마저 해요" : "내 생각을 말해요"}
          </h3>
          <div className={"time " + (time.signal ? "signal" : "")}>
            <Timer />
            {time.signal ? "+" + time.extra : time.remaining}초
          </div>
          {ms >= 110000 && <p>앱에서 120초에 안전하게 마쳐요.</p>}
          <button className="primary" onClick={() => stop()}>
            다 말했어요
          </button>
          {!solo && <Hand />}
        </>
      )}
      {phase === "stop" && <p>녹음을 정리하고 있어요.</p>}
      {phase === "review" && a && (
        <>
          <h3>{a.blob ? "내 말 듣기" : "함께 들은 말 떠올리기"}</h3>
          {a.blob && <Player blob={a.blob} />}
          <button onClick={() => prepare(idx)}>
            다시 {mic ? "녹음" : "말하기"}
          </button>
          {solo ? (
            <button className="primary" onClick={finish}>
              보완해서 읽었어요
            </button>
          ) : (
            <>
              {labels.map((l, j) => (
                <section key={l}>
                  <b>{l}</b>
                  <div className="row">
                    {Object.entries(options).map(([k, v]) => (
                      <button
                        key={k}
                        aria-pressed={a.checks[j] === k}
                        onClick={() => {
                          a.checks[j] = a.checks[j] === k ? null : (k as Check);
                          T([...takes]);
                        }}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </section>
              ))}
              {hint >= 0 && (
                <h3>
                  {hint === 0 ? (
                    "하고 싶은 말을 한 문장으로 시작해요"
                  ) : (
                    <>
                      <Art id="hero4" />
                      {["", "왜?", "정말?", "그래서?"][hint]}
                    </>
                  )}
                </h3>
              )}
              <details>
                <summary>보호자 도움말</summary>까닭은 “수박을 먹을 수 있기
                때문이에요.” 사실은 “지난여름에 수박을 일곱 번 먹었어요.”처럼
                확인하고 까닭과 연결해요.
              </details>
              {!idx && (
                <button className="primary" onClick={() => prepare(1)}>
                  같은 질문으로 다시 말하기
                </button>
              )}
              <button onClick={() => change("compare")}>
                {idx ? "비교하기" : "한 번만 하고 끝내기"}
              </button>
            </>
          )}
        </>
      )}
      {phase === "compare" && (
        <>
          <h2>{question(q)}</h2>
          <Compare takes={takes} />
          {idx === 1 && <h3>두 번째 말에 새로 들어간 이야기가 있나요?</h3>}
          <p>{privacy}</p>
          {memory && <p>이번에만 사용 중이에요.</p>}
          <button disabled={busy} onClick={() => end(1)}>
            기록만 저장
          </button>
          {takes.some((t) => t.blob) && (
            <button disabled={busy} onClick={() => end(2)}>
              녹음도 함께 저장
            </button>
          )}
          <button disabled={busy} onClick={() => end(0)}>
            저장하지 않고 끝내기
          </button>
        </>
      )}
      {["saved", "done"].includes(phase) && (
        <>
          <h2>{phase === "saved" ? "저장 완료" : "말하기를 마쳤어요"}</h2>
          {finish ? (
            <button className="primary" onClick={finish}>
              하이파이브로 계속
            </button>
          ) : (
            <>
              {!!day && (
                <button onClick={() => go("course")}>코스로 복귀</button>
              )}
              <button onClick={() => go("play")}>다른 놀이</button>
              <button onClick={() => go("product")}>
                보호자와 책 구경하기
              </button>
            </>
          )}
        </>
      )}
    </>
  );
}
