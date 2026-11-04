/**
 * 代码块：TanStack Highlight 同步高亮，SSR 预渲染产出带 token span 的静态 HTML，客户端零运行时
 * 新语言需在 createHighlighter 的 languages 中注册
 */
import { createHighlighter, renderNodesToHtml, renderTokens } from '@tanstack/highlight/core'
import { shell } from '@tanstack/highlight/languages/shell'
import { ts } from '@tanstack/highlight/languages/ts'
import { createMemo } from 'solid-js'

export type CodeLang = 'ts' | 'bash'

const LANGUAGE: Record<CodeLang, string> = { ts: 'ts', bash: 'shell' }

const highlighter = createHighlighter({ languages: [shell, ts] })

/** 整段代码的 token span HTML（不含 pre 外壳），所有文本均经 HTML 转义 */
function highlightHtml(code: string, lang: string) {
  return renderNodesToHtml(renderTokens(highlighter.tokenize(code, { lang }).tokens))
}

/** 单行 shell 命令的 bash 高亮 HTML；供安装命令等内联场景复用 */
export function highlightBash(code: string) {
  return highlightHtml(code, 'shell')
}

export function CodeBlock(props: { code: string; lang: CodeLang }) {
  const html = createMemo(() => highlightHtml(props.code, LANGUAGE[props.lang]))
  return (
    <pre class="qs-code overflow-x-auto rounded-md bg-bg p-4 font-mono text-xs leading-relaxed">
      <code class={ `language-${LANGUAGE[props.lang]}` } innerHTML={ html() } />
    </pre>
  )
}
