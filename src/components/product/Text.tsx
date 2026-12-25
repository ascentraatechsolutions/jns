import ProductName from './ProductName'

/** Marks the part of a value that matches the search box. */
export function Highlight({ text, term }: { text: string; term: string }) {
  const needle = term.trim()
  const at = needle ? text.toLowerCase().indexOf(needle.toLowerCase()) : -1
  if (at < 0) return <ProductName name={text} />
  return (
    <>
      {text.slice(0, at)}
      <mark className="bg-[#ffe9a3] text-inherit">{text.slice(at, at + needle.length)}</mark>
      {text.slice(at + needle.length)}
    </>
  )
}

export const Formula = ({ value }: { value: string }) => <>{value.split(/(\d+)/).map((part, i) => (/^\d+$/.test(part) ? <sub key={i}>{part}</sub> : part))}</>
