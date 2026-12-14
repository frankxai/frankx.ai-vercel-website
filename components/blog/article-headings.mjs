// Only blog posts opt in. Their page template already prints the title.
export function articleHeadings(title) {
  const clean = text => text.trim().replace(/\s+/g, ' ')
  return function remarkArticleHeadings() {
    return function transform(root) {
      const first = root.children.find(node => !['mdxjsEsm', 'definition'].includes(node.type))
      // Preserve links, computed text, custom anchors and any distinct opening.
      if (first?.type === 'heading' && first.depth === 1 && first.children.length === 1 &&
          first.children[0].type === 'text' && clean(first.children[0].value) === clean(title)) {
        root.children.splice(root.children.indexOf(first), 1)
      }
      function visit(node) {
        if (node.type === 'heading' && node.depth === 1) node.depth = 2
        if ((node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') &&
            node.name === 'h1') node.name = 'h2'
        node.children?.forEach(visit)
      }
      visit(root)
    }
  }
}
