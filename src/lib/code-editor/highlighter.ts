import { createHighlighter, type Highlighter } from "shiki";
import { SUPPORTED_LANG_IDS } from "./languages";

let highlighterPromise: Promise<Highlighter> | null = null;

export function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ["vesper"],
      langs: SUPPORTED_LANG_IDS,
    });
  }
  return highlighterPromise;
}
