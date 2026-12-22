import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { evaluateExpression, isExpression } from '../lib/calculator.ts'

describe('evaluateExpression', () => {
  it('handles basic arithmetic with precedence', () => {
    assert.equal(evaluateExpression('120 - 35.50'), 84.5)
    assert.equal(evaluateExpression('10 + 2 × 3'), 16)
    assert.equal(evaluateExpression('(10 + 2) * 3'), 36)
    assert.equal(evaluateExpression('100 ÷ 3'), 33.33)
    assert.equal(evaluateExpression('100/4'), 25)
  })

  it('accepts amount formats and unicode operators', () => {
    assert.equal(evaluateExpression('12,50 + 1,25'), 13.75)
    assert.equal(evaluateExpression('1 234.50 − 234.50'), 1000)
    assert.equal(evaluateExpression('-5 + 10'), 5)
    assert.equal(evaluateExpression('− 45'), -45)
    assert.equal(evaluateExpression('10 × −2'), -20)
    assert.equal(evaluateExpression('42'), 42)
  })

  it('rounds to cents without negative zero', () => {
    assert.equal(evaluateExpression('0.1 + 0.2'), 0.3)
    assert.ok(Object.is(evaluateExpression('1 - 1'), 0))
  })

  it('rejects malformed input and division by zero', () => {
    for (const text of ['', '5 +', '× 5', '(1 + 2', '1 + 2)', '5 / 0', 'abc', '.', '5 5 +']) {
      assert.equal(evaluateExpression(text), null, text)
    }
  })
})

describe('isExpression', () => {
  it('ignores a leading sign', () => {
    assert.equal(isExpression('12.50'), false)
    assert.equal(isExpression('-12.50'), false)
    assert.equal(isExpression('10 - 2'), true)
    assert.equal(isExpression('3×4'), true)
  })
})
