import { count } from "./events";
import { useState } from "react";
import c from "../data/content.json";
import assets from "../data/assets.json";
import {
  progress as p,
  today,
  put,
  roles,
  sessionQ,
  other,
  keyFor,
  question,
} from "./core";
import { Art, Hand, Picker, go, complete } from "./ui";
import { Talk } from "./Talk";
import { omit, relay } from "../rules.mjs";
export const titles = [
  "분류",
  "생각과 사실",
  "그림과 규칙",
  "귀로 찾기",
  "말 잇기",
  "내 경험",
  "하이파이브",
];
const chain = [
  "①",
  "왜?",
  "②",
  "정말?",
  "③③",
  "왜?",
  "②",
  "정말?",
  "③③",
  "그래서?",
  "①",
];
export function Guide({
  stage: n,
  day,
  resume,
}: {
  stage: number;
  day: number;
  resume: boolean;
}) {
  const g = p.guide,
    s = c.stages[n - 1],
    restore =
      (resume || (!!day && !p.course.done.includes(day))) &&
      g.stage === n &&
      g.step <= 14;
  const [face, F] = useState(restore ? g.face : 0),
    [step, S] = useState(
      restore
        ? n === 6 || n === 7
          ? Math.min(1, g.step)
          : n === 4 && g.step >= 3
            ? 2
            : g.step
        : 0,
    ),
    [people, L] = useState(restore ? g.players : 1),
    [checked, C] = useState<string[]>([]),
    [missing, M] = useState(0),
    [solo, A] = useState(false),
    [topic, T] = useState(""),
    [drawn, D] = useState(false),
    [vote, V] = useState("");
  const original = day === 8 ? p.course.questionKey || sessionQ : "";
  const [showCards, ShowCards] = useState(false);
  const [pair, Pair] = useState(0);
  const [q, Q] = useState(
    () =>
      original ||
      (n === 6 ? keyFor(1 + Math.floor(Math.random() * 12)) : today()),
  );
  const alt = face === 2,
    theme = n === 6 && face === 1,
    title = alt ? "줄넘기" : s.faces[face],
    answer = alt ? 112 : s.answer[face];
  const cards = [
    [],
    [
      "첫째 덱 갈색 발자국 그림 16장",
      face ? "다니는 곳 이름표 4장" : "움직이는 방법 이름표 4장",
      face ? "바퀴 수 이름표 4장" : "다리 수 이름표 4장",
    ],
    ["둘째 덱 " + title + " 10장", "첫째 덱 균형체크 1장"],
    ["둘째 덱 그림 8장", "문장 10장"],
    ["둘째 덱 " + title + " 10장"],
    ["둘째 덱 " + title + " 10장", "역할 4장", "삼장법사 질문 1장"],
    theme
      ? ["주제 5장", "번호 3장"]
      : ["질문 12장", "번호 3장", "균형체크", "삼장법사 질문"],
    ["선택한 질문", "번호 3장", "손 그림"],
  ][n];
  const steps = [
    [],
    s.steps,
    s.steps,
    [
      s.steps[0],
      "문장 10장에서 함정 2장을 빼요.",
      "8문장을 ①②③③②③③① 순으로 놓아요.",
      s.steps[2],
      s.steps[3],
    ],
    [
      s.steps[0],
      "읽는 사람만 보기",
      "화면을 가렸어요. 하나, 둘, 셋! 빠진 번호에 손가락으로 투표해요.",
      "빠진 번호를 공개해요.",
      "빠진 마디를 채워 읽어요.",
      people === 1 ? "내 말을 보완해요." : "왼쪽 사람과 교대해요.",
    ],
    [s.steps[1], ...chain, s.steps[3]],
    theme
      ? [
          "카드 한 장의 두 주제 중 하나를 골라요.",
          "번호 하나를 몰래 빼요.",
          "열까지 세고 남은 번호로 말해요.",
          "듣는 사람이 빠진 번호를 맞혀요.",
          "빠진 번호를 넣어 다시 말해요.",
        ]
      : [
          "실물 번호를 고르거나 추첨된 질문을 써요.",
          s.steps[0],
          s.steps[1],
          s.steps[3],
          "③은 확인할 수 있는 사실인가요? 투표해요.",
        ],
    [
      s.steps[0],
      s.steps[1],
      "30초 신호 뒤에도 하던 말을 마저 해요.",
      people === 1 ? "박수 한 번!" : "하이파이브! 다음 사람에게 건네요.",
      "용기 · 배려 · 정직을 함께 읽어요.",
    ],
  ][n];
  const last = steps.length,
    done = step > last,
    action = steps[step - 1],
    role = ["①", "②", "③③"].indexOf(action),
    person = c.roles[role < 0 ? 3 : role];
  function move(i: number, f = face, l = people) {
    Object.assign(g, { stage: n, face: f, step: i, players: l });
    void put("guide");
    S(i);
    F(f);
    L(l);
    A(false);
    if (!i) {
      C([]);
      M(0);
      T("");
      V("");
      D(false);
    }
    scrollTo(0, 0);
  }
  const exit = () => go(day ? "course" : "guide");
  if (solo || (n === 7 && step === 3))
    return (
      <Talk
        initial={q}
        day={day}
        solo={solo}
        finish={() => move(step + 1)}
        exit={exit}
      />
    );
  return (
    <>
      <div className="bar">
        <b>
          {n}장 · {titles[n - 1]}
        </b>
        <button onClick={exit}>나가기</button>
      </div>
      {step === 0 ? (
        <>
          <h2>
            {title} · {n === 7 ? "91~92" : alt ? 39 : s.pages[face]}쪽
          </h2>
          <small>
            약 {s.minutes}분 {s.count && " · 총 " + s.count + "장"}
            {n === 1 && " · 첫날은 동물만 해도 좋아요."}
          </small>
          <div className="stage">
            <Art id={"stage" + n} />
          </div>
          {[4, 5].includes(n) && (
            <button onClick={() => move(0, alt ? 0 : 2)}>
              {alt ? "기본 카드" : "초등 대체 · 줄넘기 39쪽"}
            </button>
          )}
          {n === 6 && (
            <button onClick={() => move(0, 1 - face)}>
              {theme ? "질문 놀이 81쪽" : "별도 주제 놀이 84쪽"}
            </button>
          )}
          <h3>몇 명인가요?</h3>
          <div className="row">
            {[1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                aria-pressed={people === i}
                onClick={() => move(0, face, i)}
              >
                {i}
                {i === 5 ? "+" : ""}
              </button>
            ))}
          </div>
          {n === 5 && <p>{roles[people - 1]}</p>}
          <h3>준비물 체크</h3>
          {cards.map((x) => (
            <label key={x}>
              <input
                type="checkbox"
                checked={checked.includes(x)}
                onChange={() =>
                  C(
                    checked.includes(x)
                      ? checked.filter((a) => a !== x)
                      : [...checked, x],
                  )
                }
              />
              {x}
            </label>
          ))}
          {n === 1 && (
            <details onToggle={(e) => ShowCards(e.currentTarget.open)}>
              <summary>그림 16장 확인</summary>
              <div className="grid">
                {showCards &&
                  assets
                    .filter((a) => a.id.startsWith(face ? "vehicle" : "animal"))
                    .map((a) => (
                      <div key={a.id}>
                        <Art id={a.id} />
                        {a.alt}
                      </div>
                    ))}
              </div>
            </details>
          )}
          <button
            className="primary"
            onClick={() => {
              count("guide_start");
              move(1);
            }}
          >
            놀이 시작
          </button>
        </>
      ) : done ? (
        <section>
          <h2>함께 해냈어요</h2>
          {answer && (
            <p>
              책 {answer}쪽{n === 1 ? "부터" : ""}에서 모범을 확인해요. 내
              생각은 달라도 좋아요.
            </p>
          )}
          {n <= 5 && !alt && (
            <button onClick={() => move(0, 1 - face)}>
              같은 묶음 뒤집기 · {s.faces[1 - face]}
            </button>
          )}
          <button onClick={() => move(0)}>다시 하기</button>
          {day ? (
            <button onClick={exit}>코스로 복귀</button>
          ) : (
            n < 7 && (
              <button onClick={() => go("guide/" + (n + 1))}>다음 장</button>
            )
          )}
          {n === 7 && <button onClick={() => go("history")}>기록 비교</button>}
          <button onClick={exit}>목록</button>
        </section>
      ) : (
        <>
          <progress max={last} value={step} />
          <small>
            {title} · {step} / {last}
          </small>
          <section>
            <h2>{action}</h2>
            {n === 1 && step === 3 && (
              <p>
                {face ? "다니는 곳과 바퀴 수" : "움직이는 방법과 다리 수"}로
                나누면 어떻게 달라지나요?
              </p>
            )}
            {n === 2 && (
              <>
                {step === 3 &&
                  [1, 2, 4, 1].map((v, i) => (
                    <div key={i} className="slots">
                      {Array.from({ length: v }, (_, j) => (
                        <span key={j}>{"①②③①"[i]}</span>
                      ))}
                    </div>
                  ))}
                <details>
                  <summary>생각</summary>① 주장과 ② 근거는 내 생각이에요.
                </details>
                <details>
                  <summary>사실</summary>③ 증명은 근거를 받치는 확인 가능한
                  일이에요. 관련성도 살펴요.
                </details>
              </>
            )}
            {n === 3 && (
              <details>
                <summary>진행자 도움말</summary>이 그림에서 확인한 것인가요?
              </details>
            )}
            {n === 4 && step === 2 && (
              <>
                <p>한 번호를 모두 생략하고 나머지만 읽어요.</p>
                <div className="row">
                  {[1, 2, 3].map((i) => (
                    <button
                      key={i}
                      aria-pressed={i === missing}
                      onClick={() => M(i)}
                    >
                      {"①②③"[i - 1]}
                    </button>
                  ))}
                </div>
                {!!missing && (
                  <>
                    <p>
                      {omit(relay, missing)
                        .map((i: number) => "①②③"[i - 1])
                        .join(" ")}
                    </p>
                    {people === 1 && (
                      <button onClick={() => A(true)}>
                        혼자 녹음하고 듣기
                      </button>
                    )}
                  </>
                )}
              </>
            )}
            {n === 4 && step === 4 && (
              <h2>
                {missing
                  ? "①②③"[missing - 1] + " 모두 생략"
                  : "읽는 사람에게 확인해요."}
              </h2>
            )}
            {n === 5 && (
              <>
                <p>{roles[people - 1]}</p>
                {step > 1 && step < last && (
                  <div className={"person r" + (role + 1)}>
                    <Art id={person[0]} />
                    {person.slice(1).join(" · ")}
                  </div>
                )}
              </>
            )}
            {n === 6 &&
              theme &&
              (step === 1 ? (
                <>
                  주제카드 번호
                  <div className="row">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <button
                        key={i}
                        aria-pressed={pair === i}
                        onClick={() => {
                          Pair(i);
                          T("");
                        }}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                  {c.topics.slice(pair * 2, pair * 2 + 2).map((x) => (
                    <button
                      key={x}
                      aria-pressed={topic === x}
                      onClick={() => T(x)}
                    >
                      {x}
                    </button>
                  ))}
                </>
              ) : (
                <p>{topic || "고른 주제카드를 확인해요."}</p>
              ))}
            {n === 6 &&
              !theme &&
              (step === 1 ? (
                <Picker
                  q={q}
                  set={Q}
                  manual
                  draw={!drawn}
                  drawn={() => D(true)}
                />
              ) : (
                <>
                  <p>{question(q)}</p>
                  {step === 3 && (
                    <details>
                      <summary>막힐 때만 묻기</summary>② 왜?　③ 정말?
                    </details>
                  )}
                  {step === 5 &&
                    ["확인할 수 있어요", "더 확인해요"].map((x) => (
                      <button
                        key={x}
                        aria-pressed={vote === x}
                        onClick={() => V(x)}
                      >
                        {x}
                      </button>
                    ))}
                </>
              ))}
            {n === 7 && step === 1 && (
              <>
                <Picker
                  q={q}
                  set={Q}
                  manual
                  locked={!!original && q === original}
                />
                {original && (
                  <button
                    onClick={() => Q(q === original ? other(q) : original)}
                  >
                    {q === original
                      ? "추가로 낯선 질문 선택"
                      : "1일차 질문으로"}
                  </button>
                )}
              </>
            )}
            {n === 7 && step === 2 && (
              <>
                <p>
                  {people === 1
                    ? "혼자 타이머를 켜요."
                    : people === 2
                      ? "듣는 사람이 시간을 맡아요."
                      : "오른쪽 사람이 시간을 맡아요."}
                </p>
                <Hand />
              </>
            )}
            {n === 7 && step === 4 && (
              <button onClick={() => move(1)}>다음 사람 말하기</button>
            )}
          </section>
          {step === last && (
            <p>
              {
                [
                  "",
                  "어떤 기준으로 나눴나요?",
                  "사실이 근거와 이어지나요?",
                  "그림에서 확인했나요?",
                  "모두 채웠나요?",
                  "두 근거에 증명이 각각 두 개 있나요?",
                  "빠뜨린 말은 없나요?",
                  "마지막에 ①로 돌아왔나요?",
                ][n]
              }
            </p>
          )}
          <div className="row">
            <button onClick={() => move(n === 7 && step === 4 ? 2 : step - 1)}>
              이전
            </button>
            <button
              className="primary"
              disabled={
                (n === 4 && step === 2 && !missing) ||
                (theme && step === 1 && !topic)
              }
              onClick={() => {
                if (step === last) {
                  count("guide_finish");
                  complete(day);
                }
                move(step + 1);
              }}
            >
              {step === last
                ? "마치기"
                : n === 4 && step === 2
                  ? "화면 가리기"
                  : n === 4 && step === 3
                    ? "공개"
                    : "다음"}
            </button>
          </div>
        </>
      )}
    </>
  );
}
