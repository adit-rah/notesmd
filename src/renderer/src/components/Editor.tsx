interface Props {
  content: string
  onChange: (value: string) => void
}

export default function Editor({ content, onChange }: Props) {
  return (
    <textarea
      className="editor"
      value={content}
      spellCheck={false}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Start writing markdown…"
    />
  )
}
