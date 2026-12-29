'use client'

import { useRef, useState } from 'react'

/** A code block with its language and a button that copies it. */
const CodeBlock: React.FC<
  React.ComponentProps<'pre'> & { 'data-language'?: string }
> = props => {
  const pre = useRef<HTMLPreElement>(null)
  const [label, setLabel] = useState('Copy')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pre.current?.innerText ?? '')
      setLabel('Copied')
    } catch {
      setLabel('Copy failed')
    }
    setTimeout(() => setLabel('Copy'), 2000)
  }

  return (
    <>
      <div className="code-bar">
        <span className="code-language">{props['data-language']}</span>
        <button type="button" onClick={copy} aria-live="polite">
          {label}
          {label === 'Copy' && <span className="sr-only"> code</span>}
        </button>
      </div>
      <pre {...props} ref={pre} />
    </>
  )
}

export default CodeBlock
