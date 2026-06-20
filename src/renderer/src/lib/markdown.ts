import { marked } from 'marked'
import { markedHighlight } from 'marked-highlight'
import hljs from 'highlight.js'
import DOMPurify from 'dompurify'

marked.use(
  markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      const language = hljs.getLanguage(lang) ? lang : 'plaintext'
      return hljs.highlight(code, { language }).value
    }
  })
)

marked.setOptions({ gfm: true, breaks: false })

export function renderMarkdown(md: string): string {
  const html = marked.parse(md, { async: false }) as string
  const clean = DOMPurify.sanitize(html)
  // Bake interactivity into the HTML string so it survives every React
  // re-render (mutating the rendered DOM imperatively gets wiped on re-render):
  //   - enable task-list checkboxes (marked emits them `disabled`)
  //   - add a copy button to each code block (wired via event delegation)
  return clean
    .replace(/(<input\b[^>]*?)\s*disabled(?:="")?/g, '$1')
    .replace(/<pre\b([^>]*)>/g, '<pre$1><button class="copy-btn" type="button" data-copy>Copy</button>')
}

// Flip the Nth GFM task-list marker in the source. Checkbox order in the
// rendered DOM matches marker order in the source (marked renders top-to-bottom),
// so `index` from the clicked checkbox maps directly to the Nth marker here.
export function toggleTask(md: string, index: number, checked: boolean): string {
  let n = -1
  return md.replace(/^(\s*[-*+]\s+\[)([ xX])(\])/gm, (match, pre, _mark, post) => {
    n += 1
    if (n !== index) return match
    return pre + (checked ? 'x' : ' ') + post
  })
}
