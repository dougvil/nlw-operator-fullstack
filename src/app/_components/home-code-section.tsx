"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { CodeEditor } from "@/components/ui/code-editor"
import { Switch } from "@/components/ui/switch"

const MAX_CODE_LENGTH = 5000

export function HomeCodeSection() {
  const [code, setCode] = useState("")
  const [roastMode, setRoastMode] = useState(true)
  const isOverLimit = code.length > MAX_CODE_LENGTH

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
        <Button variant="accent" size="default" disabled={isOverLimit}>
          $ roast_my_code
        </Button>
      </div>
    </>
  )
}
