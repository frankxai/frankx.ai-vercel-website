'use client'

import { useEffect } from 'react'
import { executeFrankxWebMcpTool, FRANKX_WEBMCP_TOOLS } from '@/lib/webmcp-manifest'

type ModelContextApi = {
  registerTool?: (tool: {
    name: string
    description: string
    inputSchema: Record<string, unknown>
    annotations?: Record<string, unknown>
    execute: (args: Record<string, unknown>) => Promise<unknown>
  }) => void
  unregisterTool?: (name: string) => void
}

/**
 * Progressive-enhancement WebMCP registration for AI-native browsers.
 * No-ops silently when navigator.modelContext is unavailable.
 */
export function WebMCPRegistrar() {
  useEffect(() => {
    const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { modelContext?: ModelContextApi }) : null
    const ctx = nav?.modelContext
    if (!ctx || typeof ctx.registerTool !== 'function') return

    const registered: string[] = []
    for (const tool of FRANKX_WEBMCP_TOOLS) {
      try {
        ctx.registerTool({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
          annotations: tool.annotations,
          execute: async (args) => executeFrankxWebMcpTool(tool.name, args ?? {}),
        })
        registered.push(tool.name)
      } catch {
        // Ignore duplicate/unsupported registration errors cleanly.
      }
    }

    return () => {
      if (typeof ctx.unregisterTool === 'function') {
        for (const name of registered) {
          try {
            ctx.unregisterTool(name)
          } catch {
            // Ignore teardown errors cleanly.
          }
        }
      }
    }
  }, [])

  return null
}
