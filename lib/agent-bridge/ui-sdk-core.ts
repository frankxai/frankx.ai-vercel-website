/**
 * Zero-dependency headless UI behavior primitives (@ui-sdk/core compatible)
 * and deterministic agent state container with deep clone + recursive freeze
 * guarantees on every state read, snapshot, query, and action receipt.
 */

export type Unsubscribe = () => void
export type StateListener<T> = (state: Readonly<T>) => void

function clonePlain<T>(value: T, seen = new WeakMap<object, unknown>()): T {
  if (value === null || typeof value !== 'object') {
    return value
  }
  if (value instanceof Date) {
    return new Date(value.getTime()) as unknown as T
  }
  if (value instanceof RegExp) {
    return new RegExp(value.source, value.flags) as unknown as T
  }
  if (seen.has(value as object)) {
    return seen.get(value as object) as T
  }
  if (Array.isArray(value)) {
    const copy: unknown[] = []
    seen.set(value as object, copy)
    for (let i = 0; i < value.length; i += 1) {
      copy.push(clonePlain(value[i], seen))
    }
    return copy as unknown as T
  }
  const proto = Object.getPrototypeOf(value)
  const copy: Record<string, unknown> =
    proto === null ? Object.create(null) : {}
  seen.set(value as object, copy)
  for (const key of Object.keys(value as Record<string, unknown>)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      continue
    }
    copy[key] = clonePlain((value as Record<string, unknown>)[key], seen)
  }
  return copy as T
}

export function deepFreeze<T>(value: T, seen = new WeakSet<object>()): Readonly<T> {
  if (value === null || typeof value !== 'object') {
    return value
  }
  const target = value as object
  if (seen.has(target)) {
    return value
  }
  seen.add(target)

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      deepFreeze(value[i], seen)
    }
  } else {
    const record = value as Record<string, unknown>
    for (const key of Object.keys(record)) {
      deepFreeze(record[key], seen)
    }
  }

  return Object.freeze(value)
}

export function deepCloneAndFreeze<T>(value: T): Readonly<T> {
  let cloned: T
  if (typeof structuredClone === 'function') {
    try {
      cloned = structuredClone(value)
    } catch {
      cloned = clonePlain(value)
    }
  } else {
    cloned = clonePlain(value)
  }
  return deepFreeze(cloned)
}

// ============================================================================
// 1. Headless UI behavior primitives (@ui-sdk/core compatible)
// ============================================================================

export interface PopupStateSnapshot {
  readonly id: string
  readonly open: boolean
  readonly modal: boolean
  readonly triggerId: string | null
  readonly lastCloseReason: 'escape' | 'outside' | 'programmatic' | 'select' | null
}

export interface PopupStateOptions {
  id?: string
  initialOpen?: boolean
  modal?: boolean
}

export interface PopupController {
  readonly state: Readonly<PopupStateSnapshot>
  snapshot: () => Readonly<PopupStateSnapshot>
  open: (triggerId?: string) => Readonly<PopupStateSnapshot>
  close: (reason?: PopupStateSnapshot['lastCloseReason']) => Readonly<PopupStateSnapshot>
  toggle: (triggerId?: string) => Readonly<PopupStateSnapshot>
  getTriggerProps: (triggerId?: string) => Readonly<{
    id: string
    'aria-haspopup': 'dialog' | 'menu'
    'aria-expanded': boolean
    'aria-controls': string
  }>
  getContentProps: () => Readonly<{
    id: string
    role: 'dialog' | 'menu'
    'aria-modal': boolean | undefined
    hidden: boolean
  }>
  subscribe: (listener: StateListener<PopupStateSnapshot>) => Unsubscribe
}

export function createPopupState(options: PopupStateOptions = {}): PopupController {
  const popupId = options.id ?? 'ui-popup'
  let current: PopupStateSnapshot = {
    id: popupId,
    open: Boolean(options.initialOpen),
    modal: Boolean(options.modal),
    triggerId: null,
    lastCloseReason: null,
  }
  const listeners = new Set<StateListener<PopupStateSnapshot>>()

  const notify = (): Readonly<PopupStateSnapshot> => {
    const snap = deepCloneAndFreeze(current)
    for (const listener of listeners) {
      listener(snap)
    }
    return snap
  }

  return {
    get state() {
      return deepCloneAndFreeze(current)
    },
    snapshot() {
      return deepCloneAndFreeze(current)
    },
    open(triggerId?: string) {
      current = {
        ...current,
        open: true,
        triggerId: triggerId ?? current.triggerId,
      }
      return notify()
    },
    close(reason = 'programmatic') {
      current = {
        ...current,
        open: false,
        lastCloseReason: reason,
      }
      return notify()
    },
    toggle(triggerId?: string) {
      if (current.open) {
        current = { ...current, open: false, lastCloseReason: 'programmatic' }
      } else {
        current = { ...current, open: true, triggerId: triggerId ?? current.triggerId }
      }
      return notify()
    },
    getTriggerProps(triggerId?: string) {
      return deepCloneAndFreeze({
        id: triggerId ?? `${popupId}-trigger`,
        'aria-haspopup': current.modal ? ('dialog' as const) : ('menu' as const),
        'aria-expanded': current.open,
        'aria-controls': `${popupId}-content`,
      })
    },
    getContentProps() {
      return deepCloneAndFreeze({
        id: `${popupId}-content`,
        role: current.modal ? ('dialog' as const) : ('menu' as const),
        'aria-modal': current.modal ? true : undefined,
        hidden: !current.open,
      })
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

export interface SelectionStateSnapshot<T extends string = string> {
  readonly items: readonly T[]
  readonly selected: readonly T[]
  readonly multiple: boolean
  readonly required: boolean
}

export interface SelectionStateOptions<T extends string = string> {
  items: readonly T[]
  initialSelected?: readonly T[]
  multiple?: boolean
  required?: boolean
}

export interface SelectionController<T extends string = string> {
  readonly state: Readonly<SelectionStateSnapshot<T>>
  snapshot: () => Readonly<SelectionStateSnapshot<T>>
  isSelected: (item: T) => boolean
  select: (item: T) => Readonly<SelectionStateSnapshot<T>>
  deselect: (item: T) => Readonly<SelectionStateSnapshot<T>>
  toggle: (item: T) => Readonly<SelectionStateSnapshot<T>>
  clear: () => Readonly<SelectionStateSnapshot<T>>
  selectAll: () => Readonly<SelectionStateSnapshot<T>>
  subscribe: (listener: StateListener<SelectionStateSnapshot<T>>) => Unsubscribe
}

export function createSelectionState<T extends string = string>(
  options: SelectionStateOptions<T>,
): SelectionController<T> {
  const validItems = [...options.items]
  const multiple = Boolean(options.multiple)
  const required = Boolean(options.required)
  const initialValid = (options.initialSelected ?? []).filter((item) =>
    validItems.includes(item),
  )
  let selected: T[] = multiple
    ? Array.from(new Set(initialValid))
    : initialValid.slice(0, 1)

  if (required && selected.length === 0 && validItems.length > 0) {
    selected = [validItems[0]]
  }

  const listeners = new Set<StateListener<SelectionStateSnapshot<T>>>()

  const buildSnapshot = (): Readonly<SelectionStateSnapshot<T>> =>
    deepCloneAndFreeze({
      items: validItems,
      selected,
      multiple,
      required,
    })

  const notify = (): Readonly<SelectionStateSnapshot<T>> => {
    const snap = buildSnapshot()
    for (const listener of listeners) {
      listener(snap)
    }
    return snap
  }

  return {
    get state() {
      return buildSnapshot()
    },
    snapshot() {
      return buildSnapshot()
    },
    isSelected(item: T) {
      return selected.includes(item)
    },
    select(item: T) {
      if (!validItems.includes(item)) return buildSnapshot()
      if (multiple) {
        if (!selected.includes(item)) {
          selected = [...selected, item]
          return notify()
        }
        return buildSnapshot()
      }
      if (selected[0] === item) return buildSnapshot()
      selected = [item]
      return notify()
    },
    deselect(item: T) {
      if (!selected.includes(item)) return buildSnapshot()
      if (required && selected.length <= 1) return buildSnapshot()
      selected = selected.filter((entry) => entry !== item)
      return notify()
    },
    toggle(item: T) {
      if (!validItems.includes(item)) return buildSnapshot()
      if (selected.includes(item)) {
        if (required && selected.length <= 1) return buildSnapshot()
        selected = selected.filter((entry) => entry !== item)
        return notify()
      }
      selected = multiple ? [...selected, item] : [item]
      return notify()
    },
    clear() {
      if (required && validItems.length > 0) {
        selected = [validItems[0]]
      } else {
        selected = []
      }
      return notify()
    },
    selectAll() {
      if (!multiple) return buildSnapshot()
      selected = [...validItems]
      return notify()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

export type RovingOrientation = 'horizontal' | 'vertical' | 'both'

export interface RovingFocusStateSnapshot {
  readonly items: readonly string[]
  readonly activeId: string | null
  readonly activeIndex: number
  readonly orientation: RovingOrientation
  readonly loop: boolean
}

export interface RovingFocusOptions {
  items: readonly string[]
  initialActiveId?: string
  orientation?: RovingOrientation
  loop?: boolean
}

export interface RovingFocusController {
  readonly state: Readonly<RovingFocusStateSnapshot>
  snapshot: () => Readonly<RovingFocusStateSnapshot>
  setActive: (id: string) => Readonly<RovingFocusStateSnapshot>
  next: () => Readonly<RovingFocusStateSnapshot>
  prev: () => Readonly<RovingFocusStateSnapshot>
  first: () => Readonly<RovingFocusStateSnapshot>
  last: () => Readonly<RovingFocusStateSnapshot>
  handleKey: (key: string) => Readonly<RovingFocusStateSnapshot>
  getItemProps: (id: string) => Readonly<{
    id: string
    tabIndex: 0 | -1
    'data-active': boolean
  }>
  subscribe: (listener: StateListener<RovingFocusStateSnapshot>) => Unsubscribe
}

export function createRovingFocusState(
  options: RovingFocusOptions,
): RovingFocusController {
  const items = [...options.items]
  const orientation = options.orientation ?? 'vertical'
  const loop = options.loop ?? true
  let activeIndex =
    options.initialActiveId && items.includes(options.initialActiveId)
      ? items.indexOf(options.initialActiveId)
      : items.length > 0
        ? 0
        : -1

  const listeners = new Set<StateListener<RovingFocusStateSnapshot>>()

  const buildSnapshot = (): Readonly<RovingFocusStateSnapshot> =>
    deepCloneAndFreeze({
      items,
      activeId: activeIndex >= 0 ? items[activeIndex] : null,
      activeIndex,
      orientation,
      loop,
    })

  const notify = (): Readonly<RovingFocusStateSnapshot> => {
    const snap = buildSnapshot()
    for (const listener of listeners) {
      listener(snap)
    }
    return snap
  }

  const move = (delta: 1 | -1): Readonly<RovingFocusStateSnapshot> => {
    if (items.length === 0) return buildSnapshot()
    const nextIdx = activeIndex + delta
    if (nextIdx >= items.length) {
      activeIndex = loop ? 0 : items.length - 1
    } else if (nextIdx < 0) {
      activeIndex = loop ? items.length - 1 : 0
    } else {
      activeIndex = nextIdx
    }
    return notify()
  }

  return {
    get state() {
      return buildSnapshot()
    },
    snapshot() {
      return buildSnapshot()
    },
    setActive(id: string) {
      const idx = items.indexOf(id)
      if (idx === -1 || idx === activeIndex) return buildSnapshot()
      activeIndex = idx
      return notify()
    },
    next() {
      return move(1)
    },
    prev() {
      return move(-1)
    },
    first() {
      if (items.length === 0 || activeIndex === 0) return buildSnapshot()
      activeIndex = 0
      return notify()
    },
    last() {
      if (items.length === 0 || activeIndex === items.length - 1) return buildSnapshot()
      activeIndex = items.length - 1
      return notify()
    },
    handleKey(key: string) {
      const forwardHorizontal =
        (orientation === 'horizontal' || orientation === 'both') && key === 'ArrowRight'
      const backwardHorizontal =
        (orientation === 'horizontal' || orientation === 'both') && key === 'ArrowLeft'
      const forwardVertical =
        (orientation === 'vertical' || orientation === 'both') && key === 'ArrowDown'
      const backwardVertical =
        (orientation === 'vertical' || orientation === 'both') && key === 'ArrowUp'

      if (forwardHorizontal || forwardVertical) return move(1)
      if (backwardHorizontal || backwardVertical) return move(-1)
      if (key === 'Home') {
        if (items.length > 0) activeIndex = 0
        return notify()
      }
      if (key === 'End') {
        if (items.length > 0) activeIndex = items.length - 1
        return notify()
      }
      return buildSnapshot()
    },
    getItemProps(id: string) {
      const isActive = activeIndex >= 0 && items[activeIndex] === id
      return deepCloneAndFreeze({
        id,
        tabIndex: isActive ? (0 as const) : (-1 as const),
        'data-active': isActive,
      })
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

// ============================================================================
// 2. Deterministic Agent Container (createAgent)
// ============================================================================

export interface AgentActionInputProperty {
  type: 'string' | 'number' | 'integer' | 'boolean' | 'array' | 'object'
  description?: string
  enum?: readonly (string | number | boolean)[]
  minLength?: number
  maxLength?: number
  minimum?: number
  maximum?: number
}

export interface AgentActionInputSchema {
  type: 'object'
  required?: readonly string[]
  additionalProperties?: boolean
  properties?: Record<string, AgentActionInputProperty>
}

export const AGENT_TRANSITION_SYMBOL = Symbol.for('starlight.ui-sdk.transition')

export interface AgentTransitionMeta<TResult = unknown> {
  result?: TResult
}

export interface AgentTransitionEnvelope<
  TState extends Record<string, unknown>,
  TResult = unknown,
> {
  readonly [AGENT_TRANSITION_SYMBOL]: true
  readonly state: TState
  readonly result?: TResult
}

export function createTransition<
  TState extends Record<string, unknown>,
  TResult = unknown,
>(
  state: TState,
  meta?: AgentTransitionMeta<TResult>,
): AgentTransitionEnvelope<TState, TResult> {
  return {
    [AGENT_TRANSITION_SYMBOL]: true,
    state,
    ...(meta && meta.result !== undefined ? { result: meta.result } : {}),
  }
}

export interface AgentActionDefinition<
  TState extends Record<string, unknown>,
  TArgs extends Record<string, unknown> = Record<string, unknown>,
  TResult = unknown,
> {
  description: string
  readOnly?: boolean
  inputSchema?: AgentActionInputSchema
  run: (
    state: Readonly<TState>,
    args: Readonly<TArgs>,
  ) => TState | AgentTransitionEnvelope<TState, TResult>
}

export interface AgentAllowContext<TState extends Record<string, unknown>> {
  readonly agentId: string
  readonly action: string
  readonly args: Readonly<Record<string, unknown>>
  readonly state: Readonly<TState>
}

export type AgentAllowDecision =
  | boolean
  | {
      allowed: boolean
      reason?: string
    }

export interface CreateAgentConfig<
  TState extends Record<string, unknown>,
  TActions extends Record<string, AgentActionDefinition<TState, Record<string, unknown>, unknown>> = Record<
    string,
    AgentActionDefinition<TState, Record<string, unknown>, unknown>
  >,
> {
  id: string
  version?: string
  description?: string
  initialState: TState
  initialUpdatedAt?: string
  clock?: () => string
  actions: TActions
  queries?: Record<
    string,
    (state: Readonly<TState>, params?: Readonly<Record<string, unknown>>) => unknown
  >
  allow?: (context: Readonly<AgentAllowContext<TState>>) => AgentAllowDecision
}

export interface AgentSnapshot<TState extends Record<string, unknown>> {
  readonly id: string
  readonly version: string
  readonly description: string
  readonly revision: number
  readonly updatedAt: string
  readonly state: Readonly<TState>
  readonly actions: readonly {
    readonly name: string
    readonly description: string
    readonly readOnly: boolean
    readonly inputSchema?: AgentActionInputSchema
  }[]
}

export interface AgentActReceipt<
  TState extends Record<string, unknown>,
  TResult = unknown,
> {
  readonly ok: boolean
  readonly agentId: string
  readonly action: string
  readonly args: Readonly<Record<string, unknown>>
  readonly revision: number
  readonly timestamp: string
  readonly state: Readonly<TState>
  readonly result?: TResult
  readonly code?:
    | 'UNKNOWN_ACTION'
    | 'FORBIDDEN_ACTION'
    | 'INVALID_ARGS'
    | 'ACTION_DENIED'
    | 'ACTION_ERROR'
  readonly error?: string
}

export interface AgentInstance<
  TState extends Record<string, unknown>,
  TActions extends Record<string, AgentActionDefinition<TState, Record<string, unknown>, unknown>> = Record<
    string,
    AgentActionDefinition<TState, Record<string, unknown>, unknown>
  >,
> {
  readonly id: string
  readonly state: Readonly<TState>
  snapshot: () => Readonly<AgentSnapshot<TState>>
  query: <TProjected = unknown>(
    selectorOrQueryName?:
      | string
      | ((state: Readonly<TState>) => TProjected),
    params?: Record<string, unknown>,
  ) => Readonly<TProjected>
  act: (
    actionName: (keyof TActions & string) | (string & {}),
    rawArgs?: Record<string, unknown>,
  ) => Readonly<AgentActReceipt<TState>>
  subscribe: (listener: StateListener<AgentSnapshot<TState>>) => Unsubscribe
}

const FORBIDDEN_ACTION_NAME_RE =
  /(?:^|[_.-])(cookie|cookies|localstorage|sessionstorage|indexeddb|checkout|charge|payment|billing|transfer|wallet|secret|credential)(?:$|[_.-])/i

function hasUnsafeObjectKeys(input: unknown, depth = 0): boolean {
  if (depth > 12 || input === null || typeof input !== 'object') return false
  if (Array.isArray(input)) {
    return input.some((item) => hasUnsafeObjectKeys(item, depth + 1))
  }
  const ownProto = Object.prototype.hasOwnProperty.call(input, '__proto__')
  const ownCtor = Object.prototype.hasOwnProperty.call(input, 'constructor')
  const ownPrototype = Object.prototype.hasOwnProperty.call(input, 'prototype')
  if (ownProto || ownCtor || ownPrototype) return true
  for (const key of Object.keys(input as Record<string, unknown>)) {
    if (hasUnsafeObjectKeys((input as Record<string, unknown>)[key], depth + 1)) {
      return true
    }
  }
  return false
}

function validateActionInputSchema(
  schema: AgentActionInputSchema | undefined,
  args: Record<string, unknown>,
): string | null {
  if (!schema) return null
  const props = schema.properties ?? {}
  if (schema.required) {
    for (const reqKey of schema.required) {
      if (!(reqKey in args) || args[reqKey] === undefined) {
        return `Missing required argument "${reqKey}".`
      }
    }
  }
  if (schema.additionalProperties === false) {
    for (const key of Object.keys(args)) {
      if (!Object.prototype.hasOwnProperty.call(props, key)) {
        return `Unexpected argument "${key}".`
      }
    }
  }
  for (const [key, prop] of Object.entries(props)) {
    if (!(key in args) || args[key] === undefined) continue
    const val = args[key]
    if (prop.type === 'string') {
      if (typeof val !== 'string') return `Argument "${key}" must be a string.`
      if (prop.minLength !== undefined && val.length < prop.minLength) {
        return `Argument "${key}" must be at least ${prop.minLength} characters.`
      }
      if (prop.maxLength !== undefined && val.length > prop.maxLength) {
        return `Argument "${key}" must be at most ${prop.maxLength} characters.`
      }
    } else if (prop.type === 'number') {
      if (typeof val !== 'number' || !Number.isFinite(val)) {
        return `Argument "${key}" must be a finite number.`
      }
      if (prop.minimum !== undefined && val < prop.minimum) {
        return `Argument "${key}" must be >= ${prop.minimum}.`
      }
      if (prop.maximum !== undefined && val > prop.maximum) {
        return `Argument "${key}" must be <= ${prop.maximum}.`
      }
    } else if (prop.type === 'integer') {
      if (typeof val !== 'number' || !Number.isInteger(val)) {
        return `Argument "${key}" must be an integer.`
      }
      if (prop.minimum !== undefined && val < prop.minimum) {
        return `Argument "${key}" must be >= ${prop.minimum}.`
      }
      if (prop.maximum !== undefined && val > prop.maximum) {
        return `Argument "${key}" must be <= ${prop.maximum}.`
      }
    } else if (prop.type === 'boolean') {
      if (typeof val !== 'boolean') return `Argument "${key}" must be a boolean.`
    } else if (prop.type === 'array') {
      if (!Array.isArray(val)) return `Argument "${key}" must be an array.`
    } else if (prop.type === 'object') {
      if (val === null || typeof val !== 'object' || Array.isArray(val)) {
        return `Argument "${key}" must be a plain object.`
      }
    }
    if (prop.enum && !prop.enum.includes(val as string | number | boolean)) {
      return `Argument "${key}" must be one of: ${prop.enum.join(', ')}.`
    }
  }
  return null
}

function isTransitionEnvelope<TState extends Record<string, unknown>>(
  candidate: unknown,
): candidate is AgentTransitionEnvelope<TState> {
  return (
    candidate !== null &&
    typeof candidate === 'object' &&
    !Array.isArray(candidate) &&
    (candidate as Record<symbol, unknown>)[AGENT_TRANSITION_SYMBOL] === true
  )
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function createAgent<
  TState extends Record<string, unknown>,
  TActions extends Record<string, AgentActionDefinition<TState, Record<string, unknown>, unknown>>,
>(config: CreateAgentConfig<TState, TActions>): AgentInstance<TState, TActions> {
  if (!config.id || typeof config.id !== 'string') {
    throw new Error('createAgent requires a non-empty string id.')
  }

  const now = config.clock ?? (() => new Date().toISOString())
  let internalState: Readonly<TState> = deepCloneAndFreeze(config.initialState)
  let revision = 0
  let updatedAt = config.initialUpdatedAt ?? now()

  const version = config.version ?? '1.0.0'
  const description = config.description ?? `Deterministic UI agent (${config.id})`
  const actionDescriptors = deepCloneAndFreeze(
    Object.entries(config.actions).map(([name, def]) => ({
      name,
      description: def.description,
      readOnly: Boolean(def.readOnly),
      ...(def.inputSchema ? { inputSchema: def.inputSchema } : {}),
    })),
  )

  const listeners = new Set<StateListener<AgentSnapshot<TState>>>()

  const buildSnapshot = (): Readonly<AgentSnapshot<TState>> =>
    deepCloneAndFreeze({
      id: config.id,
      version,
      description,
      revision,
      updatedAt,
      state: internalState,
      actions: actionDescriptors,
    })

  return {
    id: config.id,
    get state() {
      return deepCloneAndFreeze(internalState)
    },
    snapshot() {
      return buildSnapshot()
    },
    query<TProjected = unknown>(
      selectorOrQueryName?: string | ((state: Readonly<TState>) => TProjected),
      params?: Record<string, unknown>,
    ): Readonly<TProjected> {
      const frozenCurrent = deepCloneAndFreeze(internalState)
      if (selectorOrQueryName === undefined || selectorOrQueryName === '') {
        return frozenCurrent as unknown as Readonly<TProjected>
      }
      if (typeof selectorOrQueryName === 'function') {
        return deepCloneAndFreeze(selectorOrQueryName(frozenCurrent))
      }
      if (
        config.queries &&
        Object.prototype.hasOwnProperty.call(config.queries, selectorOrQueryName)
      ) {
        const frozenParams = deepCloneAndFreeze(params ?? {})
        const projected = config.queries[selectorOrQueryName](frozenCurrent, frozenParams)
        return deepCloneAndFreeze(projected as TProjected)
      }
      if (Object.prototype.hasOwnProperty.call(frozenCurrent, selectorOrQueryName)) {
        return deepCloneAndFreeze(
          (frozenCurrent as Record<string, unknown>)[selectorOrQueryName] as TProjected,
        )
      }
      const segments = selectorOrQueryName.split('.').filter(Boolean)
      let cursor: unknown = frozenCurrent
      for (const seg of segments) {
        if (
          cursor !== null &&
          typeof cursor === 'object' &&
          Object.prototype.hasOwnProperty.call(cursor, seg)
        ) {
          cursor = (cursor as Record<string, unknown>)[seg]
        } else {
          return deepCloneAndFreeze(undefined as unknown as TProjected)
        }
      }
      return deepCloneAndFreeze(cursor as TProjected)
    },
    act(
      actionName: (keyof TActions & string) | (string & {}),
      rawArgs: Record<string, unknown> = {},
    ): Readonly<AgentActReceipt<TState>> {
      const timestamp = now()
      const normalizedArgs =
        rawArgs !== null && typeof rawArgs === 'object' && !Array.isArray(rawArgs)
          ? rawArgs
          : null

      if (normalizedArgs === null || hasUnsafeObjectKeys(rawArgs)) {
        return deepCloneAndFreeze({
          ok: false,
          agentId: config.id,
          action: String(actionName),
          args: {},
          revision,
          timestamp,
          state: internalState,
          code: 'INVALID_ARGS',
          error: 'Action arguments must be a plain object without prototype keys.',
        })
      }

      const frozenArgs = deepCloneAndFreeze(normalizedArgs)

      if (FORBIDDEN_ACTION_NAME_RE.test(String(actionName))) {
        return deepCloneAndFreeze({
          ok: false,
          agentId: config.id,
          action: String(actionName),
          args: frozenArgs,
          revision,
          timestamp,
          state: internalState,
          code: 'FORBIDDEN_ACTION',
          error: `Action "${String(actionName)}" touches a restricted credential, storage, or payment boundary.`,
        })
      }

      if (!Object.prototype.hasOwnProperty.call(config.actions, actionName)) {
        return deepCloneAndFreeze({
          ok: false,
          agentId: config.id,
          action: String(actionName),
          args: frozenArgs,
          revision,
          timestamp,
          state: internalState,
          code: 'UNKNOWN_ACTION',
          error: `Unknown action "${String(actionName)}".`,
        })
      }

      const definition = config.actions[actionName]
      const schemaError = validateActionInputSchema(definition.inputSchema, frozenArgs)
      if (schemaError) {
        return deepCloneAndFreeze({
          ok: false,
          agentId: config.id,
          action: String(actionName),
          args: frozenArgs,
          revision,
          timestamp,
          state: internalState,
          code: 'INVALID_ARGS',
          error: schemaError,
        })
      }

      const frozenStateForGuard = deepCloneAndFreeze(internalState)
      if (config.allow) {
        const allowContext = deepCloneAndFreeze({
          agentId: config.id,
          action: String(actionName),
          args: frozenArgs,
          state: frozenStateForGuard,
        })
        const decision = config.allow(allowContext)
        const allowed = typeof decision === 'boolean' ? decision : decision.allowed
        const reason =
          typeof decision === 'boolean'
            ? 'Action blocked by agent allow() policy.'
            : (decision.reason ?? 'Action blocked by agent allow() policy.')
        if (!allowed) {
          return deepCloneAndFreeze({
            ok: false,
            agentId: config.id,
            action: String(actionName),
            args: frozenArgs,
            revision,
            timestamp,
            state: internalState,
            code: 'ACTION_DENIED',
            error: reason,
          })
        }
      }

      try {
        const output = definition.run(deepCloneAndFreeze(internalState), frozenArgs)
        const envelope = isTransitionEnvelope<TState>(output)
        const nextRawState = envelope ? output.state : output
        const actionResult = envelope ? output.result : undefined

        if (!isPlainRecord(nextRawState)) {
          throw new Error(
            'Action must return a plain state object or createTransition() envelope.',
          )
        }
        if (
          hasUnsafeObjectKeys(nextRawState) ||
          (actionResult !== undefined && hasUnsafeObjectKeys(actionResult))
        ) {
          throw new Error('Action output contains unsafe object keys.')
        }

        const frozenNextState = deepCloneAndFreeze(nextRawState as TState)
        const frozenActionResult =
          actionResult !== undefined ? deepCloneAndFreeze(actionResult) : undefined

        if (!definition.readOnly) {
          internalState = frozenNextState
          revision += 1
          updatedAt = timestamp
          const snap = buildSnapshot()
          for (const listener of listeners) {
            try {
              listener(snap)
            } catch {
              // Subscriber errors must not abort or corrupt a committed transition
            }
          }
        }

        return deepCloneAndFreeze({
          ok: true,
          agentId: config.id,
          action: String(actionName),
          args: frozenArgs,
          revision,
          timestamp,
          state: internalState,
          ...(frozenActionResult !== undefined ? { result: frozenActionResult } : {}),
        })
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Action execution failed.'
        return deepCloneAndFreeze({
          ok: false,
          agentId: config.id,
          action: String(actionName),
          args: frozenArgs,
          revision,
          timestamp,
          state: internalState,
          code: 'ACTION_ERROR',
          error: message,
        })
      }
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
