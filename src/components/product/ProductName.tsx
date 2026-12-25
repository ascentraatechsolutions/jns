import { Fragment } from 'react'

/** Lets long chemical names wrap after a closing bracket instead of mid-word. */
export default function ProductName({ name }: { name: string }) {
  return name.split(/(?<=\))(?=[a-z])/i).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {part}
    </Fragment>
  ))
}
