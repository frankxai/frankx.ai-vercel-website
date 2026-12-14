import { evaluate } from '@mdx-js/mdx'
import * as runtime from 'react/jsx-runtime'
import { articleHeadings } from './article-headings.mjs'
import remarkGfm from 'remark-gfm'
import { mdxComponents } from './MDXComponents'

interface MDXContentProps {
  source: string
  articleTitle?: string
}

export async function MDXContent({ source, articleTitle }: MDXContentProps) {
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: articleTitle ? [remarkGfm, articleHeadings(articleTitle)] : [remarkGfm],
    development: false,
    baseUrl: import.meta.url,
  })

  return <Content components={mdxComponents} />
}
