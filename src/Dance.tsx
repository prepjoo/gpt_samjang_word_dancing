import { useState } from "react";
import { Art, go } from "./ui";
import {
  scenes,
  slots,
  mission,
  shuffle,
  sentences,
  checkWord,
} from "./dancing";
import { Layers, ChevronRight, Undo2 } from "lucide-react";
import "./dance.css";

export function DanceLinks() {
  return (
    <div className="danceLinks">
      {["이미지댄싱", "워드댄싱"].map((v, i) => (
        <button key={v} onClick={() => go(i ? "word" : "image")}>
          <Art id={i ? "hero1" : "animal14"} />
          <span>
            {v}
            <small>{i ? "말 카드 맞추기" : "그림 카드 묶기"}</small>
          </span>
        </button>
      ))}
    </div>
  );
}
const empty = () => Array<number>(8).fill(-1);
export function Dance({ image }: { image: boolean }) {
  const [scene, setScene] = useState(0),
    [turn, reset] = useState(0);
  return (
    <Round
      key={scene + "-" + turn}
      image={image}
      scene={scene}
      choose={(n) => {
        setScene(n);
        reset(turn + 1);
        scrollTo(0, 0);
      }}
    />
  );
}
function Round({
  scene,
  image,
  choose,
}: {
  scene: number;
  image: boolean;
  choose: (n: number) => void;
}) {
  const { cards, groups, noun } = mission(scene);
  const [phase, setPhase] = useState(image ? "image" : "word");
  const [pool] = useState(() => shuffle([0, 1, 2, 3]));
  const [order] = useState(() =>
    shuffle(Array.from({ length: 10 }, (_, i) => i)),
  );
  const [pos, setPos] = useState([-1, -1, -1, -1]),
    [pick, select] = useState(-1);
  const [past, store] = useState([empty()]),
    [note, say] = useState(""),
    [reading, read] = useState(0);
  const [own, write] = useState(false),
    [draft, edit] = useState(Array<string>(8).fill(""));
  const board = past[past.length - 1],
    active = board.indexOf(-1),
    words = sentences(scene);
  const lines = own ? draft : board.map((id) => words[id]);
  const ready = pos.every((g, i) => g === cards[i].side);
  const [links, link] = useState<Record<number, number>>({});
  const [writing, setWriting] = useState(0);
  const current = own ? writing : active;
  function change(s: string) {
    say("");
    setPhase(s);
    scrollTo(0, 0);
  }
  function place(i: number, g: number) {
    if (!cards[i]) return;
    if (g >= 0 && cards[i].side !== g) {
      say(
        cards[i].name + " · " + cards[i].fact + " 다른 묶음과도 비교해 봐요.",
      );
      select(i);
      return;
    }
    const copy = pos.slice();
    copy[i] = g;
    setPos(copy);
    select(-1);
    say("");
  }
  function put(id: number) {
    if (!Number.isInteger(id)) return;
    if (active < 0 || board.includes(id)) return;
    const feedback = checkWord(board, active, id);
    if (feedback) {
      say(feedback);
      document.querySelector(".target")?.scrollIntoView({ block: "center" });
      return;
    }
    const next = board.slice();
    next[active] = id;
    store([...past, next]);
    say("");
    scrollTo(0, 0);
  }
  function previous() {
    store(past.slice(0, -1));
    say("");
    scrollTo(0, 0);
  }
  const topic = (
    <select
      aria-label="카드 묶음"
      value={scene}
      onChange={(e) => choose(+e.target.value)}
    >
      {scenes.map((_, i) => {
        const m = mission(i);
        return (
          <option key={i} value={i}>
            {m.noun} {(i % 4) + 1} · {m.cards.map((x) => x.name).join(" / ")}
          </option>
        );
      })}
    </select>
  );
  const front = (i: number) => (
    <>
      <Art id={cards[i].id} />
      <span>{cards[i].name}</span>
    </>
  );
  const smallCards = (
    <div className="miniCards">
      {cards.map((x, i) => (
        <div key={i}>{front(i)}</div>
      ))}
    </div>
  );
  function role(i: number) {
    const s = slots[i];
    return (
      <div className={"speaker tone" + s.n}>
        <Art id={"hero" + s.n} />
        <div>
          <b>
            {s.label} · {s.role}
          </b>
          <div>{s.hint}</div>
        </div>
        {s.cue && <strong>{s.cue}</strong>}
      </div>
    );
  }
  function tree() {
    const block = (i: number) => (
      <div className={"piece tone" + slots[i].n} key={i}>
        <b>{slots[i].label}</b>
        {[2, 3, 5, 6].includes(i) && (!own || links[i] !== undefined) && (
          <Art id={cards[own ? links[i] : [2, 3, 5, 6].indexOf(board[i])].id} />
        )}
        {lines[i]}
      </div>
    );
    return (
      <div className="tree">
        {block(0)}
        <div className="branches">
          {[1, 4].map((i) => (
            <div key={i}>
              {block(i)}
              {block(i + 1)}
              {block(i + 2)}
            </div>
          ))}
        </div>
        {block(7)}
      </div>
    );
  }
  const title = phase === "image" ? "이미지댄싱" : "워드댄싱";
  return (
    <div className="studio">
      <div className="bar">
        <b>
          <Layers />
          {title}
        </b>
        <button onClick={() => go()}>나가기</button>
      </div>
      {phase === "image" ? (
        <>
          {topic}
          <h2>
            {scene === 3 ? "어디에서 볼 수 있나요?" : "어떻게 움직일까요?"}
          </h2>
          <p>그림 한 장을 누르고 알맞은 묶음을 눌러요. 끌어서 놓아도 좋아요.</p>
          <div className="pictures">
            {pool.map((i) =>
              pos[i] === -1 ? (
                <button
                  key={i}
                  className="picture"
                  aria-label={cards[i].name}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", String(i));
                    select(i);
                  }}
                  aria-pressed={pick === i}
                  onClick={() => {
                    select(i === pick ? -1 : i);
                    say("");
                  }}
                >
                  {front(i)}
                </button>
              ) : null,
            )}
          </div>
          <div className="note" role="status">
            {note ||
              (ready
                ? "네 장을 모두 나눴어요. 두 묶음의 차이를 말해 볼까요?"
                : pick === -1
                  ? pos.filter((x) => x >= 0).length + " / 4장 놓았어요"
                  : cards[pick].name + " 카드를 어디에 놓을까요?")}
          </div>
          <div className="trays">
            {groups.map((text, g) => (
              <div
                className="tray"
                key={g}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData("text/plain");
                  if (id) place(+id, g);
                }}
              >
                <button
                  className="groupTitle"
                  onClick={() =>
                    pick < 0
                      ? say("위에서 그림을 먼저 골라요.")
                      : place(pick, g)
                  }
                >
                  {text} {noun}
                </button>
                <div className="pair">
                  {cards.map((c, i) =>
                    pos[i] === g ? (
                      <button
                        key={i}
                        aria-label={c.name + " 되돌리기"}
                        onClick={() => place(i, -1)}
                      >
                        {front(i)}
                      </button>
                    ) : null,
                  )}
                  {Array.from(
                    { length: 2 - pos.filter((v) => v === g).length },
                    (_, i) => (
                      <button
                        className="vacant"
                        key={"v" + i}
                        aria-label={text + " 빈자리"}
                        onClick={() =>
                          pick < 0 ? say("먼저 그림을 골라요.") : place(pick, g)
                        }
                      >
                        ＋
                      </button>
                    ),
                  )}
                </div>
              </div>
            ))}
          </div>
          <small>
            놓은 카드를 다시 누르면 위로 돌아와요. 오늘의 기준 외에 또 어떤
            기준이 있을까요?
          </small>
          {ready && (
            <button className="primary" onClick={() => change("word")}>
              이 그림으로 워드댄싱 <ChevronRight />
            </button>
          )}
          <button onClick={() => choose((scene + 1) % scenes.length)}>
            다른 그림으로 놀기
          </button>
          <button onClick={() => go("play/1")}>
            내 기준으로 자유롭게 분류하기
          </button>
        </>
      ) : phase === "word" ? (
        <>
          {!image && active === 0 && !own && topic}
          <div className="bar">
            <strong>삼지작법 · 앱 연습</strong>
            <button
              onClick={() => {
                write(!own);
                say("");
              }}
            >
              {own ? "예시 카드 맞추기" : "내 문장으로 만들기"}
            </button>
          </div>
          {current >= 0 && (
            <>
              <div className="steps">
                {slots.map((s, i) => (
                  <span
                    className={"tone" + s.n}
                    key={i}
                    aria-current={i === current ? "step" : undefined}
                  >
                    {i < current ? "✓" : ["", "①", "②", "③"][s.n]}
                  </span>
                ))}
              </div>
              {role(current)}
              {current === 0 ? (
                smallCards
              ) : (
                <div className="prior">
                  {current === 7
                    ? "처음 주장"
                    : slots[current].n === 3
                      ? "이 근거를 증명해요"
                      : "내 주장"}{" "}
                  · {lines[slots[current].n === 3 ? (current < 4 ? 1 : 4) : 0]}
                </div>
              )}
              {own ? (
                <>
                  <p>
                    {slots[current].n === 3
                      ? "그림을 보고 확인할 수 있는 사실을 써요."
                      : "나만의 말 카드를 써요. 이 화면을 나가면 지워져요."}
                  </p>
                  {current > 0 &&
                    (slots[current].n === 3 ? (
                      <>
                        <small>
                          이 증명과 연결할 그림을 누르세요. 한 번 더 누르면
                          해제돼요.
                        </small>
                        <div className="pictures">
                          {cards.map((card, i) => (
                            <button
                              className="picture"
                              key={card.id}
                              aria-pressed={links[current] === i}
                              onClick={() => {
                                const next = { ...links };
                                if (next[current] === i) delete next[current];
                                else next[current] = i;
                                link(next);
                              }}
                            >
                              {front(i)}
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      smallCards
                    ))}
                  <textarea
                    aria-label="내 말 카드"
                    maxLength={200}
                    value={draft[current]}
                    onChange={(e) => {
                      const copy = draft.slice();
                      copy[current] = e.target.value;
                      edit(copy);
                    }}
                  />
                  <div className="row">
                    <button
                      disabled={!current}
                      onClick={() => setWriting(current - 1)}
                    >
                      이전
                    </button>
                    <button
                      className="primary"
                      disabled={!draft[current].trim()}
                      onClick={() => {
                        setWriting(current + 1 === 8 ? -1 : current + 1);
                        scrollTo(0, 0);
                      }}
                    >
                      카드 놓기
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div
                    className="target"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const v = e.dataTransfer.getData("text/plain");
                      if (v) put(+v);
                    }}
                  >
                    {active + 1} / 8 · {slots[active].label} 카드를 누르거나
                    여기 놓아요
                  </div>
                  {note && (
                    <div role="status" className="note">
                      {note}
                    </div>
                  )}
                  <div className="handCards">
                    {order
                      .filter((id) => !board.includes(id))
                      .map((id) => (
                        <button
                          key={id}
                          draggable
                          onDragStart={(e) =>
                            e.dataTransfer.setData("text/plain", String(id))
                          }
                          onClick={() => put(id)}
                        >
                          {words[id]}
                        </button>
                      ))}
                  </div>
                  <small>열 장 중 함정 두 장은 남겨 두세요.</small>
                </>
              )}
            </>
          )}
          {current === -1 && (
            <>
              <h2>내 말의 구조가 완성됐어요</h2>
              <p>
                ①은 내 생각, ②는 까닭이에요. ③이 실제로 확인할 수 있는 일이고
                위의 까닭과 이어지는지 살펴봐요.
              </p>
              <button
                className="primary"
                onClick={() => {
                  read(0);
                  change("read");
                }}
              >
                카드 따라 말하기
              </button>
              {tree()}
              {own ? (
                <button onClick={() => setWriting(0)}>내 카드 고치기</button>
              ) : (
                <details>
                  <summary>남은 두 장은 왜 함정일까요?</summary>
                  {[8, 9].map((i) => (
                    <p key={i}>
                      <b>{words[i]}</b>
                      <br />
                      {checkWord(board, 0, i)}
                    </p>
                  ))}
                </details>
              )}
            </>
          )}
          {!own && past.length > 1 && (
            <>
              <button onClick={previous}>
                <Undo2 />한 장 되돌리기
              </button>
              {active >= 0 && (
                <details>
                  <summary>지금까지 놓은 카드</summary>
                  {lines.slice(0, active).map((l, i) => (
                    <p key={i}>
                      {slots[i].label} · {l}
                    </p>
                  ))}
                </details>
              )}
            </>
          )}
          {image && (
            <button onClick={() => change("image")}>그림 묶음 다시 보기</button>
          )}
        </>
      ) : phase === "read" ? (
        <>
          <small>소리 내어 읽어요 · {reading + 1} / 8</small>
          {role(reading)}
          {slots[reading].cue && (
            <div className="master">
              <Art id="hero4" />
              <b>{slots[reading].cue}</b>
            </div>
          )}
          <section className={"speech tone" + slots[reading].n}>
            <h2>{lines[reading]}</h2>
          </section>
          <div className="row">
            <button
              onClick={() => (reading ? read(reading - 1) : change("word"))}
            >
              이전
            </button>
            <button
              className="primary"
              onClick={() =>
                reading === 7 ? change("end") : read(reading + 1)
              }
            >
              {reading === 7 ? "마치기" : "다음 카드"}
            </button>
          </div>
        </>
      ) : (
        <>
          <h2>내 생각을 끝까지 말했어요!</h2>
          <p>용기 · 배려 · 정직</p>
          <button
            className="primary"
            onClick={() => choose((scene + 1) % scenes.length)}
          >
            다음 묶음으로 놀기
          </button>
          <button onClick={() => change("word")}>내 카드 다시 보기</button>
          <button onClick={() => go()}>홈으로</button>
          {tree()}
        </>
      )}
    </div>
  );
}
