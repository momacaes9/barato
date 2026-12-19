import { describe, expect, it } from "vitest";
import Stripe from "stripe";
import { buildSessionParams, CheckoutError, CheckoutInput } from "@/lib/checkout";
import { products, FREE_SHIPPING_FROM, SHIPPING_FLAT } from "@/lib/catalog";
import { allow } from "@/lib/ratelimit";
import { orderFromSession } from "@/lib/fulfillment";

const base = "https://barato.example";
const tee = products[0];
const pick = { size: tee.sizes[0], ...(tee.colors?.length ? { color: tee.colors[0] } : {}) };

describe("checkout", () => {
  it("uses the server price and BRL", () => {
    const p = buildSessionParams({ slug: tee.slug, ...pick, qty: 2 }, base);
    expect(p.line_items![0].price_data!.unit_amount).toBe(tee.price);
    expect(p.currency).toBe("brl");
    expect(p.shipping_address_collection!.allowed_countries).toEqual(["BR"]);
  });

  it("charges shipping below the threshold and is free above it", () => {
    const one = buildSessionParams({ slug: tee.slug, ...pick, qty: 1 }, base);
    expect(one.shipping_options![0].shipping_rate_data!.fixed_amount!.amount).toBe(SHIPPING_FLAT);
    const qty = Math.ceil(FREE_SHIPPING_FROM / tee.price);
    const many = buildSessionParams({ slug: tee.slug, ...pick, qty }, base);
    expect(many.shipping_options![0].shipping_rate_data!.fixed_amount!.amount).toBe(0);
  });

  it("rejects unknown products, wrong sizes and tampered input", () => {
    expect(() => buildSessionParams({ slug: "nao-existe", size: "M", qty: 1 }, base)).toThrow(CheckoutError);
    expect(() => buildSessionParams({ slug: tee.slug, size: "XXXL", qty: 1 }, base)).toThrow(CheckoutError);
    expect(CheckoutInput.safeParse({ slug: tee.slug, size: "M", qty: 99 }).success).toBe(false);
    expect(CheckoutInput.safeParse({ slug: "../etc", size: "M", qty: 1 }).success).toBe(false);
    expect(CheckoutInput.safeParse({ slug: tee.slug, size: "M", qty: 1, price: 1 }).data).not.toHaveProperty("price");
  });
});

describe("rate limit", () => {
  it("blocks after the limit inside the window", () => {
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) expect(allow("x", 3, 60_000, t)).toBe(true);
    expect(allow("x", 3, 60_000, t)).toBe(false);
    expect(allow("x", 3, 60_000, t + 61_000)).toBe(true);
  });
});

describe("webhook", () => {
  const stripe = new Stripe("sk_test_dummy");
  const secret = "whsec_test";

  it("accepts a correctly signed event and rejects a forged one", () => {
    const payload = JSON.stringify({ id: "evt_1", object: "event", type: "checkout.session.completed", data: { object: {} } });
    const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
    expect(stripe.webhooks.constructEvent(payload, header, secret).id).toBe("evt_1");
    expect(() => stripe.webhooks.constructEvent(payload, header, "whsec_other")).toThrow();
  });

  it("turns a paid session into an order with the supplier link slot", () => {
    const order = orderFromSession({
      id: "cs_test_1",
      amount_total: 7980,
      metadata: { slug: tee.slug, size: "M", qty: "2" },
      customer_details: { name: "Ana", email: "ana@example.com", phone: "+5511999999999", address: null },
    } as unknown as Stripe.Checkout.Session);
    expect(order).toMatchObject({ product: tee.name, size: "M", qty: 2, total: 7980 });
    expect(order).toHaveProperty("supplierUrl");
  });
});
