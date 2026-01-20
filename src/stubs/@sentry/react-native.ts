// Web stub for @sentry/react-native
import React from 'react'

export type Breadcrumb = {
  category?: string
  message?: string
  data?: Record<string, any>
  level?: 'fatal' | 'error' | 'warning' | 'info' | 'debug'
  timestamp?: number
}

export type SentryOptions = {
  dsn?: string
  debug?: boolean
  environment?: string
  release?: string
  sampleRate?: number
  tracesSampleRate?: number
  ignoreErrors?: (string | RegExp)[]
  beforeSend?: (event: any) => any
}

export function init(options: SentryOptions): void {
  console.log('[Web Stub] Sentry initialized with DSN:', options.dsn)
}

export function captureException(error: any, context?: any): string {
  console.error('[Sentry Stub] captureException:', error)
  return 'stub-event-id'
}

export function captureMessage(message: string, level?: string): string {
  console.log('[Sentry Stub] captureMessage:', message, level)
  return 'stub-event-id'
}

export function addBreadcrumb(breadcrumb: Breadcrumb): void {
  if (__DEV__) {
    console.log('[Sentry Stub] Breadcrumb:', breadcrumb)
  }
}

export function setUser(user: { id?: string; email?: string; username?: string } | null): void {}

export function setTag(key: string, value: string): void {}

export function setTags(tags: Record<string, string>): void {}

export function setExtra(key: string, extra: any): void {}

export function setExtras(extras: Record<string, any>): void {}

export function setContext(name: string, context: Record<string, any> | null): void {}

export function withScope(callback: (scope: any) => void): void {
  callback({
    setTag: () => {},
    setTags: () => {},
    setExtra: () => {},
    setExtras: () => {},
    setContext: () => {},
    setUser: () => {},
    setLevel: () => {},
    setFingerprint: () => {},
    addBreadcrumb: () => {},
    clearBreadcrumbs: () => {},
  })
}

export function startTransaction(context: any): any {
  return {
    finish: () => {},
    setStatus: () => {},
    setData: () => {},
    startChild: () => ({ finish: () => {} }),
  }
}

export function wrap<T extends React.ComponentType<any>>(component: T): T {
  return component
}

export const ErrorBoundary = ({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) => {
  return React.createElement(React.Fragment, null, children)
}

export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  options?: any
): React.ComponentType<P> {
  return Component
}

export const Native = {
  crash: () => console.warn('[Sentry Stub] Native.crash called'),
}

export const Severity = {
  Fatal: 'fatal',
  Error: 'error',
  Warning: 'warning',
  Info: 'info',
  Debug: 'debug',
}

export default {
  init,
  captureException,
  captureMessage,
  addBreadcrumb,
  setUser,
  setTag,
  setTags,
  setExtra,
  setExtras,
  setContext,
  withScope,
  startTransaction,
  wrap,
  ErrorBoundary,
  withErrorBoundary,
  Native,
  Severity,
}
