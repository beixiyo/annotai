# annotai

> **annotai** = annot**ate** + **AI** —— 把页面元素标注成 AI 可用的源码上下文

<p align="center"><a href="README.md">English</a> | 简体中文</p>

<p align="center">
  <a href="https://www.npmjs.com/package/annotai"><img src="https://img.shields.io/npm/v/annotai?style=flat&amp;logo=npm&amp;logoColor=white&amp;color=CB3837&amp;label=npm" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/annotai"><img src="https://img.shields.io/npm/dt/annotai?style=flat&amp;logo=npm&amp;logoColor=white&amp;color=CB3837&amp;label=downloads" alt="npm downloads"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-MIT-blue?style=flat&amp;logo=opensourceinitiative&amp;logoColor=white" alt="MIT license"></a>
  <br>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat&amp;logo=typescript&amp;logoColor=white" alt="TypeScript"></a>
  <a href="https://vitejs.dev/"><img src="https://img.shields.io/badge/Vite-646CFF?style=flat&amp;logo=vite&amp;logoColor=white" alt="Vite"></a>
  <a href="https://playwright.dev/"><img src="https://img.shields.io/badge/Playwright-2EAD33?style=flat&amp;logo=playwright&amp;logoColor=white" alt="Playwright"></a>
  <br>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-61DAFB?style=flat&amp;logo=react&amp;logoColor=black" alt="React"></a>
  <a href="https://vuejs.org/"><img src="https://img.shields.io/badge/Vue-4FC08D?style=flat&amp;logo=vuedotjs&amp;logoColor=white" alt="Vue"></a>
  <a href="https://solidjs.com/"><img src="https://img.shields.io/badge/Solid-2C4F7C?style=flat&amp;logo=solid&amp;logoColor=white" alt="Solid"></a>
</p>

让 AI 看见你在说哪个元素：在浏览器里框选页面元素，收集精确源码上下文与问题，复制 Markdown 直接交给 AI；按住 Alt+Shift 点击可在编辑器或 IDE 中打开源码。点击命中预构建组件库渲染的 DOM（无定义处标记）时，只要使用处路径已传播到根元素，就回退选中该组件的使用处 JSX

![demo](https://github.com/beixiyo/annotai/releases/download/v0.3.0/demo.zh.gif)

打开面板 → 框选元素 → 输入问题 → 继续选下一处（已写好的自动保留）→ 复制。悬停即可预览源码（元素行高亮、Prism 语法着色）

## 与同类工具对比

| 能力           | annotai                                                                                        | [code-inspector-plugin](https://github.com/zh-lx/code-inspector) | [agentation](https://github.com/benjitaylor/agentation) |
| -------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------- |
| 源码定位       | sourcemap 精确到行列                                                                           | 精确                                                             | 不准确，无文件路径                                      |
| Neovim 跳转    | ✔ socket 发现、cwd 匹配、UTF-16 列换算                                                         | ✘                                                                | ✘                                                       |
| 其他编辑器     | `open` 钩子任意接入，无实例时回退 launch-ide                                                   | VSCode / Cursor / WebStorm                                       | ✘                                                       |
| DOM 明文位置   | `data-annotai-path`（定义处）+ `data-annotai-use-path`（使用处），同一元素上 DevTools 直接可读 | `data-insp-path`，调用点覆盖定义处                               | ✘                                                       |
| 悬停源码预览   | ✔ 元素行高亮 + 语法着色 + 自动滚入可视区                                                       | ✘                                                                | ✘                                                       |
| 交给 AI 的产物 | 带路径行列与源码片段的 Markdown，粘贴即用                                                      | 无（面向人工跳转）                                               | CSS 选择器，AI 需二次 grep                              |
| 问题清单       | 框选 + 备注 + 字段开关，按组保存                                                               | ✘                                                                | ✘                                                       |
| 框架           | React / Vue / Solid                                                                            | React / Vue 等                                                   | React                                                   |
| 形态           | 构建期插件，仅 dev，产物零残留                                                                 | 同                                                               | React 运行时组件，生产环境也挂载                        |

## 接入

```sh
npm install -D annotai
yarn add -D annotai
pnpm add -D annotai
bun add -d annotai
```

```ts
import react from '@vitejs/plugin-react'
import { annotate } from 'annotai/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  // annotai 放在框架插件之前
  plugins: [annotate({ editor: { name: 'nvim' } }), react()],
})
```

工具栏自动注入，应用无需挂载组件；生产构建不注入、不启动源码服务

常用配置（全部可省略）：

```ts
annotate({
  editor: { name: 'nvim' }, // 或 open 钩子接任意编辑器
  hoverPreview: true, // 悬停源码预览；{ width, maxLines } 定制卡片
  locale: 'zh', // 界面与导出语言，默认 'en'
  hotKeys: ['altKey', 'shiftKey'], // [] 关闭跳转快捷键
  surroundingLines: 4, // 导出片段的上下文行数
  context: { domPath: false }, // Markdown 字段开关
  animation: true, // 系统减少动态效果偏好优先
  theme: {
    dimOpacity: 0.4, // 选择模式下指针在页面上时面板的透明度（1 关闭淡出）
    vars: { '--sn-primary': '#6366f1' }, // 覆盖任意 --sn-* CSS 变量：面板色板、选择高亮、预览、语法 token 色
  },
})
```

工具的全部视觉都由 shadow host 上的 `--sn-*` CSS 变量驱动，`theme.vars` 可逐项覆盖（面板色板 `--sn-panel/--sn-text/--sn-line/…`、选择高亮 `--sn-highlight*/--sn-drag-*`、悬停预览 `--sn-preview-*`、语法 token `--sn-tok-*`）。设置后工具不再跟随系统深浅色切换

### 全部配置

| 配置               | 类型                                                   | 默认                                        | 说明                                                                                                                                                              |
| ------------------ | ------------------------------------------------------ | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `editor`           | `{ name?: 'nvim'; server?: string } \| { open }`       | Neovim 自动发现                             | 跳转编辑器：默认自动发现 Neovim socket，无实例时回退 launch-ide 识别运行中的 IDE（`CODE_EDITOR` 环境变量可指定）；`server` 直连指定 socket；`open` 钩子完全自定义 |
| `hotKeys`          | `('altKey' \| 'shiftKey' \| 'ctrlKey' \| 'metaKey')[]` | `['altKey', 'shiftKey']`                    | 打开编辑器的修饰键组合；`[]` 关闭快捷键                                                                                                                           |
| `hoverPreview`     | `boolean \| { width?; maxLines? }`                     | `true`（`width` 560、`maxLines` 20）        | 悬停源码预览                                                                                                                                                      |
| `locale`           | `'zh' \| 'en'`                                         | `'en'`                                      | 界面与 Markdown 导出语言                                                                                                                                          |
| `surroundingLines` | `number`                                               | `4`                                         | 源码片段上下各附带的行数（0–100）                                                                                                                                 |
| `context`          | `Partial<ContextOptions>`                              | 位置 / 片段 / 类名 / 文本开启，DOM 路径关闭 | Markdown 导出的字段开关                                                                                                                                           |
| `animation`        | `boolean`                                              | `true`                                      | 面板与高亮交互动画；系统减少动态效果偏好优先                                                                                                                      |
| `theme`            | `{ dimOpacity?; vars? }`                               | 内置主题（`dimOpacity` 0.3）                | 面板淡出透明度与任意 `--sn-*` CSS 变量覆盖                                                                                                                        |
| `formatCopy`       | `(context) => string`                                  | 内置 Markdown                               | 浏览器端自定义剪贴板内容；函数以源码内联，须自包含                                                                                                                |
| `onCopy`           | `(payload) => void \| Promise<void>`                   | ——                                          | Node 侧复制钩子：收到最终 Markdown 与全部标注；异步执行不阻塞浏览器，失败打印到终端                                                                               |
| `maxBodyBytes`     | `number`                                               | `2097152`                                   | 源码服务单个请求体上限（字节）                                                                                                                                    |
| `projectRoot`      | `string`                                               | Vite workspace root                         | Markdown 相对路径基准；不扩大允许读取的目录                                                                                                                       |
| `allowedRoots`     | `string[]`                                             | `[vite.root]`                               | 可处理源码的目录，相对 Vite root；符号链接按真实路径校验                                                                                                          |
| `transforms`       | `SourceTransform[]`                                    | `[reactTransform]`                          | 语法适配器，按顺序取第一个支持当前文件的；Vue / Solid 换内置对应转换器                                                                                            |
| `client`           | `boolean`                                              | `true`                                      | 是否注入浏览器工具栏                                                                                                                                              |

自定义剪贴板内容 —— annotai 把上下文交给你：

```ts
annotate({
  // 在浏览器执行；须自包含（不引用闭包或 Node API）
  formatCopy: ({ annotations, fields }) => annotations.map((a) => a.question).join('\n'),
})
```

每次复制还会转交给你的 Node 侧钩子 —— 最终 Markdown 和结构化标注都交给你，接下来做什么由你决定（派发给 agent 改代码、POST 出去、写文件……）：

```ts
annotate({
  // 运行在 Vite 开发服务进程（Node）；异步执行不阻塞浏览器，错误打印在终端
  onCopy: ({ markdown }) => {
    spawn('pi', ['-p', markdown], { stdio: 'inherit' })
  },
})
```

载荷搭的是元素解析同一个开发服务端点，请求体默认上限 2MB，复制内容很大时用 `maxBodyBytes` 调大

Alt+Shift 点击会在你正在使用的编辑器或 IDE 中打开源码：自动识别正在运行的 VS Code、Cursor、WebStorm 等 IDE 和 Neovim；也可以用 `CODE_EDITOR` 环境变量（或写在 `.env.local`）指定，或用 `open` 钩子完全自定义：

```ts
annotate({
  editor: {
    open: ({ file, line, column }) => execFile('code', ['--goto', `${file}:${line}:${column}`]),
  },
})
```

### Vue / Solid 项目

默认按 React JSX 转换。Vue / Solid 项目换成内置的对应转换器即可（无需自己写）：

```ts
import { annotate } from 'annotai/vite'
import { vueTransform } from 'annotai/vue'
// Solid: import { solidTransform } from 'annotai/solid'

export default defineConfig({
  plugins: [annotate({ transforms: [vueTransform] }), vue()],
})
```

需要显式声明是因为 `.tsx/.jsx` 无法区分 React 还是 Solid 编译目标，只能由你说了算

## License

MIT
