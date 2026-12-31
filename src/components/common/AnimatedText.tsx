import { Fragment } from 'react'

/**
 * Raises a headline one word at a time. Words wrapped in *asterisks* take the
 * logo gradient. The text stays ordinary, selectable and readable as one line.
 */
export default function AnimatedText({ text, delay = 0 }: { text: string; delay?: number }) {
  let accent = false
  return text.split(' ').map((raw, i) => {
    if (raw.startsWith('*')) accent = true
    const word = raw.replaceAll('*', '')
    const gradient = accent
    if (raw.endsWith('*')) accent = false
    return (
      <Fragment key={i}>
        {i > 0 && ' '}
        <span className={`word ${gradient ? 'word-accent' : ''}`} style={{ animationDelay: `${delay + i * 0.06}s` }}>{word}</span>
      </Fragment>
    )
  })
}
