import test from "node:test";
import assert from "node:assert/strict";
import { startHeaderCollectionsRequest } from "../lib/commerce/header-collections.ts";

const settle = () => new Promise((resolve) => setImmediate(resolve));

test("collections request delivers live names and handles", async () => {
  const received = [];
  startHeaderCollectionsRequest((items) => received.push(items), assert.fail, async () => ({
    ok: true,
    json: async () => ({ collections: [{ handle: "woven-rugs", title: "Woven Rugs" }] }),
  }));
  await settle();
  assert.deepEqual(received, [[{ handle: "woven-rugs", title: "Woven Rugs" }]]);
});

test("Strict Mode cleanup ignores a late successful request", async () => {
  const received = [];
  let finish;
  const cancel = startHeaderCollectionsRequest((items) => received.push(items), assert.fail, () => new Promise((resolve) => { finish = resolve; }));
  cancel();
  finish({ ok: true, json: async () => ({ collections: [{ handle: "stale", title: "Stale" }] }) });
  await settle();
  assert.deepEqual(received, []);
});

test("Fast Refresh cleanup ignores a late rejection without an unhandled promise", async () => {
  const errors = [];
  let rejectRequest;
  const cancel = startHeaderCollectionsRequest(assert.fail, (error) => errors.push(error), () => new Promise((_resolve, reject) => { rejectRequest = reject; }));
  cancel();
  rejectRequest(new DOMException("The operation was aborted", "AbortError"));
  await settle();
  assert.deepEqual(errors, []);
});

test("genuine HTTP and network failures are reported", async () => {
  const errors = [];
  startHeaderCollectionsRequest(assert.fail, (error) => errors.push(error), async () => ({ ok: false, status: 503 }));
  startHeaderCollectionsRequest(assert.fail, (error) => errors.push(error), async () => { throw new Error("Offline"); });
  await settle();
  assert.match(errors[0].message, /503/);
  assert.match(errors[1].message, /Offline/);
});
