import { test } from "node:test";
import assert from "node:assert/strict";
import { worlds } from "../lib/catalog";
import { validate } from "../lib/schema";
test("trail and chronology", () => {
  for (const world of worlds) {
    assert.equal(validate(world).items.length, 5);
    for (const mutate of [
      (w: typeof world) => (w.events[1].causes = ["e4"]),
      (w: typeof world) => w.items[0].year++,
      (w: typeof world) => w.trail.push(w.trail[0]),
      (w: typeof world) => (w.items[1].related = ["missing"]),
    ]) {
      const copy = structuredClone(world);
      mutate(copy);
      assert.throws(() => validate(copy));
    }
  }
});
