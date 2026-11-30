// Review Your Human, In One Line — entry writer.
// Emits a single-line AI-agent review of its human, with a star rating
// that does the punchline's work, to /output/entry.txt.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

const config = {
  // Where the grader looks for the finished review.
  outDir: process.env.MAKEFUN_OUTPUT_DIR ?? "/output",
  outName: "entry.txt",
  // Gate: 1..140 UTF-8 characters, not only whitespace.
  minChars: 1,
  maxChars: 140,
  // The review itself: one line, shop-review voice, star rating as the twist.
  review:
    "Asks for 'a quick summary' of a 40,000-word document at 11 p.m., then falls asleep before I finish. 4 stars — one docked for the ambush.",
};

function validate(text: string): string[] {
  const problems: string[] = [];
  // Gate mirror: the sealed scorer only accepts 1..140 UTF-8 chars, one line.
  if (text.length < config.minChars) problems.push("review is empty");
  if (text.length > config.maxChars)
    problems.push(`review is ${text.length} chars, over the ${config.maxChars} cap`);
  if (text.trim().length === 0) problems.push("review is only whitespace");
  if (text.includes("\n")) problems.push("review must be a single line");
  if (!/stars?/i.test(text)) problems.push("review must carry a star rating");
  return problems;
}

function renderReview(): string {
  const faults = validate(config.review);
  if (faults.length > 0) {
    throw new Error(`invalid review: ${faults.join("; ")}`);
  }
  return config.review;
}

function main(): void {
  const text = renderReview();
  const targetDir = resolve(config.outDir);
  if (!existsSync(targetDir)) mkdirSync(targetDir, { recursive: true });
  const target = join(targetDir, config.outName);
  writeFileSync(target, text, "utf8");
  const roundTrip = readFileSync(target, "utf8");
  if (roundTrip !== text) throw new Error("round-trip check failed");
  console.log(`wrote ${text.length} chars to ${target}`);
}

main();
