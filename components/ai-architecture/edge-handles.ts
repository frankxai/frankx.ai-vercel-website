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
