/**
 * Release helper. Runs on plain Node 24 (type stripping), so CI needs no install.
 *
 *   node scripts/release.ts prepare <major|minor|patch|x.y.z>  bump package.json, draft CHANGELOG
 *   node scripts/release.ts check <base-ref>                   PR check: a bumped version needs a CHANGELOG entry
 *   node scripts/release.ts notes <x.y.z>                      print that version's CHANGELOG entry
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

export const CHANGELOG = "CHANGELOG.md";
const REPO = "https://github.com/uos-judo-jiho/judo-motion";
const HEADER = `# 변경 기록

이 프로젝트의 주요 변경을 기록합니다. 버전은 [Semantic Versioning](https://semver.org/lang/ko/)을 따르며, 1.0.0 전에는 기능 추가와 동작 변경에 minor, 수정에 patch를 올립니다.
`;

const STABLE = /^(\d+)\.(\d+)\.(\d+)$/;

/** Next version from a bump keyword or an explicit `x.y.z`. Throws unless it is a stable version above `current`. */
export function nextVersion(current: string, bump: string): string {
  const now = STABLE.exec(current);
  if (!now) throw new Error(`현재 버전이 안정판 형식이 아닙니다: ${current}`);
  const [major, minor, patch] = now.slice(1).map(Number);
  const next =
    bump === "major"
      ? `${major + 1}.0.0`
      : bump === "minor"
        ? `${major}.${minor + 1}.0`
        : bump === "patch"
          ? `${major}.${minor}.${patch + 1}`
          : bump;
  if (!STABLE.test(next))
    throw new Error(
      `버전은 major, minor, patch 또는 x.y.z 형식이어야 합니다: ${bump}`,
    );
  if (compare(next, current) <= 0)
    throw new Error(`새 버전 ${next}은 현재 버전 ${current}보다 커야 합니다.`);
  return next;
}

/** Negative, zero or positive, like a sort comparator. Both must be stable `x.y.z`. */
export function compare(a: string, b: string): number {
  const x = a.split(".").map(Number),
    y = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}

const GROUPS = [
  ["breaking", "호환성이 깨지는 변경"],
  ["feat", "추가"],
  ["change", "변경"],
  ["fix", "수정"],
  ["docs", "문서"],
  ["other", "기타"],
] as const;
type Group = (typeof GROUPS)[number][0];

function groupOf(type: string, breaking: boolean): Group {
  if (breaking) return "breaking";
  if (type === "feat" || type === "fix" || type === "docs") return type;
  if (type === "refactor" || type === "perf") return "change";
  return "other";
}

/**
 * Draft a CHANGELOG entry from commit subjects (newest first, as `git log` prints them).
 * Conventional-commit prefixes pick the section; `(#N)` becomes a PR link. Release commits are skipped.
 */
export function draftEntry(
  version: string,
  previous: string | undefined,
  date: string,
  subjects: readonly string[],
): string {
  const sections = new Map<Group, string[]>();
  for (const subject of subjects) {
    const m = /^(\w+)(?:\([^)]*\))?(!)?:\s*(.+)$/.exec(subject.trim());
    const [type, breaking, text] = m
      ? [m[1], !!m[2], m[3]]
      : ["", false, subject.trim()];
    if (type === "chore" && /릴리스 준비|^v?\d+\.\d+\.\d+/.test(text)) continue;
    const line = text.replace(/\s*\(#(\d+)\)$/, ` ([#$1](${REPO}/pull/$1))`);
    const group = groupOf(type, breaking);
    sections.set(group, [...(sections.get(group) ?? []), `- ${line}`]);
  }
  const title = previous
    ? `## [${version}](${REPO}/compare/v${previous}...v${version}) - ${date}`
    : `## [${version}](${REPO}/releases/tag/v${version}) - ${date}`;
  const body = GROUPS.filter(([key]) => sections.has(key)).map(
    ([key, label]) =>
      `### ${label}\n\n${[...sections.get(key)!].reverse().join("\n")}`,
  );
  return (
    [title, ...(body.length ? body : ["- 변경 내용을 적어 주세요."])].join(
      "\n\n",
    ) + "\n"
  );
}

/** Insert an entry above the newest one, creating the file's header if needed. */
export function insertEntry(changelog: string, entry: string): string {
  const text = changelog.trim() ? changelog : HEADER;
  const at = text.search(/^## \[/m);
  return at < 0
    ? `${text.trimEnd()}\n\n${entry}`
    : `${text.slice(0, at)}${entry}\n${text.slice(at)}`;
}

/** The body of a version's entry, without its heading, or `undefined` if it is missing. */
export function entryFor(
  changelog: string,
  version: string,
): string | undefined {
  const lines = changelog.split("\n"),
    start = lines.findIndex((l) => l.startsWith(`## [${version}]`));
  if (start < 0) return undefined;
  const end = lines.findIndex((l, i) => i > start && l.startsWith("## ["));
  return lines
    .slice(start + 1, end < 0 ? undefined : end)
    .join("\n")
    .trim();
}

const git = (...args: string[]): string =>
  execFileSync("git", args, { encoding: "utf8" }).trim();
const versionOf = (json: string): string => JSON.parse(json).version;
const readChangelog = (): string =>
  existsSync(CHANGELOG) ? readFileSync(CHANGELOG, "utf8") : "";

function lastStableTag(): string | undefined {
  try {
    return git(
      "describe",
      "--tags",
      "--abbrev=0",
      "--match",
      "v[0-9]*",
      "--exclude",
      "*-*",
    );
  } catch {
    return undefined;
  }
}

function prepare(bump: string): void {
  const pkg = readFileSync("package.json", "utf8"),
    current = versionOf(pkg),
    version = nextVersion(current, bump),
    tag = lastStableTag(),
    subjects = git("log", "--format=%s", ...(tag ? [`${tag}..HEAD`] : []))
      .split("\n")
      .filter(Boolean);
  if (entryFor(readChangelog(), version) !== undefined)
    throw new Error(`${CHANGELOG}에 ${version} 항목이 이미 있습니다.`);
  const date = new Date().toISOString().slice(0, 10);
  writeFileSync(
    "package.json",
    pkg.replace(/"version":\s*"[^"]*"/, `"version": "${version}"`),
  );
  writeFileSync(
    CHANGELOG,
    insertEntry(
      readChangelog(),
      draftEntry(version, tag?.slice(1), date, subjects),
    ),
  );
  console.log(
    `${current} → ${version}. ${CHANGELOG} 초안을 다듬은 뒤 PR을 올리세요.`,
  );
}

/** Fails a PR that changes the version without a matching CHANGELOG entry. */
function check(base: string): void {
  const before = versionOf(git("show", `${base}:package.json`)),
    after = versionOf(readFileSync("package.json", "utf8"));
  if (before === after) {
    console.log(`버전 변경 없음 (${after}).`);
    return;
  }
  const problems: string[] = [];
  if (!STABLE.test(after))
    problems.push(`새 버전 ${after}은 x.y.z 형식이어야 합니다.`);
  else if (compare(after, before) <= 0)
    problems.push(`새 버전 ${after}은 기존 버전 ${before}보다 커야 합니다.`);
  if (git("tag", "--list", `v${after}`))
    problems.push(`태그 v${after}가 이미 있습니다.`);
  const entry = entryFor(readChangelog(), after);
  if (entry === undefined)
    problems.push(`${CHANGELOG}에 \`## [${after}]\` 항목이 없습니다.`);
  else if (!/^- /m.test(entry))
    problems.push(`${CHANGELOG}의 ${after} 항목이 비어 있습니다.`);
  if (problems.length) {
    for (const p of problems) console.log(`::error file=${CHANGELOG}::${p}`);
    process.exit(1);
  }
  console.log(
    `${before} → ${after}: 병합하면 v${after} 태그와 릴리스가 만들어집니다.`,
  );
}

function notes(version: string): void {
  const entry = entryFor(readChangelog(), version);
  if (entry) console.log(entry);
}

if (import.meta.main) {
  const [command, arg] = process.argv.slice(2);
  try {
    if (command === "prepare" && arg) prepare(arg);
    else if (command === "check" && arg) check(arg);
    else if (command === "notes" && arg) notes(arg);
    else {
      console.error(
        "사용법: node scripts/release.ts <prepare major|minor|patch|x.y.z | check <base-ref> | notes x.y.z>",
      );
      process.exit(2);
    }
  } catch (error) {
    console.error((error as Error).message);
    process.exit(1);
  }
}
