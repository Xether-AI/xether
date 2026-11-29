import { describe, expect, it } from 'vitest'
import { safeAppRedirect, safeRelativeRedirect } from '@/lib/security/redirect'

describe('safeRelativeRedirect', () => {
  it('accepts same-origin relative paths and preserves query/hash', () => {
    expect(safeRelativeRedirect('/dashboard?tab=data#recent')).toBe('/dashboard?tab=data#recent')
  })

  it.each(['https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)', '\n/login'])('falls back for unsafe redirect %s', (value) => {
    expect(safeRelativeRedirect(value, '/')).toBe('/')
  })
})

describe('safeAppRedirect', () => {
  it('accepts configured Main Frontend URL and preserves path', () => {
    expect(
      safeAppRedirect('http://localhost:3001/pipelines/12', 'http://localhost:3001', ['http://localhost:3001']),
    ).toBe('http://localhost:3001/pipelines/12')
  })

  it('accepts safe relative paths', () => {
    expect(safeAppRedirect('/datasets', 'http://localhost:3001')).toBe('/datasets')
  })

  it('rejects untrusted external origins and credentials', () => {
    expect(safeAppRedirect('https://evil.example/steal', 'http://localhost:3001')).toBe('http://localhost:3001')
    expect(safeAppRedirect('http://user:pass@localhost:3001', 'http://localhost:3001', ['http://localhost:3001'])).toBe('http://localhost:3001')
    expect(safeAppRedirect('//evil.example', 'http://localhost:3001')).toBe('http://localhost:3001')
  })
})
