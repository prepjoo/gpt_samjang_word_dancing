// UI와 독립된 참조 구현. 각 배열의 첫 요소는 번호 1이다.
export const cues = Object.freeze({ 1: "그래서?", 2: "왜?", 3: "정말?" });
export const relay = [1, 2, 3, 3, 2, 3, 3, 1];
export function clock(ms) {
  if (!Number.isFinite(ms) || ms < 0) throw new RangeError("시간");
  return {
    remaining: Math.max(0, Math.ceil((30000 - ms) / 1000)),
    signal: ms >= 30000,
    extra: Math.max(0, Math.floor((ms - 30000) / 1000)),
  };
}
export function omit(sequence, number) {
  if (![1, 2, 3].includes(number)) throw new RangeError("번호");
  return sequence.filter((x) => x !== number);
}
export function daily(date, numbers = [1, 6, 11]) {
  const day = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000,
  );
  return numbers[((day % numbers.length) + numbers.length) % numbers.length];
}
export function validShop(url) {
  try {
    const u = new URL(url);
    return (
      u.protocol === "https:" && !u.username && !u.password && !!u.hostname
    );
  } catch {
    return false;
  }
}
