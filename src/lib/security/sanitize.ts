const CONTROL_CHARS = /[\u0000-\u001F\u007F]/g
const TAGS = /<[^>]*>/g
const URL_PATTERN = /\b(?:https?:\/\/|www\.|[a-z0-9-]+\.(?:com|net|org|io|co|ru|cn|xyz)\b)/i
const SCRIPTY_PATTERN = /(?:<|>|javascript:|data:|onerror\s*=|onload\s*=|script)/i
const DANGEROUS_HTML_BLOCKS = /<(script|style|iframe|object|embed|svg|math|link|meta)[\s\S]*?<\/\1>/gi
const DANGEROUS_HTML_TAGS = /<\/?(script|style|iframe|object|embed|svg|math|link|meta)[^>]*>/gi
const HTML_TAG = /<\/?([a-z0-9-]+)([^>]*)>/gi
const HTML_ATTR = /([a-z0-9:-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi
const SAFE_RICH_TEXT_TAGS = new Set([
  'a',
  'blockquote',
  'br',
  'code',
  'em',
  'h2',
  'h3',
  'h4',
  'hr',
  'li',
  'ol',
  'p',
  'pre',
  's',
  'strong',
  'u',
  'ul',
])

export function normalizeText(value: string) {
  return value.replace(CONTROL_CHARS, '').replace(TAGS, '').trim().replace(/\s+/g, ' ')
}

export function hasUrl(value: string) {
  return URL_PATTERN.test(value)
}

export function hasScriptLikeInput(value: string) {
  return SCRIPTY_PATTERN.test(value)
}

export function safeForDisplay(value: unknown) {
  return typeof value === 'string' ? normalizeText(value) : ''
}

function escapeAttribute(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function isSafeHref(value: string) {
  const trimmed = value.trim()
  return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(trimmed) && !/(javascript:|data:|vbscript:)/i.test(trimmed)
}

export function sanitizeRichText(html: string) {
  return html
    .replace(CONTROL_CHARS, '')
    .replace(DANGEROUS_HTML_BLOCKS, '')
    .replace(DANGEROUS_HTML_TAGS, '')
    .replace(HTML_TAG, (fullTag, rawTagName: string, rawAttrs: string) => {
      const tagName = rawTagName.toLowerCase()
      if (!SAFE_RICH_TEXT_TAGS.has(tagName)) return ''

      const isClosing = /^<\//.test(fullTag)
      const isSelfClosing = /\/>$/.test(fullTag) || ['br', 'hr'].includes(tagName)
      if (isClosing) return `</${tagName}>`
      if (tagName !== 'a') return isSelfClosing ? `<${tagName}>` : `<${tagName}>`

      let href = ''
      rawAttrs.replace(HTML_ATTR, (_attr, rawName: string, _rawValue: string, doubleQuoted = '', singleQuoted = '', unquoted = '') => {
        const name = rawName.toLowerCase()
        const value = doubleQuoted || singleQuoted || unquoted
        if (name === 'href' && isSafeHref(value)) href = value.trim()
        return ''
      })

      if (!href) return '<a rel="noopener noreferrer">'
      const target = /^https?:\/\//i.test(href) ? ' target="_blank"' : ''
      return `<a href="${escapeAttribute(href)}"${target} rel="noopener noreferrer">`
    })
}

export function safeSheetCell(value: string) {
  const normalized = normalizeText(value)
  return /^[=+\-@\t\r]/.test(normalized) ? `'${normalized}` : normalized
}
