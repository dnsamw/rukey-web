import { Fragment } from 'react'
import { PHONE_IN_TEXT, telHref } from '@/lib/utils/phone'

type Props = { text: string; linkClassName?: string }

/** Renders text with every phone number in it turned into a tap-to-call link. */
export default function PhoneText({ text, linkClassName = 'font-semibold underline underline-offset-2' }: Props) {
  const parts: React.ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(PHONE_IN_TEXT)) {
    const start = match.index ?? 0
    if (start > last) parts.push(text.slice(last, start))
    parts.push(
      <a key={start} href={telHref(match[0])} className={linkClassName}>
        {match[0]}
      </a>,
    )
    last = start + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts.map((p, i) => <Fragment key={i}>{p}</Fragment>)}</>
}
