import { test, expect, type Page } from "@playwright/test";
const btn = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const click = async (p: Page, ...names: string[]) => {
  for (const n of names) await btn(p, n).click({ timeout: 3800 });
};
const see = (p: Page, t: string) =>
  expect(p.getByText(t, { exact: false }).first()).toBeVisible();
const begin = ["생각 시작", "바로 말하기", "다 말했어요"];
test("첫 질문부터 무녹음 재도전과 기록 비교", async ({ page: p }) => {
  await p.goto("/");
  const question = await p.locator("h2").innerText();
  await click(p, "30초 말해 보기", ...begin);
  await btn(p, "있어요").first().click();
  await click(
    p,
    "같은 질문으로 다시 말하기",
    "바로 말하기",
    "다 말했어요",
    "비교하기",
  );
  expect(await p.locator("h2").innerText()).toBe(question);
  await expect(p.locator("audio")).toHaveCount(0);
  await click(p, "기록만 저장");
  await see(p, "저장 완료");
  await p.goto("/#/history");
  await p.reload();
  await p.locator(".entry").click();
  await see(p, "있어요");
  await click(
    p,
    "같은 질문 다시",
    ...begin,
    "한 번만 하고 끝내기",
    "기록만 저장",
  );
  await see(p, "저장 완료");
  await p.goto("/#/history");
  await p.locator(".entry").first().click();
  await p.locator("select").selectOption({ index: 1 });
  await expect(p.locator(".compare")).toHaveCount(2);
});
for (const kind of ["NotAllowedError", "NotFoundError", "pending"])
  test("마이크 " + kind, async ({ page: p }) => {
    await p.addInitScript((k) => {
      navigator.mediaDevices.getUserMedia = () =>
        k === "pending"
          ? new Promise(() => {})
          : Promise.reject(new DOMException("", k));
    }, kind);
    await p.goto("/#/talk");
    await click(p, "녹음 켜기", "녹음 없이 계속");
    if (kind === "pending") await click(p, "생각 시작");
    await click(
      p,
      "바로 말하기",
      "다 말했어요",
      "한 번만 하고 끝내기",
      "저장하지 않고 끝내기",
    );
    await see(p, "말하기를 마쳤어요");
  });
test("가짜 마이크 녹음 저장과 재생, 삭제", async ({ page: p, context }) => {
  await context.grantPermissions(["microphone"]);
  await p.goto("/#/talk");
  await click(p, "녹음 켜기", "생각 시작", "바로 말하기");
  await see(p, "내 생각을 말해요");
  await p.waitForTimeout(800);
  await click(p, "다 말했어요", "한 번만 하고 끝내기", "녹음도 함께 저장");
  await see(p, "저장 완료");
  await p.goto("/#/history");
  await p.reload();
  await p.locator(".entry").click();
  await p.locator("audio").evaluate((a: HTMLAudioElement) => a.play());
  p.on("dialog", (d) => d.accept());
  await click(p, "녹음만 삭제");
  await see(p, "녹음 없음");
  await p.locator(".entry").click();
  await expect(p.locator("audio")).toHaveCount(0);
  await click(p, "기록 삭제");
  await see(p, "아직 기록이 없어요");
});
test("동물과 탈것", async ({ page: p }) => {
  await p.goto("/#/play/1");
  for (const v of [false, true]) {
    for (let j = 0; j < 6; j++) {
      await p.locator(".grid").first().locator("button").nth(j).press("Enter");
      await p
        .locator(".grid")
        .nth(1)
        .locator("div>button:first-child")
        .nth(j % 2)
        .click();
    }
    await see(p, "무엇으로 나눴어?");
    if (!v) await click(p, "예시 보기", "다리 수", "탈것으로 계속");
    else await click(p, "마치기");
  }
  await see(p, "20·25쪽");
});
test("함정 세 문제와 빠진 마디 순환", async ({ page: p }) => {
  for (const n of [2, 3]) {
    await p.goto("/#/play/" + n);
    for (let i = 0; i < 3; i++) {
      await p
        .locator("[aria-pressed]")
        .nth(n === 2 ? [1, 0, 2][i] : i)
        .click();
      await click(p, n === 2 ? "풀이 보기" : "전체 예시 보기");
      await expect(btn(p, "다시 골라 보기")).toHaveCount(0);
      await click(p, i === 2 ? "마치기" : "다음 문제");
    }
    await see(p, "책에서도");
  }
});
for (let i = 1; i <= 7; i++)
  test(i + "장 진행", async ({ page: p }) => {
    await p.goto("/#/guide/" + i);
    await see(
      p,
      ["", "20쪽", "32쪽", "44쪽", "59쪽", "68쪽", "81쪽", "91~92쪽"][i],
    );
    if (i === 5)
      for (let k = 1; k <= 5; k++) await click(p, k === 5 ? "5+" : String(k));
    await click(p, "놀이 시작");
    if (i === 6) {
      await click(p, "깊은 질문", "다시 추첨 (1회)");
      await expect(btn(p, "다시 추첨 (1회)")).toHaveCount(0);
    }
    if (i === 4) {
      await click(p, "다음", "②");
      await see(p, "① ③ ③ ③ ③ ①");
      await click(p, "화면 가리기");
      await expect(p.getByText("②")).toHaveCount(0);
      await click(p, "공개");
    }
    if (i === 7)
      await click(
        p,
        "다음",
        "다음",
        ...begin,
        "한 번만 하고 끝내기",
        "저장하지 않고 끝내기",
        "하이파이브로 계속",
      );
    for (let j = 0; j < 14 && !(await btn(p, "마치기").isVisible()); j++)
      await click(p, "다음");
    await click(p, "마치기");
    await see(p, "함께 해냈어요");
    if (i <= 5) {
      await p.getByText("같은 묶음 뒤집기").click();
      await see(p, ["", "25쪽", "39쪽", "52쪽", "63쪽", "75쪽"][i]);
    } else await expect(p.getByText("뒤집기")).toHaveCount(0);
  });
test("판매 설정과 복구", async ({ page: p }) => {
  await p.goto("/#/product");
  await see(p, "판매처 준비 중");
  await expect(p.getByText("판매처에서 보기")).toHaveCount(0);
  await p.goto("/#/guide/9");
  await see(p, "주소를 확인");
});
test("오프라인 재진입", async ({ page: p, context }) => {
  await p.goto("/");
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await p.reload();
  await p.goto("/#/guide/2");
  await p.locator(".stage img").evaluate((x: HTMLImageElement) => x.decode());
  await context.setOffline(true);
  await p.reload();
  await see(p, "고양이");
  await p.locator(".stage img").evaluate((x: HTMLImageElement) => x.decode());
  await p.goto("/#/talk");
  await click(p, ...begin);
});
test("화면 너비", async ({ page: p }) => {
  for (const [width, height] of [
    [360, 800],
    [390, 844],
    [768, 1024],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    for (const route of [
      "",
      "talk",
      "guide/1",
      "product",
      "play/1",
      "settings",
      "course",
    ]) {
      await p.goto("/#/" + route);
      await p.waitForTimeout(80);
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
  }
});
test("8일차 질문과 삭제 후 복귀", async ({ page: p }) => {
  await p.goto("/#/talk?day=1");
  await click(p, "깊은 질문");
  await p.locator("input").check();
  const q = await p.locator("h2").innerText();
  await click(p, ...begin, "한 번만 하고 끝내기", "기록만 저장", "코스로 복귀");
  await see(p, "1일　자유 말하기 ✓ 완료");
  await p.goto("/#/history");
  await p.locator(".entry").click();
  p.on("dialog", (d) => d.accept());
  await click(p, "기록 삭제");
  await see(p, "아직 기록이 없어요");
  await p.goto("/#/guide/7?day=8");
  await p.reload();
  await click(p, "놀이 시작");
  await see(p, q);
  await see(p, "깊은 질문");
  await click(p, "다음", "다음");
  await see(p, q);
});
test("저장 공간 오류와 재시도", async ({ page: p }) => {
  await p.goto("/#/talk");
  await click(p, ...begin, "한 번만 하고 끝내기");
  await p.evaluate(() => {
    const orig = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function (...args) {
      IDBObjectStore.prototype.add = orig;
      throw new DOMException("quota", "QuotaExceededError");
    };
  });
  await click(p, "기록만 저장");
  await see(p, "공간이 부족");
  await expect(p.getByText("저장 완료")).toHaveCount(0);
  await click(p, "기록만 저장");
  await see(p, "저장 완료");
});
test("30초 신호와 120초 안전 종료", async ({ page: p }) => {
  await p.clock.install();
  await p.goto("/#/talk");
  await click(p, "생각 시작");
  await p.clock.fastForward(11000);
  await click(p, "말하기 시작");
  await p.clock.fastForward(31000);
  await see(p, "하던 말을 마저 해요");
  await p.clock.fastForward(80000);
  await see(p, "120초에 안전하게");
  await p.clock.fastForward(10000);
  await see(p, "함께 들은 말 떠올리기");
  await expect(btn(p, "한 번만 하고 끝내기")).toHaveCount(1);
});
test("권한 대기 취소 뒤 받은 트랙 정리", async ({ page: p }) => {
  await p.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () =>
      new Promise((resolve) => {
        (window as any).late = () =>
          resolve({
            getTracks: () => [
              {
                stop: () => {
                  (window as any).closedMic = true;
                },
              },
            ],
          } as any);
      });
  });
  await p.goto("/#/talk");
  await click(p, "녹음 켜기", "녹음 없이 계속");
  await p.evaluate(() => (window as any).late());
  expect(await p.evaluate(() => (window as any).closedMic)).toBe(true);
});
test("화면 숨김과 중복 종료", async ({ page: p, context }) => {
  await context.grantPermissions(["microphone"]);
  await p.goto("/#/talk");
  await click(p, "녹음 켜기", "생각 시작", "바로 말하기");
  await see(p, "내 생각을 말해요");
  await p.waitForTimeout(500);
  await p.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    document.dispatchEvent(new Event("visibilitychange"));
    Reflect.deleteProperty(document, "hidden");
  });
  await see(p, "중단됐어요");
  await expect(p.locator("audio")).toHaveCount(1);
  await expect(btn(p, "다 말했어요")).toHaveCount(0);
});
test("주제 분기와 초등 대체 카드", async ({ page: p }) => {
  for (const n of [4, 5]) {
    await p.goto("/#/guide/" + n);
    await click(p, "초등 대체 · 줄넘기 39쪽");
    await see(p, "줄넘기 · 39쪽");
  }
  await p.goto("/#/guide/6");
  await click(
    p,
    "별도 주제 놀이 84쪽",
    "놀이 시작",
    "여름이 좋아요, 겨울이 좋아요?",
    "다음",
  );
  await see(p, "몰래 빼요");
  await click(p, "다음", "다음", "다음", "마치기");
  await see(p, "함께 해냈어요");
});
for (const [url, valid] of [
  ["https://example.org/books", true],
  ["javascript:alert(1)", false],
] as const)
  test("판매처 주소 " + valid, async ({ page: p }) => {
    await p.route("**/assets/*.js", async (route) => {
      const response = await route.fetch();
      const body = (await response.text())
        .replace("shopUrl:null", "shopUrl:" + JSON.stringify(url))
        .replace("priceKRW:null", "priceKRW:12345");
      await route.fulfill({ response, body });
    });
    await p.goto("/#/product");
    await see(p, "12,345원");
    if (valid) {
      await click(p, "판매처에서 보기");
      await see(p, "example.org");
      await click(p, "취소");
      await expect(p.getByRole("dialog")).toHaveCount(0);
    } else await see(p, "판매처 준비 중");
  });
test("저장소 접근 거부 시 이번에만", async ({ page: p }) => {
  await p.addInitScript(() => {
    indexedDB.open = () => {
      throw new DOMException("denied", "SecurityError");
    };
  });
  await p.goto("/#/talk");
  await see(p, "이번에만 사용해요");
  await click(p, ...begin, "한 번만 하고 끝내기", "저장하지 않고 끝내기");
  await see(p, "말하기를 마쳤어요");
});
test("기기 기록 전체 삭제", async ({ page: p }) => {
  await p.goto("/#/talk");
  await click(p, ...begin, "한 번만 하고 끝내기", "기록만 저장");
  await see(p, "저장 완료");
  await p.goto("/#/settings");
  p.on("dialog", (d) => d.accept());
  await Promise.all([
    p.waitForEvent("load"),
    click(p, "이 기기 기록 전체 삭제"),
  ]);
  await p.goto("/#/history");
  await see(p, "아직 기록이 없어요");
});
test("모든 녹음과 선택은 로컬에만 저장", async ({ page: p, context }) => {
  const unexpected: string[] = [];
  p.on("request", (r) => {
    if (
      r.method() !== "GET" ||
      !(
        r.url().startsWith("blob:") ||
        new URL(r.url()).origin === "http://localhost:4173"
      )
    )
      unexpected.push(r.url());
  });
  await context.grantPermissions(["microphone"]);
  await p.goto("/#/talk");
  await click(p, "녹음 켜기", "생각 시작", "바로 말하기");
  for (let n = 0; n < 2; n++) {
    await see(p, "내 생각을 말해요");
    await p.waitForTimeout(600);
    await click(p, "다 말했어요");
    await btn(p, "있어요").nth(n).click();
    if (!n) await click(p, "같은 질문으로 다시 말하기", "바로 말하기");
  }
  await click(p, "비교하기");
  await expect(p.locator("audio")).toHaveCount(2);
  await click(p, "기록만 저장");
  await see(p, "저장 완료");
  await p.goto("/#/history");
  await see(p, "녹음 없음");
  expect(unexpected).toEqual([]);
});
