import type { BundledLanguage } from "shiki"

export interface CodeLanguage {
  id: BundledLanguage
  label: string
  /** aliases that highlight.js may return for auto-detection */
  hljsAliases?: string[]
}

export const LANGUAGES: CodeLanguage[] = [
  { id: "javascript", label: "JavaScript", hljsAliases: ["javascript", "js"] },
  { id: "typescript", label: "TypeScript", hljsAliases: ["typescript", "ts"] },
  { id: "jsx", label: "JSX", hljsAliases: ["jsx"] },
  { id: "tsx", label: "TSX", hljsAliases: ["tsx"] },
  { id: "html", label: "HTML", hljsAliases: ["html", "xml"] },
  { id: "css", label: "CSS", hljsAliases: ["css"] },
  { id: "json", label: "JSON", hljsAliases: ["json"] },
  { id: "yaml", label: "YAML", hljsAliases: ["yaml", "yml"] },
  { id: "python", label: "Python", hljsAliases: ["python", "py"] },
  { id: "go", label: "Go", hljsAliases: ["go", "golang"] },
  { id: "rust", label: "Rust", hljsAliases: ["rust"] },
  { id: "java", label: "Java", hljsAliases: ["java"] },
  { id: "c", label: "C", hljsAliases: ["c"] },
  { id: "cpp", label: "C++", hljsAliases: ["cpp", "c++"] },
  { id: "csharp", label: "C#", hljsAliases: ["csharp", "cs", "c#"] },
  { id: "ruby", label: "Ruby", hljsAliases: ["ruby", "rb"] },
  { id: "php", label: "PHP", hljsAliases: ["php"] },
  { id: "swift", label: "Swift", hljsAliases: ["swift"] },
  { id: "kotlin", label: "Kotlin", hljsAliases: ["kotlin"] },
  { id: "sql", label: "SQL", hljsAliases: ["sql"] },
  { id: "bash", label: "Bash", hljsAliases: ["bash", "sh", "shell"] },
  { id: "markdown", label: "Markdown", hljsAliases: ["markdown", "md"] },
  { id: "dockerfile", label: "Dockerfile", hljsAliases: ["dockerfile"] },
]

/** Shiki lang IDs for preloading in the highlighter */
export const SUPPORTED_LANG_IDS = LANGUAGES.map((l) => l.id)

/** Build a reverse map: hljs alias → Shiki language id */
const hljsToShikiMap: Record<string, BundledLanguage> = {}
for (const lang of LANGUAGES) {
  for (const alias of lang.hljsAliases ?? []) {
    hljsToShikiMap[alias] = lang.id
  }
}

/**
 * Maps an hljs-detected language name to the corresponding Shiki BundledLanguage id.
 * Falls back to "text" (plain text) when there's no match.
 */
export function hljsToShikiLang(hljsLang: string): BundledLanguage {
  return hljsToShikiMap[hljsLang.toLowerCase()] ?? ("text" as BundledLanguage)
}

export const AUTO_DETECT_VALUE = "auto"
