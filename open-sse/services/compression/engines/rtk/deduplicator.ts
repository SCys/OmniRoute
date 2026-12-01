import { deduplicateRepeatedLinesFast } from "../../native/index.ts";

export interface DeduplicateOptions {
  threshold?: number;
}

/** Length of the run of identical lines that starts at `start` (1 when the next line differs). */
export function identicalRunLength(lines: readonly string[], start: number): number {
  let runLength = 1;
  while (start + runLength < lines.length && lines[start + runLength] === lines[start]) {
    runLength++;
  }
  return runLength;
}

export function deduplicateRepeatedLines(
  text: string,
  options: DeduplicateOptions = {}
): {
  text: string;
  collapsed: number;
} {
  return deduplicateRepeatedLinesFast(text, options);
}
