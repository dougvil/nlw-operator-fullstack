"use client"

import { useMutation } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { CodeEditor } from "@/components/ui/code-editor"
import { Switch } from "@/components/ui/switch"
import { detectLanguage } from "@/lib/code-editor/detect-language"
import { useTRPC } from "@/trpc/client"

const MAX_CODE_LENGTH = 5000

const VALID_LANGUAGES = [
  "javascript",
  "typescript",
  "python",
  "rust",
  "go",
  "java",
  "sql",
  "html",
  "css",
  "json",
  "bash",
  "other",
] as const

type SubmissionLanguage = (typeof VALID_LANGUAGES)[number]

function toSubmissionLanguage(lang: string): SubmissionLanguage {
  return (VALID_LANGUAGES as readonly string[]).includes(lang)
    ? (lang as SubmissionLanguage)
    : "other"
}

export function HomeCodeSection() {
  const [code, setCode] = useState("")
  const [roastMode, setRoastMode] = useState(true)
  const isOverLimit = code.length > MAX_CODE_LENGTH

  const router = useRouter()
  const trpc = useTRPC()
  const { mutate, isPending } = useMutation(
    trpc.submissions.create.mutationOptions({
      onSuccess: ({ id }) => {
        router.push(`/roast/${id}`)
      },
    }),
  )

  return (
    <>
      <CodeEditor
        value={code}
        onChange={setCode}
        placeholder={"// paste your code here..."}
        maxLength={MAX_CODE_LENGTH}
      />

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Switch
            id="roast-mode"
            checked={roastMode}
            onCheckedChange={setRoastMode}
            label={
              <span className="font-(family-name:--font-jetbrains-mono) text-sm text-accent-green">
                roast mode
              </span>
            }
            className="data-[state=checked]:bg-accent-green data-[state=checked]:border-accent-green"
          />
          <span className="font-(family-name:--font-ibm-plex-mono) text-xs text-tertiary">
            // maximum sarcasm enabled
          </span>
        </div>
        <Button
          variant="accent"
          size="default"
          disabled={isPending || isOverLimit || !code.trim()}
          onClick={() =>
            detectLanguage(
              code,
              (lang) => {
                mutate({
                  code,
                  language: toSubmissionLanguage(lang),
                  roast_mode: roastMode,
                })
              },
              0,
            )
          }
        >
          {isPending ? "$ roasting..." : "$ roast_my_code"}
        </Button>
      </div>
    </>
  )
}
