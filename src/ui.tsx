import { useState, useEffect } from "react";
import data from "../data/assets.json";
import {
  progress as p,
  put,
  keyFor,
  deep,
  num,
  other,
  question,
  type Take,
} from "./core";
export const go = (path = "") => {
  location.hash = "/" + path;
  scrollTo(0, 0);
};
export const destination = (n: number) =>
  n === 1 ? "talk?day=1" : "guide/" + (n - 1) + "?day=" + n;
export function complete(day: number) {
  if (day && !p.course.done.includes(day)) {
    p.course.done.push(day);
    void put("course");
  }
}
export function Art({ id }: { id: string }) {
  const [fail, F] = useState(false),
    a = data.find((x) => x.id === id)!;
  return fail ? (
    <span
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") F(false);
      }}
      onClick={() => F(false)}
    >
      {a.alt} · 다시 불러오기
    </span>
  ) : (
    <img
      loading={id.startsWith("hero") ? "eager" : "lazy"}
      src={"./art/" + id + ".webp"}
      width={a.width}
      height={a.height}
      alt={a.alt}
      onError={() => F(true)}
    />
  );
}
export function Hand() {
  return (
    <details open>
      <summary>오른손 가이드</summary>
      <button
        className="hand"
        onClick={(e) => e.currentTarget.classList.toggle("large")}
      >
        <Art id="hand" />
        확대 / 축소
      </button>
      <p>
        엄지로 검지 ① 주장, 중지 ② 근거, 약지 ③ 증명을 짚고 다시 검지 ①로
        마쳐요.
      </p>
    </details>
  );
}
export function Picker({
  q,
  set,
  locked = false,
  draw = true,
  drawn,
  manual = false,
}: {
  q: string;
  set: (q: string) => void;
  locked?: boolean;
  draw?: boolean;
  drawn?: () => void;
  manual?: boolean;
}) {
  return (
    <section>
      <b>
        질문 {num(q)} · {deep(q) ? "깊은" : "쉬운"} 질문
      </b>
      <h2>{question(q)}</h2>
      {!locked && (
        <>
          <div className="row">
            {["쉬운 질문", "깊은 질문"].map((v, i) => (
              <button
                key={v}
                aria-pressed={+deep(q) === i}
                onClick={() => set(keyFor(num(q), !!i))}
              >
                {v}
              </button>
            ))}
          </div>
          {manual && (
            <label>
              실물 번호{" "}
              <select
                value={num(q)}
                onChange={(e) => set(keyFor(+e.target.value, deep(q)))}
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i}>{i + 1}</option>
                ))}
              </select>
            </label>
          )}
          {draw && (
            <button
              onClick={() => {
                set(other(q));
                drawn?.();
              }}
            >
              {drawn ? "다시 추첨 (1회)" : "다른 질문"}
            </button>
          )}
        </>
      )}
    </section>
  );
}
export const labels = [
  "① 내 생각",
  "② 그렇게 생각한 까닭",
  "③ 실제로 확인할 수 있는 일",
  "① 처음 말을 다르게 마무리하기",
];
export const options = {
  yes: "있어요",
  retry: "더 해 볼래요",
  unsure: "모르겠어요",
};
export function Player({ blob }: { blob: Blob }) {
  const [url, U] = useState(""),
    [bad, B] = useState(false);
  useEffect(() => {
    const u = URL.createObjectURL(blob);
    U(u);
    B(false);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return bad ? (
    <p>녹음을 들을 수 없어요. 함께 떠올려 보세요.</p>
  ) : url ? (
    <audio
      controls
      src={url}
      onError={() => B(true)}
      onPlay={(e) =>
        document.querySelectorAll("audio").forEach((a) => {
          if (a !== e.currentTarget) a.pause();
        })
      }
    />
  ) : null;
}
export function Compare({ takes }: { takes: Take[] }) {
  return (
    <div className="compare">
      {takes.map((a, i) => (
        <section key={i}>
          <b>
            {i ? "다시" : "처음"} 한 말{a.blob ? " 듣기" : " · 녹음 없음"}
          </b>
          {a.blob && <Player blob={a.blob} />}{" "}
          {a.checks.map((c, j) => (
            <p key={j}>
              {labels[j]}
              <br />
              <strong>{c ? options[c] : "미선택"}</strong>
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}
