import { test } from "node:test";
import assert from "node:assert/strict";
import { safe, flatten } from "../src/native.ts";
test("HTTP(S) destinations only", () => {
  for (const url of [
    "javascript:alert(1)",
    "file:///x",
    "https://x:y@invalid.test",
  ])
    assert.throws(() => safe(url));
  assert.equal(safe("https://example.org"), "https://example.org/");
});
test("managed descendants are read-only", () => {
  const { rows, folders } = flatten([
    {
      id: "0",
      title: "",
      children: [
        {
          id: "1",
          title: "managed",
          unmodifiable: "managed",
          parentId: "0",
          children: [{ id: "2", url: "https://example.org", title: "test" }],
        },
      ],
    },
  ]);
  assert.equal(rows[0].readonly, true);
  assert.equal(folders.length, 0);
});
