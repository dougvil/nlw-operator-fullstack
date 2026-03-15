import { type BundledLanguage, codeToHtml } from "shiki"
import { twMerge } from "tailwind-merge"

interface CodeBlockHeaderProps {
  fileName?: string
  className?: string
}

interface CodeBlockProps {
  code: string
  lang?: BundledLanguage
  className?: string
}

function CodeBlockHeader({ fileName, className }: CodeBlockHeaderProps) {
  return (
    <div
      className={twMerge(
        "flex items-center gap-3 h-10 px-4 border-b border-border shrink-0 bg-[#101010]",
        className,
      )}
    >
      <span className="size-2.5 rounded-full bg-[#ef4444] shrink-0" />
      <span className="size-2.5 rounded-full bg-[#f59e0b] shrink-0" />
      <span className="size-2.5 rounded-full bg-[#10b981] shrink-0" />
      <span className="flex-1" />
      {fileName && <span className="text-tertiary text-xs">{fileName}</span>}
    </div>
  )
}

async function CodeBlock({
  code,
  lang = "javascript",
  className,
}: CodeBlockProps) {
  const html = await codeToHtml(code, {
    lang,
    theme: "vesper",
  })

  return (
    <div
      className={twMerge(
        "border border-border overflow-hidden font-mono text-[13px]",
        className,
      )}
    >
      {/* Shiki output — vesper theme sets its own background */}
      <div
        // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted Shiki output
        dangerouslySetInnerHTML={{ __html: html }}
        className="[&>pre]:p-4 [&>pre]:m-0 [&>pre]:overflow-x-auto [&>pre]:leading-relaxed"
      />
    </div>
  )
}

export {
  CodeBlock,
  CodeBlockHeader,
  type CodeBlockHeaderProps,
  type CodeBlockProps,
}
