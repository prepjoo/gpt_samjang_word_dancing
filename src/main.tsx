import { count } from "./events";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  Shapes,
  Layers,
  BookOpen,
  Settings,
  Mic,
  ArrowRight,
  ChevronRight,
  CalendarDays,
  BookHeart,
} from "lucide-react";
import c from "../data/content.json";
import s from "../data/settings.json";
import { validShop } from "../rules.mjs";
import {
  progress as p,
  put,
  init,
  memory,
  today,
  question,
  list,
  erase,
  reset,
  type Entry,
  deep,
  sessionQ,
} from "./core";
import { Art, go, destination, Compare } from "./ui";
import { Guide, titles } from "./Guide";
import { Talk, privacy } from "./Talk";
import { Play, games } from "./Play";
import "./style.css";
import { Dance, DanceLinks } from "./Dance";
function Home() {
  return (
    <>
      <div className="cover">
        <b>삼장법사의</b>
        <h1>워드댄싱</h1>
        <strong>왜?　정말?　그래서?</strong>
      </div>
      <div className="heroes">
        {c.roles.map(([id]) => (
          <Art key={id} id={id} />
        ))}
      </div>
      <DanceLinks />
      <section className="daily">
        <b>오늘의 질문</b>
        <h2>{question(today())}</h2>
        <button className="primary" onClick={() => go("talk")}>
          <Mic />
          30초 말해 보기
          <ArrowRight />
        </button>
        <button onClick={() => go("guide")}>
          <Layers />
          책과 카드가 있어요
        </button>
      </section>
      {p.guide.stage > 0 && (
        <button onClick={() => go("guide/" + p.guide.stage + "?resume=1")}>
          {p.guide.stage}장 이어하기 <ChevronRight />
        </button>
      )}
      <h3>어떤 생각을 했니?</h3>
      <button className="link" onClick={() => go("course")}>
        <CalendarDays />
        8일 도전 · {p.course.done.length}/8
        <ChevronRight />
      </button>
      <button className="link" onClick={() => go("product")}>
        <BookHeart />책 소개
        <ChevronRight />
      </button>
    </>
  );
}
function History() {
  const [rows, R] = useState<Entry[]>([]),
    [id, I] = useState(""),
    [second, J] = useState(""),
    [error, E] = useState("");
  function load() {
    list()
      .then(R)
      .catch(() => E("저장소를 열 수 없어요. 브라우저 설정을 확인해 주세요."));
  }
  useEffect(load, []);
  async function remove(e: Entry, only: boolean) {
    if (
      !confirm(
        only
          ? "이 기록의 녹음 " +
              e.attempts.filter((a) => a.blob).length +
              "개를 삭제할까요?"
          : "이 기록 1건과 연결된 녹음을 삭제할까요?",
      )
    )
      return;
    try {
      await erase(e, only);
      I("");
      J("");
      load();
    } catch {
      E("삭제하지 못했어요. 다시 시도해 주세요.");
    }
  }
  const a = rows.find((e) => e.id === id),
    b = rows.find((e) => e.id === second);
  const date = (e: Entry) => new Date(e.createdAt).toLocaleString("ko-KR");
  const matches = rows.filter(
    (e) => e !== a && e.questionKey === a?.questionKey,
  );
  return (
    <>
      <h2>성장 기록</h2>
      {error ||
        (!rows.length && <p>아직 기록이 없어요. 오늘의 질문으로 시작해요.</p>)}
      {a ? (
        <>
          <button
            onClick={() => {
              I("");
              J("");
            }}
          >
            전체 기록
          </button>
          <h3>{a.questionText}</h3>
          {[a, b].map(
            (e) =>
              e && (
                <div key={e.id}>
                  <small>{date(e)}</small>
                  <Compare takes={e.attempts} />
                </div>
              ),
          )}
          {matches.length ? (
            <label>
              날짜 비교
              <select value={second} onChange={(e) => J(e.target.value)}>
                <option value="">같은 질문 선택</option>
                {matches.map((e) => (
                  <option key={e.id} value={e.id}>
                    {date(e)}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p>이번 말만 돌아보기</p>
          )}
          <button onClick={() => go("talk?q=" + a.questionKey)}>
            같은 질문 다시
          </button>
          {a.attempts.some((t) => t.blob) && (
            <button onClick={() => remove(a, true)}>녹음만 삭제</button>
          )}
          <button onClick={() => remove(a, false)}>기록 삭제</button>
        </>
      ) : (
        rows.map((e) => (
          <button className="entry" key={e.id} onClick={() => I(e.id)}>
            <small>
              {date(e)} · {deep(e.questionKey) ? "깊은" : "쉬운"} 질문
            </small>
            {e.questionText}
            <small>
              {e.attempts.length}회 ·{" "}
              {e.attempts.some((t) => t.blob) ? "녹음 있음" : "녹음 없음"} ·
              점검 {e.attempts.flatMap((t) => t.checks).filter(Boolean).length}
              개
            </small>
          </button>
        ))
      )}
      <button className="primary" onClick={() => go("talk")}>
        30초 말해 보기
      </button>
    </>
  );
}
function Course() {
  const { done, questionKey } = p.course;
  const next = Array.from({ length: 8 }, (_, i) => i + 1).find(
    (i) => !done.includes(i),
  );
  return (
    <>
      <h2>8일 도전</h2>
      <p>앱 추천 코스예요. 순서를 건너뛰거나 하루에 여러 번 해도 좋아요.</p>
      {next ? (
        <button className="primary" onClick={() => go(destination(next))}>
          오늘 할 일 · {next}일차 이어하기
        </button>
      ) : (
        <h3>여덟 번을 모두 마쳤어요!</h3>
      )}
      {(questionKey || sessionQ) && (
        <p>1일차 질문 · {question(questionKey || sessionQ)}</p>
      )}
      {["자유 말하기", ...titles].map((v, i) => (
        <button className="link" key={v} onClick={() => go(destination(i + 1))}>
          {i + 1}일　{v} {done.includes(i + 1) ? "✓ 완료" : ""}
          <ChevronRight />
        </button>
      ))}
      <button onClick={() => go("history")}>1일차와 8일차 기록 비교</button>
    </>
  );
}
function Product() {
  useEffect(() => count("product_view"), []);
  const [url, U] = useState(""),
    [title, T] = useState("");
  function link(value: string | null, label: string) {
    return value && validShop(value) ? (
      <button
        onClick={() => {
          if (!navigator.onLine) return alert("인터넷 연결을 확인해 주세요.");
          U(value);
          T(label);
        }}
      >
        {label}에서 보기
      </button>
    ) : label === "판매처" ? (
      <p>판매처 준비 중</p>
    ) : null;
  }
  const price = Number(s.priceKRW);
  return (
    <>
      <b>보호자용 · 초급판</b>
      <h2>{s.product}</h2>
      {s.author} 지음
      <section>
        카드북 1권 + 양면 카드 98장
        <br />
        일곱 가지 놀이 / 첫날 15분
        <p>
          예비 초등부터 중2까지, 글이 어려우면 어른이 읽어 주세요. 그림을 묶고
          까닭을 들은 뒤, 삼지토크로 생각을 이어 가요.
        </p>
        <details>
          <summary>두 덱 구성</summary>첫째 덱 50장 · 이미지 24, 역할 4, 삼장
          질문/손 1, 균형체크 1, 번호 3, 질문 12, 주제 5장
          <br />
          둘째 덱 48장 · 10 + 18 + 10 + 10장
        </details>
        <div className="stage">
          <Art id="stage1" />
        </div>
        <small>교재 속 그림 · 1장</small>
      </section>
      <button onClick={() => go("guide/1")}>첫날 어떻게 놀아요?</button>
      <button onClick={() => go("play/1")}>먼저 해 볼래요</button>
      {Number.isInteger(price) && price > 0 && (
        <b>{price.toLocaleString("ko-KR")}원</b>
      )}
      {link(s.shopUrl, "판매처")}
      {link(s.supportUrl, "지원 사이트")}
      {url && (
        <section role="dialog">
          <p>보호자이신가요? {new URL(url).hostname}으로 이동합니다.</p>
          <button onClick={() => U("")}>취소</button>
          <button
            onClick={() => {
              if (navigator.onLine) {
                count("shop_out");
                window.open(url, "_blank", "noopener,noreferrer");
              } else alert("연결을 확인해 주세요.");
              U("");
            }}
          >
            {title}로 이동
          </button>
        </section>
      )}
    </>
  );
}
function Preferences() {
  const [, refresh] = useState(0);
  return (
    <>
      <h2>설정</h2>
      <p>기기 안에만 저장합니다. {privacy}</p>
      {(["sound", "reduce"] as const).map((k) => (
        <label key={k}>
          <input
            type="checkbox"
            checked={p.prefs[k]}
            onChange={() => {
              p.prefs[k] = !p.prefs[k];
              document.body.classList.toggle("reduce", p.prefs.reduce);
              void put("prefs");
              refresh((x) => x + 1);
            }}
          />
          {k === "sound" ? "소리 · 30초 알림" : "동작 줄이기"}
        </label>
      ))}
      <button
        onClick={async () => {
          try {
            const rows = await list();
            if (
              confirm(
                "워드댄싱 기록 " +
                  rows.length +
                  "건, 녹음 " +
                  rows.flatMap((e) => e.attempts).filter((a) => a.blob).length +
                  "개와 진행 상태, 설정을 초기화할까요?",
              )
            ) {
              await reset();
              location.reload();
            }
          } catch {
            alert("삭제하지 못했어요. 저장소 접근을 확인해 주세요.");
          }
        }}
      >
        이 기기 기록 전체 삭제
      </button>
      <small>{s.edition}</small>
    </>
  );
}
function App({ path }: { path: string }) {
  const [route, query] = path.slice(2).split("?"),
    params = new URLSearchParams(query),
    q = params.get("q") || "",
    n = Number(route.split("/")[1]),
    day = Number(params.get("day")),
    base = route.split("/")[0],
    focus =
      route === "image" ||
      route === "word" ||
      route === "talk" ||
      /^(guide\/[1-7]|play\/[1-3])$/.test(route);
  let page;
  if (!route) page = <Home />;
  else if (route === "image" || route === "word")
    page = <Dance image={route === "image"} />;
  else if (route === "talk")
    page = (
      <Talk
        initial={/^q(0[1-9]|1[012])\.(easy|deep)$/.test(q) ? q : today()}
        day={day === 1 ? 1 : 0}
      />
    );
  else if (route === "play")
    page = (
      <>
        <h2>함께 체험해요</h2>
        <DanceLinks />
        <button className="primary" onClick={() => go("talk")}>
          30초 말하기
        </button>
        {games.map((game, i) => (
          <button
            key={game}
            className="game"
            onClick={() => go("play/" + (i + 1))}
          >
            <Art id={["animal14", "animal05", "hero4"][i]} />
            {game}
            <ChevronRight />
          </button>
        ))}
      </>
    );
  else if (route === "guide")
    page = (
      <>
        <h2>웹에서 카드로 놀아요</h2>
        <DanceLinks />
        <h2>첫날은 24장만 꺼내세요</h2>
        <small>시범 모드 · 누구나 일곱 놀이를 열 수 있어요.</small>
        {!!p.guide.stage && (
          <button
            className="primary"
            onClick={() => go("guide/" + p.guide.stage + "?resume=1")}
          >
            {p.guide.stage}장 이어하기
          </button>
        )}
        {titles.map((v, i) => (
          <button
            className="link"
            key={v}
            onClick={() => go("guide/" + (i + 1))}
          >
            {i + 1}장　{v}
            <small>{c.stages[i].minutes}분</small>
            <ChevronRight />
          </button>
        ))}
      </>
    );
  else if (focus)
    page =
      base === "play" ? (
        <Play game={n - 1} />
      ) : (
        <Guide
          stage={n}
          resume={params.has("resume")}
          day={day === n + 1 ? day : 0}
        />
      );
  else
    page = Object.entries({
      history: <History />,
      course: <Course />,
      product: <Product />,
      settings: <Preferences />,
    }).find(([key]) => key === route)?.[1] || (
      <button onClick={() => go()}>주소를 확인해 주세요 · 홈으로</button>
    );
  return (
    <main className={focus ? "focus " + base : ""}>
      {!focus && (
        <header>
          <button onClick={() => go("product")}>보호자용</button>
          <button aria-label="설정" onClick={() => go("settings")}>
            <Settings />
          </button>
        </header>
      )}
      {memory && <small>저장소에 접근할 수 없어 이번에만 사용해요.</small>}
      {page}
      {!focus && (
        <nav>
          {[House, Shapes, Layers, BookOpen].map((Icon, i) => {
            const link = ["", "play", "guide", "history"][i];
            return (
              <button
                key={link}
                aria-current={base === link ? "page" : undefined}
                onClick={() => go(link)}
              >
                <Icon />
                {["홈", "체험", "카드 놀이", "기록"][i]}
              </button>
            );
          })}
        </nav>
      )}
    </main>
  );
}
const root = createRoot(document.getElementById("root")!);
let path = "";
function render() {
  const next = location.hash || "#/";
  if (path === next) return;
  if (
    document.body.dataset.record === "true" &&
    !confirm("녹음을 종료하고 폐기할까요?")
  ) {
    history.replaceState(null, "", path);
    return;
  }
  path = next;
  scrollTo(0, 0);
  root.render(<App key={path} path={path} />);
}
init().then(() => {
  document.body.classList.toggle("reduce", p.prefs.reduce);
  window.addEventListener("hashchange", render);
  render();
});
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      for (const img of document.images)
        if (img.currentSrc && img.src.endsWith(".webp"))
          void fetch(img.src).catch(() => {});
    })
    .catch(() => {});
