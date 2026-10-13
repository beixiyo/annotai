/** 配置参考：全部 annotate() 选项的名称、默认值与说明；与 README 的「全部配置」表保持一致 */
import { For } from 'solid-js'
import { CodeBlock } from '../CodeBlock'
import { type SiteMessageKey, t } from '../i18n'

interface OptionRow {
  name: string
  /** 语言无关的代码值；带语义的默认值改用 defKey 文案 */
  def: string
  defKey?: SiteMessageKey
  descKey: SiteMessageKey
}

/** 展示顺序：跳转与预览 → 导出与视觉 → 钩子 → 服务与边界 */
const OPTIONS: OptionRow[] = [
  { name: 'editor', def: '', defKey: 'optDefAuto', descKey: 'optEditorDesc' },
  { name: 'hotKeys', def: `['altKey', 'shiftKey']`, descKey: 'optHotKeysDesc' },
  { name: 'hoverPreview', def: 'true', descKey: 'optHoverPreviewDesc' },
  { name: 'locale', def: `'en'`, descKey: 'optLocaleDesc' },
  { name: 'surroundingLines', def: '4', descKey: 'optSurroundingLinesDesc' },
  { name: 'context', def: '', defKey: 'optDefContext', descKey: 'optContextDesc' },
  { name: 'animation', def: 'true', descKey: 'optAnimationDesc' },
  { name: 'theme', def: '', defKey: 'optDefBuiltIn', descKey: 'optThemeDesc' },
  { name: 'formatCopy', def: '', defKey: 'optDefBuiltIn', descKey: 'optFormatCopyDesc' },
  { name: 'onCopy', def: '—', descKey: 'optOnCopyDesc' },
  { name: 'maxBodyBytes', def: '2 MB', descKey: 'optMaxBodyBytesDesc' },
  { name: 'projectRoot', def: 'workspace root', descKey: 'optProjectRootDesc' },
  { name: 'allowedRoots', def: '[vite.root]', descKey: 'optAllowedRootsDesc' },
  { name: 'transforms', def: '[reactTransform]', descKey: 'optTransformsDesc' },
  { name: 'client', def: 'true', descKey: 'optClientDesc' },
]

const HOOKS_CODE = `annotate({
  // 浏览器端：自定义剪贴板内容（函数以源码内联，须自包含）
  formatCopy: ({ annotations, fields }) => annotations.map((a) => a.question).join('\\n'),

  // Node 端：复制后把上下文派发给 agent 改代码
  onCopy: ({ markdown }) => {
    spawn('pi', ['-p', markdown], { stdio: 'inherit' })
  },
})`

export function Options() {
  return (
    <section id="options" class="border-b border-line">
      <div class="mx-auto max-w-7xl px-6 py-24">
        <h2 class="text-2xl font-semibold tracking-tight">{ t('optTitle') }</h2>
        <p class="mt-3 max-w-lg text-muted">{ t('optSubtitle') }</p>
        <div class="mt-12 overflow-x-auto rounded-lg border border-line">
          <table class="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr class="border-b border-line bg-surface text-left text-xs text-muted">
                <th scope="col" class="px-5 py-3 font-medium">{ t('optColName') }</th>
                <th scope="col" class="px-5 py-3 font-medium">{ t('optColDefault') }</th>
                <th scope="col" class="px-5 py-3 font-medium">{ t('optColDesc') }</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-line">
              <For each={ OPTIONS }>
                { (option) => (
                  <tr>
                    <td class="whitespace-nowrap px-5 py-3 font-mono text-xs">{ option.name }</td>
                    <td class="whitespace-nowrap px-5 py-3 font-mono text-xs text-muted">
                      { option.defKey ? t(option.defKey) : option.def }
                    </td>
                    <td class="px-5 py-3 leading-relaxed text-muted">{ t(option.descKey) }</td>
                  </tr>
                ) }
              </For>
            </tbody>
          </table>
        </div>
        <div class="mt-10">
          <h3 class="font-medium">{ t('optHooksTitle') }</h3>
          <p class="mt-2 text-sm text-muted">{ t('optHooksCaption') }</p>
          <div class="mt-4">
            <CodeBlock code={ HOOKS_CODE } lang="ts" />
          </div>
        </div>
      </div>
    </section>
  )
}
