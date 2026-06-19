import { useMemo } from 'react'
import { renderMarkdown } from '../lib/markdown'

export default function Viewer({ content }: { content: string }) {
  const html = useMemo(() => renderMarkdown(content), [content])
  return (
    <div
      className="markdown-body viewer"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
