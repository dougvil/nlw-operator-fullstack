"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/components/ui/code-editor";
import { Switch } from "@/components/ui/switch";
import { languageEnum } from "@/db/schema/submissions";
import { detectLanguage } from "@/lib/code-editor/detect-language";
import { useTRPC } from "@/trpc/client";

const MAX_CODE_LENGTH = 5000;

type SubmissionLanguage = (typeof languageEnum.enumValues)[number];

function toSubmissionLanguage(lang: string): SubmissionLanguage {
  return (languageEnum.enumValues as readonly string[]).includes(lang)
    ? (lang as SubmissionLanguage)
    : "other";
}

export function HomeCodeSection() {
  const [code, setCode] = useState("");
  const [roastMode, setRoastMode] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isOverLimit = code.length > MAX_CODE_LENGTH;
  const isEmpty = !code.trim();

  const router = useRouter();
  const trpc = useTRPC();
  const { mutate, isPending } = useMutation(
    trpc.submissions.create.mutationOptions({
      onSuccess: ({ id }) => {
        setError(null);
        router.push(`/roast/${id}`);
      },
      onError: () => {
        setError("Something went wrong. Please try again.");
      },
    }),
  );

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
            {/* maximum sarcasm enabled */}
          </span>
        </div>
        <Button
          variant="accent"
          size="default"
          disabled={isPending || isOverLimit || isEmpty}
          onClick={() =>
            detectLanguage(
              code,
              (lang) => {
                mutate({
                  code,
                  language: toSubmissionLanguage(lang),
                  roast_mode: roastMode,
                });
              },
              0,
            )
          }
        >
          {isPending ? "$ roasting..." : "$ roast_my_code"}
        </Button>
      </div>
      {error && (
        <p className="font-(family-name:--font-ibm-plex-mono) text-xs text-accent-red">
          {error}
        </p>
      )}
    </>
  );
}
