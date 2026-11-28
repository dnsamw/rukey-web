const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

/** Escape text before it is placed in an HTML email. Every visitor-supplied value must pass through this. */
export function escapeHtml(value: string | null | undefined): string {
  if (!value) return ''
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch])
}

/** Escape, then keep line breaks visible. */
export function escapeHtmlMultiline(value: string | null | undefined): string {
  return escapeHtml(value).replace(/\r?\n/g, '<br/>')
}
