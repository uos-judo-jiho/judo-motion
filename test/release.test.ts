import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  compare,
  draftEntry,
  entryFor,
  insertEntry,
  nextVersion,
} from "../scripts/release";

test("release: bump keywords and explicit versions", () => {
  assert.equal(nextVersion("0.1.1", "patch"), "0.1.2");
  assert.equal(nextVersion("0.1.1", "minor"), "0.2.0");
  assert.equal(nextVersion("0.1.1", "major"), "1.0.0");
  assert.equal(nextVersion("0.1.1", "0.3.0"), "0.3.0");
  assert.throws(() => nextVersion("0.1.1", "0.1.1"));
  assert.throws(() => nextVersion("0.1.1", "0.1.0"));
  assert.throws(() => nextVersion("0.1.1", "0.2.0-beta.1"));
  assert.ok(compare("0.10.0", "0.9.9") > 0);
});

test("release: a draft groups commits by type, oldest first, with PR links", () => {
  const entry = draftEntry("0.2.0", "0.1.1", "2026-12-03", [
    "chore: v0.2.0 릴리스 준비 (#23)",
    "fix: 왼팔꿈치 보정 (#22)",
    "feat: 허리후리기 추가 (#20)",
    "feat: 허리껴치기 추가 (#19)",
    "feat!: 공개 ID 변경 (#18)",
  ]);
  assert.ok(
    entry.startsWith(
      "## [0.2.0](https://github.com/uos-judo-jiho/judo-motion/compare/v0.1.1...v0.2.0) - 2026-12-03",
    ),
  );
  assert.ok(!entry.includes("릴리스 준비"));
  const sections = entry.split("### ").map((s) => s.split("\n")[0]);
  assert.deepEqual(sections.slice(1), ["호환성이 깨지는 변경", "추가", "수정"]);
  assert.ok(
    entry.indexOf("허리껴치기") < entry.indexOf("허리후리기"),
    "oldest first",
  );
  assert.ok(
    entry.includes(
      "- 왼팔꿈치 보정 ([#22](https://github.com/uos-judo-jiho/judo-motion/pull/22))",
    ),
  );
});

test("release: entries are inserted newest first and read back by version", () => {
  const first = insertEntry("", "## [0.1.0] - 2026-11-25\n\n- 처음\n");
  const both = insertEntry(first, "## [0.2.0] - 2026-12-03\n\n- 다음\n");
  assert.ok(both.startsWith("# 변경 기록"));
  assert.ok(both.indexOf("[0.2.0]") < both.indexOf("[0.1.0]"));
  assert.equal(entryFor(both, "0.2.0"), "- 다음");
  assert.equal(entryFor(both, "0.1.0"), "- 처음");
  assert.equal(entryFor(both, "0.3.0"), undefined);
});

test("release: CHANGELOG.md has an entry for the package version", () => {
  const { version } = JSON.parse(readFileSync("package.json", "utf8"));
  const entry = entryFor(readFileSync("CHANGELOG.md", "utf8"), version);
  assert.match(entry ?? "", /^- /m, `CHANGELOG.md has no entry for ${version}`);
});
