import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH: string = "/output/entry.txt";
const MIN_CHARS: number = 1;
const MAX_CHARS: number = 140;
const FILE_MODE: number = 0o644;
const LINE_BREAK_PATTERN: RegExp = /[\r\n\u0085\u2028\u2029]/;

const EXCUSE: string =
  "Sorry I'm late — my alarm clock filed for a promotion and refused to work weekends, weekdays, or today.";

function validateAndEncodeEntry(text: string): Buffer {
  if (LINE_BREAK_PATTERN.test(text)) {
    throw new Error("Entry must be a single line with no line breaks.");
  }

  if (text.trim().length === 0) {
    throw new Error("Entry must not be empty or whitespace-only.");
  }

  const codePointCount: number = Array.from(text).length;
  if (
    codePointCount < MIN_CHARS ||
    codePointCount > MAX_CHARS ||
    text.length < MIN_CHARS ||
    text.length > MAX_CHARS
  ) {
    throw new Error(
      `Entry length must be between ${MIN_CHARS} and ${MAX_CHARS} characters; got ${codePointCount} code points (${text.length} code units).`,
    );
  }

  const encoded: Buffer = Buffer.from(text, "utf8");
  const decoded: string = new TextDecoder("utf-8", { fatal: true }).decode(
    encoded,
  );
  if (decoded !== text) {
    throw new Error("Entry contains invalid UTF-8 / lone surrogate characters.");
  }

  return encoded;
}

function main(): void {
  const payload: Buffer = validateAndEncodeEntry(EXCUSE);
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, payload, { mode: FILE_MODE });
  chmodSync(OUTPUT_PATH, FILE_MODE);
}

main();
