"use client";

import { forwardRef, useCallback, useRef } from "react";
import { twMerge } from "tailwind-merge";

export interface CodeEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
}

const CodeEditor = forwardRef<HTMLTextAreaElement, CodeEditorProps>(
  (
    {
      value = "",
      onChange,
      placeholder = "// paste your code here...",
      className,
    },
    ref,
  ) => {
    const lineNumbersRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const combinedRef = useCallback(
      (el: HTMLTextAreaElement | null) => {
        (
          textareaRef as React.MutableRefObject<HTMLTextAreaElement | null>
        ).current = el;
        if (typeof ref === "function") ref(el);
        else if (ref)
          (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current =
            el;
      },
      [ref],
    );

    const handleScroll = () => {
      if (lineNumbersRef.current && textareaRef.current) {
        lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
      }
    };

    const lineCount = Math.max(value.split("\n").length, 16);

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
        </div>

        {/* Editor body */}
        <div className="flex h-90 bg-code-input">
          {/* Line numbers */}
          <div
            ref={lineNumbersRef}
            className="flex flex-col items-end w-12 py-4 shrink-0 select-none overflow-hidden bg-surface border-r border-border"
          >
            {Array.from({ length: lineCount }, (_, i) => (
              <span
                key={i + 1}
                className="text-xs text-tertiary leading-5 pr-3 w-full text-right"
              >
                {i + 1}
              </span>
            ))}
          </div>

          {/* Editable area */}
          <textarea
            ref={combinedRef}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            onScroll={handleScroll}
            placeholder={placeholder}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            className="flex-1 bg-transparent resize-none outline-none text-xs text-syn-operator leading-5 p-4 placeholder:text-tertiary caret-accent-green"
          />
        </div>
      </div>
    );
  },
);

CodeEditor.displayName = "CodeEditor";

export { CodeEditor };
