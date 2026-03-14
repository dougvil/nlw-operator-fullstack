"use client"

import { useState } from "react"
import { CodeEditor } from "@/components/ui/code-editor"

const JS_SAMPLE = `function calculateTotal(items) {
  const total = items.reduce((sum, item) => {
    return sum + item.price * item.quantity
  }, 0)
  return total.toFixed(2)
}

const cart = [
  { name: "Widget", price: 9.99, quantity: 3 },
  { name: "Gadget", price: 24.95, quantity: 1 },
]

console.log(calculateTotal(cart))`

const PY_SAMPLE = `def fibonacci(n: int) -> list[int]:
    """Return the first n Fibonacci numbers."""
    seq = [0, 1]
    for _ in range(n - 2):
        seq.append(seq[-1] + seq[-2])
    return seq[:n]

print(fibonacci(10))`

export function CodeEditorDemo() {
  const [autoValue, setAutoValue] = useState(JS_SAMPLE)
  const [fixedValue, setFixedValue] = useState(PY_SAMPLE)

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div>
        <p className="text-sm text-muted-foreground mb-3">
          Auto-detect language (try pasting any code)
        </p>
        <CodeEditor value={autoValue} onChange={setAutoValue} />
      </div>
      <div>
        <p className="text-sm text-muted-foreground mb-3">
          Fixed language — Python
        </p>
        <CodeEditor
          value={fixedValue}
          onChange={setFixedValue}
          language="python"
        />
      </div>
    </div>
  )
}
