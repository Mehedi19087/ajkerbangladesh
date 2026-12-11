import test from "node:test";
import assert from "node:assert/strict";
import { buildEditionPages, groupArticlesByDate, LATEST_ARTICLE_LIMIT } from "../src/lib/epaper.js";

test("groups editions by the local publication day and omits undated stories from the date picker", () => {
  const stories = [
    { id: 1, publicationDate: "2026-12-11" },
    { id: 2, publishedISO: "2026-12-10T21:00:00Z" },
    { id: 3, publishedISO: "2026-12-10T11:00:00Z" },
    { id: 4, publishedISO: "invalid" },
  ];
  assert.deepEqual([...groupArticlesByDate(stories)], [
    ["2026-12-11", stories.slice(0, 2)],
    ["2026-12-10", [stories[2]]],
  ]);
});

test("lays out 9 front stories and six per inside sheet without duplicates or mutation", () => {
  const stories = Array.from({ length: 25 }, (_, id) => ({ id, image: id === 2 ? "/lead.webp" : "" }));
  const pages = buildEditionPages(stories);
  const [front, ...inside] = pages;
  assert.equal(front.lead.id, 2);
  assert.deepEqual(front.top.map(({ id }) => id), [0, 1, 3, 4]);
  assert.deepEqual(front.fold.map(({ id }) => id), [5, 6, 7, 8]);
  assert.deepEqual(inside.map(({ number, feature, stories }) => [number, feature.id, stories.length]), [
    [2, 9, 5], [3, 15, 5], [4, 21, 3],
  ]);
  assert.equal(stories[0].id, 0);
  assert.equal(stories.length, 25);
  assert.equal(buildEditionPages(stories.slice(0, LATEST_ARTICLE_LIMIT)).length, 3);
});

test("handles an empty feed, sparse editions and front pages without images", () => {
  assert.deepEqual(buildEditionPages([]), []);
  const story = { id: "only" };
  assert.deepEqual(buildEditionPages([story]), [{ number: 1, lead: story, top: [], fold: [] }]);
  assert.equal(buildEditionPages(Array.from({ length: 10 }, (_, id) => ({ id })))[1].stories.length, 0);
});
