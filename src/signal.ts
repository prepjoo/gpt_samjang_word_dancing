// 짧은 단일 알림음. 사용자 동작 중에 오디오 컨텍스트를 준비한다.
let ctx: AudioContext | undefined;
export function enableSound() {
  try {
    ctx ??= new AudioContext();
    void ctx.resume().catch(() => {});
  } catch {
    /* 시각 신호 유지 */
  }
}
export function signal() {
  if (ctx?.state !== "running") return;
  const o = ctx.createOscillator(),
    gain = ctx.createGain(),
    now = ctx.currentTime;
  o.frequency.value = 520;
  gain.gain.setValueAtTime(0.03, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
  o.connect(gain).connect(ctx.destination);
  o.start();
  o.stop(now + 0.26);
}
