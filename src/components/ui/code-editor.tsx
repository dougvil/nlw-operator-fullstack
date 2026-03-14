"use client";

import {
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import type { BundledLanguage, Highlighter } from "shiki";
import { twMerge } from "tailwind-merge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { detectLanguage } from "@/lib/code-editor/detect-language";
import { getHighlighter } from "@/lib/code-editor/highlighter";
import {
  AUTO_DETECT_VALUE,
  type CodeLanguage,
  LANGUAGES,
} from "@/lib/code-editor/languages";

export interface CodeEditorProps {
  ref?: Ref<HTMLTextAreaElement>;
  value?: string;
  onChange?: (value: string) => void;
  /** "auto" triggers automatic detection; any other value is a fixed override */
  language?: string;
  onLanguageChange?: (lang: string) => void;
  placeholder?: string;
  className?: string;
  maxLength?: number;
}

const EDITOR_FONT = "font-jetbrains text-[13px] leading-5 tracking-normal";
const EDITOR_PADDING = "p-4";

function CodeEditor({
  ref,
  value = "",
  onChange,
  language = AUTO_DETECT_VALUE,
  onLanguageChange,
  placeholder = "// paste your code here...",
  className,
  maxLength,
}: CodeEditorProps) {
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const preRef = useRef<HTMLDivElement>(null);
  const internalRef = useRef<HTMLTextAreaElement>(null);
  // biome-ignore lint/style/noNonNullAssertion: ref is attached during commit phase, before factory runs
  useImperativeHandle(ref, () => internalRef.current!);

  const [highlighter, setHighlighter] = useState<Highlighter | null>(null);
  const [highlighted, setHighlighted] = useState("");
  // activeLang is the resolved lang (after auto-detection or manual selection)
  const [activeLang, setActiveLang] = useState<BundledLanguage>("javascript");
  // selectedValue is what the <Select> shows ("auto" or a concrete lang id)
  const [selectedValue, setSelectedValue] = useState(language);

  // Init Shiki highlighter once
  useEffect(() => {
    getHighlighter().then(setHighlighter);
  }, []);

  // Sync selectedValue when the language prop changes externally
  useEffect(() => {
    setSelectedValue(language);
  }, [language]);

  // Re-highlight whenever content, active language, or highlighter changes
  useEffect(() => {
    if (!highlighter || !value) {
      setHighlighted("");
      return;
    }
    const html = highlighter.codeToHtml(value, {
      lang: activeLang,
      theme: "vesper",
    });
    setHighlighted(html);
  }, [highlighter, value, activeLang]);

  // Auto-detect language when selectedValue is "auto"
  useEffect(() => {
    if (selectedValue !== AUTO_DETECT_VALUE) return;
    detectLanguage(value, (detected) => {
      setActiveLang(detected);
    });
  }, [value, selectedValue]);

  // When user picks a concrete language, apply it immediately
  const handleLanguageChange = (val: string) => {
    setSelectedValue(val);
    onLanguageChange?.(val);
    if (val === AUTO_DETECT_VALUE) {
      detectLanguage(value, setActiveLang, 0);
    } else {
      setActiveLang(val as BundledLanguage);
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = e.currentTarget.scrollTop;
    }
    if (preRef.current) {
      preRef.current.scrollTop = e.currentTarget.scrollTop;
      preRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
  };

  const lineCount = Math.max(value.split("\n").length, 16);
  const isOverLimit = maxLength != null && value.length > maxLength;

  // Label shown next to the dots when auto-detecting
  const displayLang: CodeLanguage | undefined =
    selectedValue === AUTO_DETECT_VALUE
      ? LANGUAGES.find((l) => l.id === activeLang)
      : LANGUAGES.find((l) => l.id === selectedValue);

  return (
    <div
      className={twMerge(
        "border border-border overflow-hidden font-(family-name:--font-jetbrains-mono) text-[13px]",
        className,
      )}
    >
      {/* Window chrome */}
      <div className="flex items-center gap-2 h-10 px-4 border-b border-border bg-surface shrink-0">
        <span className="size-3 rounded-full bg-[#ef4444] shrink-0" />
        <span className="size-3 rounded-full bg-[#f59e0b] shrink-0" />
        <span className="size-3 rounded-full bg-[#10b981] shrink-0" />
        <span className="flex-1" />
        {/* Language selector */}
        <Select value={selectedValue} onValueChange={handleLanguageChange}>
          <SelectTrigger className="h-7 w-auto min-w-32 rounded-md border-border bg-elevated px-2 py-0 text-xs text-muted-foreground focus:outline-1 [&>span]:line-clamp-1">
            <SelectValue>
              {selectedValue === AUTO_DETECT_VALUE
                ? `Auto${displayLang ? ` — ${displayLang.label}` : ""}`
                : (displayLang?.label ?? selectedValue)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="font-(family-name:--font-geist-sans)">
            <SelectItem value={AUTO_DETECT_VALUE}>Auto-detect</SelectItem>
            {LANGUAGES.map((lang) => (
              <SelectItem key={lang.id} value={lang.id}>
                {lang.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Editor body */}
      <div className="flex h-90 bg-code-input">
        {/* Line numbers */}
        <div
          ref={lineNumbersRef}
          className="flex flex-col items-end w-12 py-4 shrink-0 select-none overflow-hidden bg-surface border-r border-border"
        >
          {Array.from({ length: lineCount }, (_, i) => i + 1).map((n) => (
            <span
              key={n}
              className="text-xs text-tertiary leading-5 pr-3 w-full text-right"
            >
              {n}
            </span>
          ))}
        </div>

        {/* Overlay area: highlighted pre + transparent textarea */}
        <div className="relative flex-1 overflow-hidden">
          {/* Shiki-rendered highlight layer */}
          <div
            ref={preRef}
            aria-hidden
            // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted Shiki output
            dangerouslySetInnerHTML={{ __html: highlighted }}
            className={twMerge(
              "absolute inset-0 overflow-hidden pointer-events-none select-none",
              EDITOR_FONT,
              EDITOR_PADDING,
              // Shiki sets its own bg color on <pre> — reset to transparent
              "[&>pre]:bg-transparent! [&>pre]:m-0 [&>pre]:p-0 [&>pre]:font-[inherit]! [&>pre]:text-inherit! [&>pre]:leading-[inherit]!",
              // Shiki wraps in <code> — block display removes baseline offset; keep whitespace & font
              "[&>pre>code]:block! [&>pre>code]:whitespace-pre [&>pre>code]:font-[inherit]! [&>pre>code]:text-inherit! [&>pre>code]:leading-[inherit]!",
            )}
          />
          {/* Editable textarea on top — transparent text, visible cursor */}
          <textarea
            ref={internalRef}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            onScroll={handleScroll}
            placeholder={!highlighted ? placeholder : ""}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            className={twMerge(
              "relative z-10 w-full h-full bg-transparent resize-none outline-none whitespace-pre overflow-x-auto",
              "text-transparent caret-accent-green placeholder:text-tertiary",
              EDITOR_FONT,
              EDITOR_PADDING,
            )}
          />
        </div>
      </div>

      {/* Character counter */}
      {maxLength != null && (
        <div
          className={twMerge(
            "flex items-center justify-between px-4 py-2 border-t border-border bg-surface font-(family-name:--font-jetbrains-mono) text-xs",
            isOverLimit ? "text-accent-red" : "text-muted-foreground",
          )}
        >
          {isOverLimit ? (
            <span>{"// character limit exceeded"}</span>
          ) : (
            <span />
          )}
          <span>
            {value.length}/{maxLength}
          </span>
        </div>
      )}
    </div>
  );
}

export { CodeEditor };
