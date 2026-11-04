/** TanStack 语法高亮：按文件扩展名推断语言，整段 tokenize 后按行输出转义 HTML */
import { createHighlighter, type HighlightToken, renderNodesToHtml, renderTokens } from '@tanstack/highlight/core'
import { css } from '@tanstack/highlight/languages/css'
import { html } from '@tanstack/highlight/languages/html'
import { js } from '@tanstack/highlight/languages/js'
import { jsx } from '@tanstack/highlight/languages/jsx'
import { json } from '@tanstack/highlight/languages/json'
import { ts } from '@tanstack/highlight/languages/ts'
import { tsx } from '@tanstack/highlight/languages/tsx'
import { vue } from '@tanstack/highlight/languages/vue'

const highlighter = createHighlighter({ languages: [css, html, js, jsx, json, ts, tsx, vue] })

const languageByExtension: Record<string, string> = {
  tsx: 'tsx',
  ts: 'ts',
  mts: 'ts',
  cts: 'ts',
  jsx: 'jsx',
  js: 'js',
  mjs: 'js',
  cjs: 'js',
  json: 'json',
  css: 'css',
  html: 'html',
  vue: 'vue',
}

/** 按扩展名取已注册语言名；未知扩展返回 undefined，调用方退回纯文本 */
export function languageFor(path: string) {
  const extension = path.split('.').pop()?.toLowerCase() ?? ''
  return languageByExtension[extension]
}

/** 每行返回可直接作为 innerHTML 的片段；所有文本均经 HTML 转义 */
export function highlightLines(code: string, language: string): string[] {
  return renderByLine(highlighter.tokenize(code, { lang: language }).tokens)
}

// token 值按换行切开归入各行，每行单独渲染：多行 token（块注释等）每行闭合重开，颜色延续且 span 自平衡
function renderByLine(tokens: readonly HighlightToken[]): string[] {
  const lines: HighlightToken[][] = [[]]
  for (const token of tokens) {
    const parts = token.value.split('\n')
    parts.forEach((part, index) => {
      if (index > 0) {
        lines.push([])
      }
      if (part.length > 0) {
        lines[lines.length - 1].push({ className: token.className, value: part })
      }
    })
  }
  return lines.map((row) => renderNodesToHtml(renderTokens(row)))
}
