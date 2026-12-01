export function safeRelativeRedirect(candidate: string | null | undefined, fallback = '/'): string {
  if (!candidate || !candidate.startsWith('/') || candidate.startsWith('//') || candidate.includes('\\') || /[\u0000-\u001f\u007f]/.test(candidate)) {
    return fallback
  }
  try {
    const parsed = new URL(candidate, 'https://redirect.invalid')
    if (parsed.origin !== 'https://redirect.invalid') return fallback
    return `${parsed.pathname}${parsed.search}${parsed.hash}`
  } catch {
    return fallback
  }
}

export function getMainFrontendUrl(): string {
  return process.env.NEXT_PUBLIC_FRONTEND_APP_URL?.trim() || 'http://localhost:3001'
}

export function safeAppRedirect(
  candidate: string | null | undefined,
  fallback?: string,
  extraAllowedUrls?: string[],
): string {
  const resolvedFallback = fallback || getMainFrontendUrl()
  if (!candidate || /[\u0000-\u001f\u007f]/.test(candidate) || candidate.includes('\\')) {
    return resolvedFallback
  }

  if (candidate.startsWith('/') && !candidate.startsWith('//')) {
    return safeRelativeRedirect(candidate, resolvedFallback)
  }

  const allowedOrigins = new Set<string>()
  const sources = [
    resolvedFallback,
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.NEXT_PUBLIC_FRONTEND_APP_URL,
    ...(extraAllowedUrls ?? []),
  ]
  for (const raw of sources) {
    if (!raw) continue
    try {
      allowedOrigins.add(new URL(raw).origin)
    } catch {
      // Ignore invalid origin strings
    }
  }

  try {
    const parsed = new URL(candidate)
    if (parsed.username || parsed.password) return resolvedFallback
    if (!['http:', 'https:'].includes(parsed.protocol)) return resolvedFallback
    if (allowedOrigins.has(parsed.origin)) {
      return parsed.toString()
    }
  } catch {
    return resolvedFallback
  }

  return resolvedFallback
}
