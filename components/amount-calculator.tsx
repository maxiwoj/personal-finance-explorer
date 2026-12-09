'use client'

import { evaluateExpression, isExpression } from '@/lib/calculator'
import { Button } from '@/components/ui/button'
import { Delete } from 'lucide-react'

const KEYS = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '.', '0', '⌫', '+'] as const
const OPERATOR_KEYS = new Set(['÷', '×', '−', '+'])

/** Keypad that builds an arithmetic expression in the amount field; "=" replaces it with the result. */
export function AmountCalculator({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const result = isExpression(value) ? evaluateExpression(value) : null

  const press = (key: string) => {
    if (key === '⌫') return onChange(value.replace(/\s*\S\s*$/, ''))
    onChange(OPERATOR_KEYS.has(key) ? `${value.trimEnd()} ${key} ` : value + key)
  }

  return (
    <div className="space-y-2 rounded-md border p-2">
      <p className="h-5 text-right text-sm text-muted-foreground" aria-live="polite">
        {result !== null ? `= ${result}` : ''}
      </p>
      <div className="grid grid-cols-4 gap-2">
        {KEYS.map(key => (
          <Button
            key={key}
            type="button"
            variant={OPERATOR_KEYS.has(key) ? 'secondary' : 'outline'}
            className="h-11 text-lg"
            onClick={() => press(key)}
            aria-label={key === '⌫' ? 'Delete last character' : undefined}
          >
            {key === '⌫' ? <Delete className="h-5 w-5" /> : key}
          </Button>
        ))}
        <Button type="button" variant="outline" className="h-11" onClick={() => onChange('')}>
          C
        </Button>
        <Button type="button" className="col-span-3 h-11 text-lg" disabled={result === null} onClick={() => result !== null && onChange(String(result))}>
          =
        </Button>
      </div>
    </div>
  )
}
