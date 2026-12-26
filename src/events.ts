type EventName =
  | "trial_start"
  | "trial_finish"
  | "retry_finish"
  | "product_view"
  | "shop_out"
  | "guide_start"
  | "guide_finish";
const counters = new Map<EventName, number>();
export function count(name: EventName) {
  if (import.meta.env.MODE === "test")
    counters.set(name, (counters.get(name) || 0) + 1);
}
export const readCount = (name: EventName) =>
  import.meta.env.MODE === "test" ? counters.get(name) || 0 : undefined;
