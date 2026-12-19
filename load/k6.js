// Load test: k6 run -e BASE_URL=https://your-site load/k6.js
// Fails (and GitHub emails you) if 95% of requests take longer than 1 second or more than 1% fail.
import http from "k6/http";
import { check, sleep } from "k6";

const BASE = (__ENV.BASE_URL || "http://localhost:3000").replace(/\/$/, "");

export const options = {
  scenarios: {
    browse: {
      executor: "ramping-vus",
      stages: [
        { duration: "30s", target: 20 },
        { duration: "1m", target: 50 },
        { duration: "20s", target: 0 },
      ],
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],
    "http_req_duration{page:home}": ["p(95)<1000"],
    "http_req_duration{page:product}": ["p(95)<1000"],
    "http_req_duration{page:checkout}": ["p(95)<1500"],
  },
};

export function setup() {
  const xml = http.get(`${BASE}/sitemap.xml`).body || "";
  const products = [...xml.matchAll(/<loc>([^<]*\/produto\/[^<]*)<\/loc>/g)].map((m) => m[1]);
  return { products: products.length ? products : [`${BASE}/`] };
}

export default function (data) {
  const home = http.get(`${BASE}/`, { tags: { page: "home" } });
  check(home, { "home 200": (r) => r.status === 200 });
  sleep(1);

  const url = data.products[Math.floor(Math.random() * data.products.length)];
  const product = http.get(url, { tags: { page: "product" } });
  check(product, { "product 200": (r) => r.status === 200 });
  sleep(1);

  // Invalid checkout on purpose: exercises validation without creating Stripe sessions.
  const bad = http.post(`${BASE}/api/checkout`, JSON.stringify({ slug: "nao-existe", size: "M", qty: 1 }), {
    headers: { "content-type": "application/json" },
    tags: { page: "checkout" },
    responseCallback: http.expectedStatuses(400, 429),
  });
  check(bad, { "checkout rejects bad input": (r) => r.status === 400 || r.status === 429 });
  sleep(1);
}
