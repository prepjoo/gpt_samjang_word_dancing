import assets from "../data/assets.json" with { type: "json" };
import { relay } from "../rules.mjs";
export const scenes = [
  ["동물", "날개를 펴고 나는", "지느러미로 헤엄치는", 6, 7, 4, 5],
  ["동물", "물속에서 헤엄치는", "땅 위에서 뛰는", 1, 2, 14, 15],
  ["동물", "네 발로 걷는", "두 날개로 나는", 12, 13, 8, 9],
  ["동물", "땅 위를 걸어 다니는", "물이나 하늘에서 움직이는", 11, 16, 3, 10],
  ["탈것", "바퀴로 길을 달리는", "물에 떠서 다니는", 1, 5, 4, 10],
  ["탈것", "두 바퀴로 달리는", "하늘을 나는", 3, 6, 7, 8],
  [
    "탈것",
    "날개를 달고 나는",
    "하늘을 날지 않고 물에서만 다니는",
    2,
    15,
    9,
    16,
  ],
  [
    "탈것",
    "바퀴를 굴려 달리는",
    "하늘이나 눈 위에서 미끄러지듯 가는",
    12,
    14,
    11,
    13,
  ],
] as const;
const facts = [
  [
    "메기는 긴 수염과 지느러미가 있고 물속에서 살아요.",
    "잉어는 물속에서 꼬리지느러미를 흔들며 헤엄쳐요.",
    "참치는 지느러미로 방향을 잡으며 바다를 헤엄쳐요.",
    "상어는 꼬리지느러미를 좌우로 움직여 나아가요.",
    "고래는 꼬리지느러미를 위아래로 움직여 헤엄쳐요.",
    "독수리는 큰 날개를 펴고 공중을 빙빙 돌아요.",
    "갈매기는 날개를 펴고 바다 위를 날아요.",
    "비둘기는 양쪽 날개를 퍼덕여 날아올라요.",
    "참새는 짧은 날개 두 개로 나뭇가지 사이를 날아요.",
    "송골매는 날개를 접고 공중에서 빠르게 내려와요.",
    "사슴은 네 다리로 숲길을 걸어요.",
    "사자는 앞발 둘과 뒷발 둘로 걸어요.",
    "호랑이는 네 발의 발바닥을 땅에 딛고 걸어요.",
    "토끼는 긴 뒷다리로 땅을 차고 뛰어요.",
    "다람쥐는 땅에서 뛰어 나무에 올라요.",
    "멧돼지는 네 발로 숲 바닥을 걸어 다녀요.",
  ],
  [
    "버스는 바퀴를 굴려 도로 위 정류장에 도착해요.",
    "수상비행기는 물에서 이륙해 양쪽 날개로 날아요.",
    "자전거는 앞뒤 바퀴가 하나씩 있어요.",
    "돛단배는 물에 떠서 돛으로 바람을 받아 움직여요.",
    "자동차는 네 바퀴를 굴려 도로를 달려요.",
    "그림 속 킥보드에는 앞바퀴와 뒷바퀴가 하나씩 있어요.",
    "열기구는 주머니 안의 공기를 데워 하늘로 떠올라요.",
    "헬리콥터는 위쪽 회전날개를 돌려 날아올라요.",
    "잠수함은 물속으로 잠수해서 이동해요.",
    "나룻배는 물 위에 떠서 노를 저어 나아가요.",
    "패러글라이더는 펼친 날개로 공기를 타고 활공해요.",
    "오토바이는 바퀴 두 개를 굴려 도로를 달려요.",
    "썰매는 바닥의 긴 날로 눈 위를 미끄러져요.",
    "여객 열차는 쇠바퀴를 굴려 철길을 달려요.",
    "비행기는 몸통 양옆에 긴 날개가 있어요.",
    "여객선은 사람을 태우고 바다 위를 다녀요.",
  ],
];
export function mission(index: number) {
  const [noun, a, b, ...nums] = scenes[index];
  const vehicle = noun === "탈것";
  const cards = nums.map((n, i) => {
    const id = (vehicle ? "vehicle" : "animal") + String(n).padStart(2, "0");
    return {
      id,
      name: assets.find((x) => x.id === id)!.alt,
      fact: facts[+vehicle][n - 1],
      side: i < 2 ? 0 : 1,
    };
  });
  return { noun, groups: [a, b], cards };
}
export function shuffle<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export const slots = relay.map((n: number, i: number) => ({
  role: ["", "손오공", "저팔계", "사오정"][n],
  label: i === 7 ? "① 다시 주장" : ["", "① 주장", "② 근거", "③ 증명"][n],
  hint: [
    "내 생각을 한 문장으로 말해요.",
    "첫 번째 까닭을 골라요.",
    "첫 근거를 받치는 사실을 찾아요.",
    "같은 근거를 받치는 다른 사실은요?",
    "두 번째 까닭을 골라요.",
    "둘째 근거에 맞는 사실을 찾아요.",
    "같은 근거를 받치는 다른 사실은요?",
    "처음 생각을 다른 말로 마쳐요.",
  ][i],
  cue:
    i === 0
      ? ""
      : n === 2
        ? "왜?"
        : n === 3
          ? i === 3 || i === 6
            ? ""
            : "정말?"
          : "그래서?",
  n,
}));
export function sentences(index: number) {
  const { noun, groups, cards } = mission(index);
  return [
    `나는 이 ${noun}들을 ${index === 3 ? "그림에서 주로 움직이는 곳" : "움직이는 방법"}에 따라 나누고 싶어요.`,
    `${groups[0]} ${noun}들이 한 무리이기 때문이에요.`,
    cards[0].fact,
    cards[1].fact,
    `${groups[1]} ${noun}들도 한 무리로 묶을 수 있기 때문이에요.`,
    cards[2].fact,
    cards[3].fact,
    `그래서 ${index === 3 ? "주로 어디에서 움직이는지" : "어떻게 움직이는지"} 보면 두 무리로 나눌 수 있어요.`,
    `모든 ${noun}은 언제나 똑같이 움직여요.`,
    "이 놀이에 쓰는 그림 카드는 네 장이에요.",
  ];
}
export function checkWord(board: number[], slot: number, id: number) {
  if (id === 8)
    return "‘모든’, ‘언제나’가 정말 맞을까요? 한 가지 반례를 찾아봐요.";
  if (id === 9)
    return "네 장인 건 사실이에요. 하지만 이 기준으로 나눈 까닭을 뒷받침하지는 않아요.";
  if (id < 0 || id >= 8) return "카드를 다시 골라요.";
  if (slot === 0 || slot === 7) return id === slot ? "" : slots[slot].hint;
  if (slots[id].n !== slots[slot].n)
    return slots[slot].n === 2
      ? "왜 나누었는지 까닭을 먼저 찾아요."
      : "실제로 확인할 수 있는 일을 찾아요.";
  if (slots[slot].n === 3) {
    const reason = board[slot < 4 ? 1 : 4];
    if (reason === -1) return "먼저 이 묶음의 ② 근거를 놓아요.";
    if (id !== reason + 1 && id !== reason + 2)
      return "사실이지만 다른 근거와 연결돼요. 위의 ②를 다시 읽어 봐요.";
  }
  return "";
}
