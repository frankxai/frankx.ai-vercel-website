/**
 * Safe n8n workflow parser & sanitizer for interactive previews and checklists.
 * Separates visual workflow previewing from live execution and blocks inline secrets.
 */

export interface RawN8nNode {
  name?: string
  type?: string
  typeVersion?: number
  position?: number[]
  parameters?: Record<string, unknown>
  credentials?: Record<string, unknown>
}

export interface RawN8nWorkflow {
  name?: string
  nodes?: RawN8nNode[]
  connections?: Record<string, Record<string, Array<Array<{ node: string; type?: string; index?: number }>>>>
  _comment?: string
}

export interface ParsedN8nNode {
  id: string
  name: string
  nodeType: string
  shortType: string
  role: 'trigger' | 'router' | 'action' | 'human-gate'
  credentialsRequired: string[]
  envVars: string[]
  endpointSummary: string
  x: number
  y: number
}

export interface ParsedN8nEdge {
  from: string
  to: string
  channel: string
}

export interface ParsedN8nWorkflow {
  name: string
  summary: string
  mode: 'visual-preview-only'
  executionState: 'non-executable-static-preview'
  nodes: ParsedN8nNode[]
  edges: ParsedN8nEdge[]
  credentialsChecklist: string[]
  envChecklist: string[]
  humanCheckpoints: string[]
  failureHandlingNotes: string[]
  sanitizedJson: string
}

const SECRET_RE = /\b(sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|Bearer\s+[A-Za-z0-9\-_.]{16,})\b/i
const PRIVATE_HOST_RE = /https?:\/\/(?:localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+)/i

function assertSafeString(value: string, context: string) {
  if (SECRET_RE.test(value)) {
    throw new Error(`Unsafe inline credential pattern detected in ${context}`)
  }
  if (PRIVATE_HOST_RE.test(value)) {
    throw new Error(`Private internal endpoint URL detected in ${context}`)
  }
}

function collectEnvPlaceholders(value: unknown, found: Set<string>, context: string) {
  if (typeof value === 'string') {
    assertSafeString(value, context)
    const matches = value.matchAll(/\$env\.([A-Z0-9_]+)/g)
    for (const m of matches) found.add(m[1])
  } else if (Array.isArray(value)) {
    value.forEach((item, idx) => collectEnvPlaceholders(item, found, `${context}[${idx}]`))
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      collectEnvPlaceholders(v, found, `${context}.${k}`)
    }
  }
}

export function parseN8nWorkflow(raw: RawN8nWorkflow): ParsedN8nWorkflow {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.nodes) || raw.nodes.length === 0) {
    throw new Error('Workflow JSON must define at least one node')
  }

  const name = (raw.name ?? 'Untitled n8n workflow').trim()
  assertSafeString(name, 'workflow.name')

  const allCreds = new Set<string>()
  const allEnv = new Set<string>()
  collectEnvPlaceholders(raw, allEnv, 'workflow')
  const humanCheckpoints: string[] = []

  const parsedNodes: ParsedN8nNode[] = raw.nodes.map((node, idx) => {
    const nodeName = (node.name ?? `Node ${idx + 1}`).trim()
    const nodeType = (node.type ?? 'n8n-nodes-base.unknown').trim()
    const shortType = nodeType.replace(/^n8n-nodes-base\./, '')
    assertSafeString(nodeName, `node[${idx}].name`)

    const envSet = new Set<string>()
    collectEnvPlaceholders(node.parameters ?? {}, envSet, `node[${idx}].parameters`)
    envSet.forEach((v) => allEnv.add(v))

    const creds = Object.keys(node.credentials ?? {})
    creds.forEach((c) => allCreds.add(c))

    let role: ParsedN8nNode['role'] = 'action'
    if (/trigger|webhook/i.test(shortType)) role = 'trigger'
    else if (/switch|if|router/i.test(shortType)) role = 'router'
    else if (/wait|approval|manual/i.test(shortType) || /draft|review|queue/i.test(nodeName)) {
      role = 'human-gate'
      humanCheckpoints.push(`${nodeName}: stages output as draft/review item instead of auto-publishing`)
    }

    const urlParam = typeof node.parameters?.url === 'string' ? node.parameters.url : ''
    const methodParam = typeof node.parameters?.method === 'string' ? node.parameters.method : ''
    const endpointSummary = urlParam
      ? `${methodParam || 'REQUEST'} ${urlParam}`
      : shortType === 'webhook'
        ? `Webhook ${String(node.parameters?.httpMethod ?? 'POST')} /${String(node.parameters?.path ?? 'hook')}`
        : shortType

    return {
      id: `n-${idx}`,
      name: nodeName,
      nodeType,
      shortType,
      role,
      credentialsRequired: creds,
      envVars: [...envSet],
      endpointSummary,
      x: Array.isArray(node.position) && typeof node.position[0] === 'number' ? node.position[0] : 250 + idx * 220,
      y: Array.isArray(node.position) && typeof node.position[1] === 'number' ? node.position[1] : 300,
    }
  })

  const edges: ParsedN8nEdge[] = []
  for (const [sourceName, outputs] of Object.entries(raw.connections ?? {})) {
    for (const [channel, branches] of Object.entries(outputs ?? {})) {
      for (const branch of branches ?? []) {
        for (const conn of branch ?? []) {
          if (conn?.node) {
            edges.push({ from: sourceName, to: conn.node, channel })
          }
        }
      }
    }
  }

  return {
    name,
    summary: (raw._comment ?? 'Static preview of an importable n8n automation workflow.').trim(),
    mode: 'visual-preview-only',
    executionState: 'non-executable-static-preview',
    nodes: parsedNodes,
    edges,
    credentialsChecklist: allCreds.size > 0 ? [...allCreds] : ['Configure HTTP / webhook auth in your private n8n credential vault'],
    envChecklist: [...allEnv],
    humanCheckpoints:
      humanCheckpoints.length > 0
        ? humanCheckpoints
        : ['Verify downstream write actions and webhook secrets before activating workflow in production n8n'],
    failureHandlingNotes: [
      'Enable Retry On Fail (3x exponential backoff) on HTTP Request nodes.',
      'Route failed items to an isolated error workflow or Dead-Letter Queue rather than silently dropping runs.',
    ],
    sanitizedJson: JSON.stringify(raw, null, 2),
  }
}
