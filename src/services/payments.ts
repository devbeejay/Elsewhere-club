/**
 * A stand-in for a payment provider. No card data is collected and no money moves.
 *
 * To connect a real provider, keep this signature. `key` must be sent as the idempotency key, so
 * repeating a request after a refresh returns the first result and never charges twice.
 */
export type PaymentResult = "paid" | "declined" | "sold-out";

export interface PaymentRequest {
  key: string;
  amount: number;
}

const OUTCOME_KEY = "elsewhere-demo-payment";

/** For testing: open any page with ?payment=declined or ?payment=sold-out. */
export function readDemoOutcome() {
  const outcome = new URLSearchParams(window.location.search).get("payment");
  try {
    if (outcome) sessionStorage.setItem(OUTCOME_KEY, outcome);
  } catch {
    // Storage can be blocked. Payments then always succeed.
  }
}

const takeDemoOutcome = (): PaymentResult => {
  try {
    const outcome = sessionStorage.getItem(OUTCOME_KEY);
    sessionStorage.removeItem(OUTCOME_KEY);
    if (outcome === "declined" || outcome === "sold-out") return outcome;
  } catch {
    // As above.
  }
  return "paid";
};

const requests = new Map<string, Promise<PaymentResult>>();

export function takePayment({ key }: PaymentRequest): Promise<PaymentResult> {
  const existing = requests.get(key);
  if (existing) return existing;
  const request = new Promise<PaymentResult>((resolve) => {
    setTimeout(() => resolve(takeDemoOutcome()), 1400);
  });
  requests.set(key, request);
  return request;
}
