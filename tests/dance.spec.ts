import { test, expect } from "@playwright/test";
import { sentences } from "../src/dancing";
test("그림을 옮겨 두 근거와 네 증명을 배열하고 말하기", async ({ page: p }) => {
  await p.goto("/");
  await p.getByRole("button", { name: /이미지댄싱/ }).click();
  const b = (name: string) => p.getByRole("button", { name, exact: true });
  await b("독수리").dragTo(p.locator(".tray").first());
  await b("갈매기").press("Enter");
  await b("지느러미로 헤엄치는 동물").click();
  await expect(p.getByRole("status")).toContainText("갈매기");
  await b("날개를 펴고 나는 동물").click();
  for (const name of ["고래", "상어"]) {
    await b(name).click();
    await b("지느러미로 헤엄치는 동물").click();
  }
  await b("고래 되돌리기").click();
  await b("고래").click();
  await b("지느러미로 헤엄치는 동물").click();
  await b("이 그림으로 워드댄싱").click();
  const words = sentences(0);
  await b(words[9]).click();
  await expect(p.getByRole("status")).toContainText("사실");
  for (const i of [0, 4, 2, 6, 5, 1, 3, 2, 7]) await b(words[i]).click();
  await expect(p.locator(".piece")).toHaveCount(8);
  await expect(p.locator(".piece img")).toHaveCount(4);
  await b("한 장 되돌리기").click();
  await b(words[7]).click();
  await b("카드 따라 말하기").click();
  for (let j = 0; j < 7; j++) await b("다음 카드").click();
  await b("마치기").click();
  await expect(p.getByText("내 생각을 끝까지 말했어요!")).toBeVisible();
});
test("내 문장과 그림 직접 연결, 작은 화면", async ({ page: p }) => {
  await p.setViewportSize({ width: 360, height: 800 });
  await p.goto("/#/word");
  await p.locator("select").selectOption("6");
  await p.getByText("내 문장으로 만들기").click();
  for (let i = 0; i < 8; i++) {
    if (i === 2) await p.locator(".picture").last().click();
    await p.locator("textarea").fill("문장 " + i);
    await p.getByText("카드 놓기", { exact: true }).click();
  }
  await expect(p.locator(".piece img")).toHaveCount(1);
  await expect(p.locator(".piece").last()).toContainText("문장 7");
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
});
