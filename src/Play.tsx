import { useState } from "react";
import c from "../data/content.json";
import assets from "../data/assets.json";
import { Art, go } from "./ui";
export const games = ["그림 나누기", "함정 찾기", "빠진 마디"];
const name = (id: string) => assets.find((a) => a.id === id)!.alt;
export function Play({ game }: { game: number }) {
  const [round, R] = useState(0),
    [pick, P] = useState(-1),
    [reveal, V] = useState(false),
    [hidden, H] = useState(false),
    [done, D] = useState(false),
    [covered, Cover] = useState(false);
  function step(n: number) {
    R(n);
    P(-1);
    V(false);
    H(false);
    Cover(false);
    D(false);
    scrollTo(0, 0);
  }
  const t = c.traps[round],
    m = c.missing[round % 2],
    short = m.filter((_, i) => i !== round);
  return (
    <>
      <div className="bar">
        <button
          onClick={() =>
            done ? D(false) : round ? step(round - 1) : go("play")
          }
        >
          이전
        </button>
        <b>{games[game]}</b>
        <button onClick={() => go("play")}>종료</button>
      </div>
      {done ? (
        <section>
          <h2>책에서도 이어 보세요</h2>
          {["1장 20·25쪽", "2장 32·39쪽과 3장 44·52쪽", "4장 59·63쪽"][game]}
          <button onClick={() => step(0)}>다시</button>
          <button onClick={() => go("play/" + (((game + 1) % 3) + 1))}>
            다음 놀이
          </button>
          <button onClick={() => go("talk")}>말하기</button>
          <button onClick={() => go()}>홈으로 종료</button>
        </section>
      ) : game === 0 ? (
        <Sort
          key={round}
          vehicle={!!round}
          next={() => (round ? D(true) : step(1))}
        />
      ) : (
        <>
          <b>{round + 1} / 3</b>
          {game === 2 && (
            <>
              <button
                onClick={() => {
                  Cover(hidden);
                  H(!hidden);
                  P(-1);
                  V(false);
                }}
              >
                {hidden ? "화면 가리기 · 상대에게 건네기" : "읽는 사람만 보기"}
              </button>
              {hidden ? (
                <section>
                  아래 두 문장만 읽어 주세요.
                  {short.map((s) => (
                    <p key={s}>{s}</p>
                  ))}
                </section>
              ) : covered ? (
                <h2>어떤 마디가 빠졌나요?</h2>
              ) : (
                <h2>{short.join(" ")}</h2>
              )}
            </>
          )}
          {!hidden && (
            <>
              {game === 1 && <h2>{t.prompt}</h2>}
              {(game === 1 ? t.choices : ["주장", "근거", "증명"]).map(
                (v, i) => (
                  <button
                    key={v}
                    aria-pressed={pick === i}
                    onClick={() => {
                      P(i);
                      V(false);
                    }}
                  >
                    {v}
                  </button>
                ),
              )}
              {pick >= 0 && (
                <>
                  <h3>
                    {game === 1
                      ? "어떤 말이 걸렸나요?"
                      : "빠진 문장을 직접 말해 보세요."}
                  </h3>
                  <button onClick={() => V(true)}>
                    {game === 1 ? "풀이 보기" : "전체 예시 보기"}
                  </button>
                </>
              )}
              {reveal && (
                <section>
                  {game === 1 ? (
                    <>
                      <b>{t.choices[t.index]}</b>
                      <p>{t.why}</p>사실인지, 주제와 이어지는지도 각각 살펴요.
                    </>
                  ) : (
                    m.map((v, i) => (
                      <p key={v}>
                        <b>
                          {["① 주장", "② 근거", "③ 증명"][i]}{" "}
                          {i === round ? "· 빠진 마디" : ""}
                        </b>
                        <br />
                        {v}
                      </p>
                    ))
                  )}
                  {pick !== (game === 1 ? t.index : round) && (
                    <button onClick={() => step(round)}>다시 골라 보기</button>
                  )}
                  <button
                    className="primary"
                    onClick={() => (round === 2 ? D(true) : step(round + 1))}
                  >
                    {round === 2 ? "마치기" : "다음 문제"}
                  </button>
                </section>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
function Sort({ vehicle, next }: { vehicle: boolean; next: () => void }) {
  const shuffle = () => {
    const a = c.animals.map(([id], i) =>
      vehicle ? "vehicle0" + (i + 1) : String(id),
    );
    for (let i = 5; i; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const [cards, C] = useState(shuffle),
    [groups, G] = useState(["묶음 A", "묶음 B", "묶음 C"]),
    [moves, M] = useState<Record<string, number>[]>([{}]),
    [selected, S] = useState(""),
    [example, E] = useState(0);
  const pos = moves.at(-1)!;
  function move(i: number, id = selected) {
    if (cards.includes(id)) {
      M([...moves, { ...pos, [id]: i }]);
      S("");
    }
  }
  const ready =
    Object.keys(pos).length === 6 && new Set(Object.values(pos)).size > 1;
  return (
    <>
      <h2>{vehicle ? "탈것" : "동물"}을 나눠 봐요</h2>
      <p>
        그림을 누른 다음 묶음을 누르거나 끌어서 놓아요.{" "}
        {vehicle &&
          "수상비행기는 물과 하늘 모두 다녀요. 여러 기준을 생각해 보세요."}
      </p>
      <div className="grid">
        {cards.map((id) => (
          <button
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/plain", id)}
            key={id}
            aria-pressed={selected === id}
            onClick={() => S(id)}
          >
            <Art id={id} />
            {name(id)}
            <small>{groups[pos[id]]}</small>
          </button>
        ))}
      </div>
      <div className="grid">
        {groups.map((v, i) => (
          <div key={i}>
            <button
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                move(i, e.dataTransfer.getData("text/plain"));
              }}
              onClick={() => move(i)}
            >
              {v}
              <small>
                {cards
                  .filter((id) => pos[id] === i)
                  .map(name)
                  .join(" · ")}
              </small>
            </button>
            <button
              onClick={() => {
                const n = prompt("이름 바꾸기", v)?.trim();
                if (n) G(groups.map((g, j) => (i === j ? n : g)));
              }}
            >
              이름 바꾸기
            </button>
          </div>
        ))}
      </div>
      <div className="row">
        <button
          onClick={() =>
            selected ? S("") : moves.length > 1 && M(moves.slice(0, -1))
          }
        >
          취소
        </button>
        <button
          onClick={() => {
            C(shuffle());
            M([{}]);
            S("");
            E(0);
          }}
        >
          다시 섞기
        </button>
      </div>
      {ready && (
        <section>
          <h2>무엇으로 나눴어?</h2>다른 기준도 좋아요.
          {!vehicle && (
            <>
              <button onClick={() => E(1)}>예시 보기</button>
              {!!example && (
                <>
                  <div className="row">
                    <button onClick={() => E(1)}>이동 방법</button>
                    <button onClick={() => E(2)}>다리 수</button>
                  </div>
                  {[0, 2, 4].map((i) => (
                    <p key={i}>
                      {c.animals[i][example]}
                      {example === 2 ? "개" : ""} ·{" "}
                      {c.animals
                        .slice(i, i + 2)
                        .map((a) => name(String(a[0])))
                        .join(", ")}
                    </p>
                  ))}
                  두 기준으로 나눠도 같은 묶음이 될 수 있어요.
                </>
              )}
            </>
          )}
          <button className="primary" onClick={next}>
            {vehicle ? "마치기" : "탈것으로 계속"}
          </button>
        </section>
      )}
    </>
  );
}
