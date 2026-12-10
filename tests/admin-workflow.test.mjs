import test from "node:test";
import assert from "node:assert/strict";
import { articleListHref, articleState, canUseAdminPath, isOwnArticle } from "../src/lib/admin-workflow.js";

test("reporters can open their own work and account without opening admin management routes", () => {
  for (const path of ["/admin/dashboard", "/admin/articles/new", "/admin/articles/pending", "/admin/account"]) {
    assert.equal(canUseAdminPath(path, "REPORTER"), true);
  }
  for (const path of ["/admin/analytics/articles", "/admin/categories", "/admin/users", "/admin/facebook"]) {
    assert.equal(canUseAdminPath(path, "REPORTER"), false);
  }
  assert.equal(canUseAdminPath("/admin/articles", "READER"), false);
  assert.equal(canUseAdminPath("/admin/account", "READER"), true);
  assert.equal(canUseAdminPath("/admin/analytics/articles", "EDITOR"), true);
  assert.equal(canUseAdminPath("/admin/users", "EDITOR"), false);
  assert.equal(canUseAdminPath("/admin/users", "EIC"), true);
});

test("the returned and personal queues use stable URL filters and compare author IDs first", () => {
  assert.equal(articleListHref("REJECTED", "mine"), "/admin/articles?status=REJECTED&scope=mine");
  assert.equal(articleState("REJECTED").tone, "red");
  assert.equal(isOwnArticle({ author: { id: 11, email: "work@example.test" } }, { id: 11 }), true);
  assert.equal(isOwnArticle({ author: { email: "WORK@example.test" } }, { email: "work@example.test" }), true);
  assert.equal(isOwnArticle({ author: { id: 12, email: "work@example.test" } }, { id: 11, email: "work@example.test" }), false);
});
