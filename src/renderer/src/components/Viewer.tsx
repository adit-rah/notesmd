import { useMemo } from 'react'
import { renderMarkdown } from '../lib/markdown'

type Props = {
  content: string
  onToggleTask: (index: number, checked: boolean) => void
}

export default function Viewer({ content, onToggleTask }: Props) {
  const html = useMemo(() => renderMarkdown(content), [content])

  // Interactivity is baked into the HTML string (see renderMarkdown); we only
  // delegate clicks here, so nothing depends on post-render DOM mutation.
  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement

    const copyBtn = target.closest('[data-copy]')
    if (copyBtn) {
      const code = copyBtn.closest('pre')?.querySelector('code')
      if (code) {
        navigator.clipboard.writeText(code.innerText).then(() => {
          copyBtn.textContent = 'Copied!'
          setTimeout(() => (copyBtn.textContent = 'Copy'), 1500)
        })
      }
      return
    }

    if (target instanceof HTMLInputElement && target.type === 'checkbox') {
      const boxes = Array.from(
        e.currentTarget.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')
      )
      onToggleTask(boxes.indexOf(target), target.checked)
    }
  }

  return (
    <div
      className="markdown-body viewer"
      onClick={onClick}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
