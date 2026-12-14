/**
 * SSR-safe W3C WebMCP bridge (https://webmachinelearning.github.io/webmcp/#modelcontext)
 *
 * Resolves `document.modelContext ?? navigator.modelContext` per the W3C WebMCP
 * specification, validates JSON-Schema tool arguments at runtime, and enforces
 * a fail-closed security boundary (no cookie/storage access, no checkout or
 * money mutations).
 */

import { deepCloneAndFreeze } from './ui-sdk-core'

export type JsonSchemaType =
  | 'string'
  | 'number'
  | 'integer'
  | 'boolean'
  | 'array'
  | 'object'

export interface WebMcpJsonSchemaProperty {
  type: JsonSchemaType
  description?: string
  enum?: readonly (string | number | boolean)[]
  minLength?: number
  maxLength?: number
  minimum?: number
  maximum?: number
  pattern?: string
  items?: {
    type: Exclude<JsonSchemaType, 'array' | 'object'>
  }
}

export interface WebMcpJsonSchema {
  type: 'object'
  required?: readonly string[]
  additionalProperties?: boolean
  properties?: Record<string, WebMcpJsonSchemaProperty>
}

export interface WebMcpToolAnnotations {
  readOnlyHint: boolean
  destructiveHint?: boolean
  idempotentHint?: boolean
  openWorldHint?: boolean
  uiNavigationOnly?: boolean
}

export interface WebMcpSurfaceTool {
  name: string
  description: string
  inputSchema: WebMcpJsonSchema
  annotations: WebMcpToolAnnotations
  execute: (
    validatedArgs: Readonly<Record<string, unknown>>,
  ) => unknown | Promise<unknown>
}

export interface NativeModelContextTool {
  name: string
  description: string
  inputSchema: WebMcpJsonSchema
  annotations?: WebMcpToolAnnotations
  execute: (rawArgs: Record<string, unknown>) => Promise<unknown>
}

export interface NativeModelContext {
  registerTool?: (tool: NativeModelContextTool) => void
  unregisterTool?: (name: string) => void
  provideContext?: (options: { tools: NativeModelContextTool[] }) => void
}

export type WebMcpHostSource =
  | 'document.modelContext'
  | 'navigator.modelContext'
  | 'memory-shim'

export interface WebMcpValidationResult {
  readonly valid: boolean
  readonly errors: readonly string[]
  readonly sanitizedArgs: Readonly<Record<string, unknown>>
}

export interface WebMcpExecutionReceipt {
  readonly ok: boolean
  readonly tool: string
  readonly host: WebMcpHostSource
  readonly timestamp: string
  readonly data?: unknown
  readonly code?:
    | 'UNKNOWN_TOOL'
    | 'POLICY_BLOCKED'
    | 'SCHEMA_INVALID'
    | 'EXECUTION_ERROR'
  readonly error?: string
}

export interface WebMcpSurfaceHandle {
  readonly active: boolean
  readonly host: WebMcpHostSource
  readonly registeredTools: readonly string[]
  readonly rejectedTools: readonly { readonly name: string; readonly reason: string }[]
  invoke: (
    toolName: string,
    rawArgs?: unknown,
  ) => Promise<Readonly<WebMcpExecutionReceipt>>
  dispose: () => void
}

export interface ModelContextEnvironment {
  document?: unknown
  navigator?: unknown
}

const FORBIDDEN_TOOL_TOKEN_RE =
  /(?:^|[_.:/\s-])(cookie|cookies|localstorage|sessionstorage|indexeddb|document\.cookie|checkout|payment|payments|billing|charge|purchase|stripe|wallet|transfer|refund|order[_-]?submit|credential|credentials|password|bearer|secret)(?:$|[_.:/\s-])/i

const FORBIDDEN_ARG_VALUE_RE =
  /\b(document\.cookie|localStorage|sessionStorage|indexedDB|window\.cookieStore|stripe\.confirmPayment|checkout\/session)\b/i

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false
  }
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function containsPrototypePollutionKey(value: unknown, depth = 0): boolean {
  if (depth > 10 || value === null || typeof value !== 'object') return false
  if (Array.isArray(value)) {
    return value.some((entry) => containsPrototypePollutionKey(entry, depth + 1))
  }
  if (
    Object.prototype.hasOwnProperty.call(value, '__proto__') ||
    Object.prototype.hasOwnProperty.call(value, 'constructor') ||
    Object.prototype.hasOwnProperty.call(value, 'prototype')
  ) {
    return true
  }
  for (const key of Object.keys(value as Record<string, unknown>)) {
    if (containsPrototypePollutionKey((value as Record<string, unknown>)[key], depth + 1)) {
      return true
    }
  }
  return false
}

function scanArgsForForbiddenAccess(value: unknown, depth = 0): string | null {
  if (depth > 10 || value === null || value === undefined) return null
  if (typeof value === 'string') {
    if (FORBIDDEN_ARG_VALUE_RE.test(value)) {
      return 'Argument payload references a restricted browser storage, cookie, or checkout API.'
    }
    return null
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const hit = scanArgsForForbiddenAccess(item, depth + 1)
      if (hit) return hit
    }
    return null
  }
  if (typeof value === 'object') {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_TOOL_TOKEN_RE.test(k)) {
        return `Argument key "${k}" touches a restricted storage, credential, or payment field.`
      }
      const hit = scanArgsForForbiddenAccess(v, depth + 1)
      if (hit) return hit
    }
  }
  return null
}

/**
 * Resolve `document.modelContext ?? navigator.modelContext` per W3C WebMCP spec
 * (`https://webmachinelearning.github.io/webmcp/#modelcontext`).
 * Safe during SSR when `document` and `navigator` are undefined.
 */
export function resolveModelContext(env?: ModelContextEnvironment): {
  context: NativeModelContext | null
  source: WebMcpHostSource
} {
  const docCandidate =
    env && 'document' in env
      ? env.document
      : typeof document !== 'undefined'
        ? document
        : undefined
  const navCandidate =
    env && 'navigator' in env
      ? env.navigator
      : typeof navigator !== 'undefined'
        ? navigator
        : undefined

  // W3C WebMCP primary lookup: document.modelContext ?? navigator.modelContext
  const docMc = docCandidate ? (docCandidate as any).modelContext : undefined
  const navMc = navCandidate ? (navCandidate as any).modelContext : undefined
  const mc: NativeModelContext | undefined = docMc ?? navMc

  if (mc && typeof mc === 'object') {
    return {
      context: mc,
      source: docMc ? 'document.modelContext' : 'navigator.modelContext',
    }
  }

  return {
    context: null,
    source: 'memory-shim',
  }
}

export function evaluateToolSecurityPolicy(
  tool: Pick<WebMcpSurfaceTool, 'name' | 'description' | 'annotations'>,
  rawArgs?: unknown,
): { allowed: true } | { allowed: false; reason: string } {
  if (!/^[a-z][a-z0-9_.-]{1,63}$/.test(tool.name)) {
    return {
      allowed: false,
      reason: `Tool name "${tool.name}" must be 2-64 lowercase identifier characters.`,
    }
  }

  if (FORBIDDEN_TOOL_TOKEN_RE.test(tool.name)) {
    return {
      allowed: false,
      reason: `Tool "${tool.name}" is blocked by fail-closed policy (restricted storage, credential, or payment operation).`,
    }
  }

  if (tool.annotations.destructiveHint === true) {
    return {
      allowed: false,
      reason: `Tool "${tool.name}" marks destructiveHint=true; public WebMCP surfaces only permit read-only or UI navigation tools.`,
    }
  }

  const isReadOnlyOrUiNav =
    tool.annotations.readOnlyHint === true ||
    tool.annotations.uiNavigationOnly === true
  if (!isReadOnlyOrUiNav) {
    return {
      allowed: false,
      reason: `Tool "${tool.name}" must declare readOnlyHint=true or uiNavigationOnly=true.`,
    }
  }

  if (rawArgs !== undefined) {
    if (containsPrototypePollutionKey(rawArgs)) {
      return {
        allowed: false,
        reason: 'Arguments contain forbidden prototype keys.',
      }
    }
    const argViolation = scanArgsForForbiddenAccess(rawArgs)
    if (argViolation) {
      return {
        allowed: false,
        reason: argViolation,
      }
    }
  }

  return { allowed: true }
}

export function validateWebMcpArgs(
  schema: WebMcpJsonSchema,
  rawArgs: unknown = {},
): WebMcpValidationResult {
  const candidate = rawArgs === undefined ? {} : rawArgs
  if (!isPlainRecord(candidate)) {
    return deepCloneAndFreeze({
      valid: false,
      errors: ['Tool arguments must be a JSON object.'],
      sanitizedArgs: {},
    })
  }

  if (containsPrototypePollutionKey(candidate)) {
    return deepCloneAndFreeze({
      valid: false,
      errors: ['Tool arguments must not contain prototype keys.'],
      sanitizedArgs: {},
    })
  }

  const errors: string[] = []
  const properties = schema.properties ?? {}
  const required = schema.required ?? []

  for (const reqKey of required) {
    if (!Object.prototype.hasOwnProperty.call(candidate, reqKey) || candidate[reqKey] === undefined) {
      errors.push(`Missing required property "${reqKey}".`)
    }
  }

  if (schema.additionalProperties === false) {
    for (const key of Object.keys(candidate)) {
      if (!Object.prototype.hasOwnProperty.call(properties, key)) {
        errors.push(`Additional property "${key}" is not permitted by schema.`)
      }
    }
  }

  const sanitized: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(candidate)) {
    if (value === undefined) continue
    const propSchema = properties[key]
    if (!propSchema) {
      if (schema.additionalProperties !== false) {
        sanitized[key] = value
      }
      continue
    }

    if (propSchema.type === 'string') {
      if (typeof value !== 'string') {
        errors.push(`Property "${key}" expected string, received ${typeof value}.`)
        continue
      }
      if (propSchema.minLength !== undefined && value.length < propSchema.minLength) {
        errors.push(`Property "${key}" length must be >= ${propSchema.minLength}.`)
      }
      if (propSchema.maxLength !== undefined && value.length > propSchema.maxLength) {
        errors.push(`Property "${key}" length must be <= ${propSchema.maxLength}.`)
      }
      if (propSchema.pattern) {
        const regex = new RegExp(propSchema.pattern)
        if (!regex.test(value)) {
          errors.push(`Property "${key}" does not match pattern ${propSchema.pattern}.`)
        }
      }
    } else if (propSchema.type === 'number') {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        errors.push(`Property "${key}" expected finite number.`)
        continue
      }
      if (propSchema.minimum !== undefined && value < propSchema.minimum) {
        errors.push(`Property "${key}" must be >= ${propSchema.minimum}.`)
      }
      if (propSchema.maximum !== undefined && value > propSchema.maximum) {
        errors.push(`Property "${key}" must be <= ${propSchema.maximum}.`)
      }
    } else if (propSchema.type === 'integer') {
      if (typeof value !== 'number' || !Number.isInteger(value)) {
        errors.push(`Property "${key}" expected integer.`)
        continue
      }
      if (propSchema.minimum !== undefined && value < propSchema.minimum) {
        errors.push(`Property "${key}" must be >= ${propSchema.minimum}.`)
      }
      if (propSchema.maximum !== undefined && value > propSchema.maximum) {
        errors.push(`Property "${key}" must be <= ${propSchema.maximum}.`)
      }
    } else if (propSchema.type === 'boolean') {
      if (typeof value !== 'boolean') {
        errors.push(`Property "${key}" expected boolean, received ${typeof value}.`)
        continue
      }
    } else if (propSchema.type === 'array') {
      if (!Array.isArray(value)) {
        errors.push(`Property "${key}" expected array.`)
        continue
      }
      if (propSchema.items) {
        const itemType = propSchema.items.type
        for (let i = 0; i < value.length; i += 1) {
          const item = value[i]
          const ok =
            itemType === 'integer'
              ? typeof item === 'number' && Number.isInteger(item)
              : typeof item === itemType
          if (!ok) {
            errors.push(`Property "${key}[${i}]" expected ${itemType}.`)
          }
        }
      }
    } else if (propSchema.type === 'object') {
      if (!isPlainRecord(value)) {
        errors.push(`Property "${key}" expected plain object.`)
        continue
      }
    }

    if (
      propSchema.enum &&
      !propSchema.enum.includes(value as string | number | boolean)
    ) {
      errors.push(
        `Property "${key}" must be one of [${propSchema.enum.join(', ')}].`,
      )
    }

    sanitized[key] = value
  }

  return deepCloneAndFreeze({
    valid: errors.length === 0,
    errors,
    sanitizedArgs: sanitized,
  })
}

export function registerWebMcpSurface(
  tools: readonly WebMcpSurfaceTool[],
  env?: ModelContextEnvironment,
): WebMcpSurfaceHandle {
  const { context, source } = resolveModelContext(env)
  const acceptedTools = new Map<string, WebMcpSurfaceTool>()
  const rejectedTools: { name: string; reason: string }[] = []
  const nativeRegisteredNames: string[] = []

  const invoke = async (
    toolName: string,
    rawArgs: unknown = {},
  ): Promise<Readonly<WebMcpExecutionReceipt>> => {
    const timestamp = new Date().toISOString()
    const tool = acceptedTools.get(toolName)

    if (!tool) {
      const blockedHit = rejectedTools.find((entry) => entry.name === toolName)
      if (blockedHit) {
        return deepCloneAndFreeze({
          ok: false,
          tool: toolName,
          host: source,
          timestamp,
          code: 'POLICY_BLOCKED',
          error: blockedHit.reason,
        })
      }
      return deepCloneAndFreeze({
        ok: false,
        tool: toolName,
        host: source,
        timestamp,
        code: 'UNKNOWN_TOOL',
        error: `Tool "${toolName}" is not registered on this WebMCP surface.`,
      })
    }

    const runtimePolicy = evaluateToolSecurityPolicy(tool, rawArgs)
    if (!runtimePolicy.allowed) {
      return deepCloneAndFreeze({
        ok: false,
        tool: toolName,
        host: source,
        timestamp,
        code: 'POLICY_BLOCKED',
        error: runtimePolicy.reason,
      })
    }

    const validation = validateWebMcpArgs(tool.inputSchema, rawArgs)
    if (!validation.valid) {
      return deepCloneAndFreeze({
        ok: false,
        tool: toolName,
        host: source,
        timestamp,
        code: 'SCHEMA_INVALID',
        error: validation.errors.join(' '),
      })
    }

    try {
      const data = await tool.execute(validation.sanitizedArgs)
      return deepCloneAndFreeze({
        ok: true,
        tool: toolName,
        host: source,
        timestamp,
        data,
      })
    } catch (err) {
      return deepCloneAndFreeze({
        ok: false,
        tool: toolName,
        host: source,
        timestamp,
        code: 'EXECUTION_ERROR',
        error: err instanceof Error ? err.message : 'WebMCP tool execution failed.',
      })
    }
  }

  for (const tool of tools) {
    const check = evaluateToolSecurityPolicy(tool)
    if (!check.allowed) {
      rejectedTools.push({ name: tool.name, reason: check.reason })
      continue
    }
    acceptedTools.set(tool.name, tool)

    if (context && typeof context.registerTool === 'function') {
      try {
        context.registerTool({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
          annotations: tool.annotations,
          execute: async (rawArgs) => {
            const receipt = await invoke(tool.name, rawArgs)
            if (!receipt.ok) {
              throw new Error(receipt.error ?? 'WebMCP tool call rejected.')
            }
            return receipt.data
          },
        })
        nativeRegisteredNames.push(tool.name)
      } catch {
        // Ignore duplicate host registration errors cleanly.
      }
    }
  }

  return {
    active: context !== null && nativeRegisteredNames.length > 0,
    host: source,
    registeredTools: Object.freeze([...acceptedTools.keys()]),
    rejectedTools: deepCloneAndFreeze(rejectedTools),
    invoke,
    dispose() {
      if (context && typeof context.unregisterTool === 'function') {
        for (const name of nativeRegisteredNames) {
          try {
            context.unregisterTool(name)
          } catch {
            // Ignore teardown errors cleanly.
          }
        }
      }
      acceptedTools.clear()
    },
  }
}
