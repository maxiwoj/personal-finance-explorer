import { parseMoney } from './sheet-rows.ts'

// Arithmetic on the amount field: + − × ÷ with the usual precedence, unary minus and parentheses.
// Operands use the same number formats as amounts (12.50, 12,50, 1 234.50).

const OPERATORS: Record<string, string> = { '+': '+', '-': '-', '−': '-', '*': '*', '×': '*', 'x': '*', '/': '/', '÷': '/', ':': '/' }

type Token = { type: 'num'; value: number } | { type: 'op'; value: string } | { type: 'paren'; value: '(' | ')' }

function tokenize(text: string): Token[] | null {
  const tokens: Token[] = []
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (/\s/.test(ch)) { i++; continue }
    if (ch === '(' || ch === ')') { tokens.push({ type: 'paren', value: ch }); i++; continue }
    if (OPERATORS[ch.toLowerCase()]) { tokens.push({ type: 'op', value: OPERATORS[ch.toLowerCase()] }); i++; continue }
    if (/[\d.,]/.test(ch)) {
      // Spaces between digits are thousands separators, so they stay inside the number
      const match = /^[\d.,]+(?:\s+\d[\d.,]*)*/.exec(text.slice(i))!
      const value = /\d/.test(match[0]) ? parseMoney(match[0]) : null
      if (value === null) return null
      tokens.push({ type: 'num', value })
      i += match[0].length
      continue
    }
    return null
  }
  return tokens
}

/** True when the text has an operator beyond a leading sign, i.e. it needs evaluating. */
export function isExpression(text: string): boolean {
  return /[+\-−*×x/÷:()]/i.test(text.trim().replace(/^[-−]/, ''))
}

/** Evaluates the expression, rounded to cents; null when it is malformed or divides by zero. */
export function evaluateExpression(text: string): number | null {
  const parsed = tokenize(text)
  if (!parsed || parsed.length === 0) return null
  const tokens = parsed
  let pos = 0

  const peek = () => tokens[pos]
  const isOp = (t: Token | undefined, ...ops: string[]) => t?.type === 'op' && ops.includes(t.value)

  function expr(): number | null {
    let left = term()
    while (left !== null && isOp(peek(), '+', '-')) {
      const op = (tokens[pos++] as { value: string }).value
      const right = term()
      if (right === null) return null
      left = op === '+' ? left + right : left - right
    }
    return left
  }

  function term(): number | null {
    let left = factor()
    while (left !== null && isOp(peek(), '*', '/')) {
      const op = (tokens[pos++] as { value: string }).value
      const right = factor()
      if (right === null) return null
      if (op === '/' && right === 0) return null
      left = op === '*' ? left * right : left / right
    }
    return left
  }

  function factor(): number | null {
    const t = peek()
    if (!t) return null
    if (isOp(t, '-', '+')) {
      pos++
      const value = factor()
      return value === null ? null : t.value === '-' ? -value : value
    }
    if (t.type === 'num') { pos++; return t.value }
    if (t.type === 'paren' && t.value === '(') {
      pos++
      const value = expr()
      const close = peek()
      if (value === null || close?.type !== 'paren' || close.value !== ')') return null
      pos++
      return value
    }
    return null
  }

  const result = expr()
  if (result === null || pos !== tokens.length || !Number.isFinite(result)) return null
  const rounded = Math.round(result * 100) / 100
  return Object.is(rounded, -0) ? 0 : rounded
}
