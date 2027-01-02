type Placed = { id: string; position: { x: number; y: number } }
type Link = { source: string; target: string }

// Columns in our layouts sit at least 150px apart; anything closer is the same column.
const SAME_COLUMN = 100

/**
 * Each node has two entry handles (top, left) and two exit handles (bottom, right).
 * React Flow uses the first one when an edge names none, so left-to-right flows left
 * by the bottom, entered by the top and looped around the cards.
 * An edge that already names a handle keeps it.
 */
export function withFlowHandles<E extends Link>(edges: E[], nodes: Placed[]) {
  const x = new Map(nodes.map((node) => [node.id, node.position.x]))
  return edges.map((edge) => {
    const sideways = (x.get(edge.target) ?? 0) - (x.get(edge.source) ?? 0) > SAME_COLUMN
    return {
      sourceHandle: sideways ? 'right' : 'bottom',
      targetHandle: sideways ? 'left' : 'top',
      ...edge,
    }
  })
}

/**
 * Drops the flows that point back to an earlier step. The column layout counts the
 * longest path to each node, which never finishes when the data contains a loop.
 * The dropped flows are still drawn; they only stop moving nodes to the right.
 */
export function withoutLoops<F extends { from: string; to: string }>(flows: F[]): F[] {
  const next = new Map<string, F[]>()
  flows.forEach((flow) => next.set(flow.from, [...(next.get(flow.from) ?? []), flow]))
  const onPath = new Set<string>()
  const done = new Set<string>()
  const back = new Set<F>()
  const visit = (id: string) => {
    onPath.add(id)
    for (const flow of next.get(id) ?? []) {
      if (onPath.has(flow.to)) back.add(flow)
      else if (!done.has(flow.to)) visit(flow.to)
    }
    onPath.delete(id)
    done.add(id)
  }
  // Start where nothing points in, so the flow that gets dropped is the one returning.
  const targets = new Set(flows.map((flow) => flow.to))
  const starts = [...next.keys()].sort((a, b) => Number(targets.has(a)) - Number(targets.has(b)))
  starts.forEach((id) => {
    if (!done.has(id)) visit(id)
  })
  return flows.filter((flow) => !back.has(flow))
}
