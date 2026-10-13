/** 会话交互回归：选择模式吞点击、Escape 作用域、拖框收尾与热键预览失焦清理 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountAnnotai } from '../src/index.js'

function config() {
  return {
    endpoint: '/__annotai',
    token: '',
    animation: false,
    hotKeys: ['altKey', 'shiftKey'] as Array<'altKey' | 'shiftKey'>,
    locale: 'zh' as const,
  }
}

const mounted: Array<() => void> = []

function mount() {
  const dispose = mountAnnotai(config())
  mounted.push(dispose)
  return dispose
}

function host() {
  return document.querySelector<HTMLElement>('[data-annotai-ui]')!
}

function panel() {
  return host().shadowRoot!
}

function action(name: string) {
  return panel().querySelector<HTMLButtonElement>(`[data-action="${name}"]`)
}

function click(node: Element, options: MouseEventInit = {}) {
  node.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, ...options }))
}

function pointer(type: string, node: Element, x: number, y: number) {
  node.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, button: 0, clientX: x, clientY: y }))
}

function externalTarget(id: string, text = '操作') {
  const button = document.createElement('button')
  button.dataset.annotai = id
  button.textContent = text
  document.body.append(button)
  return button
}

beforeEach(() => {
  // 源码解析请求挂起即可：这些用例只关心事件流，不关心解析结果
  vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise<Response>(() => {}))
})

afterEach(() => {
  mounted.splice(0).forEach((dispose) => dispose())
  document.body.replaceChildren()
  localStorage.removeItem('annotai:launcher-position')
  vi.restoreAllMocks()
})

describe('会话交互', () => {
  it('框选时吞掉未标注页面元素的点击', () => {
    mount()
    click(action('toggle-panel')!)
    expect(action('toggle-selection')!.getAttribute('aria-pressed')).toBe('true')

    const link = document.createElement('a')
    link.href = '#navigated'
    link.textContent = '普通链接'
    document.body.append(link)
    const appHandler = vi.fn()
    link.addEventListener('click', appHandler)

    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    link.dispatchEvent(event)
    expect(appHandler).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(true)
  })

  it('面板打开时，页面输入框中的 Escape 仍可达应用', async () => {
    mount()
    click(action('toggle-panel')!)
    click(action('toggle-selection')!)
    expect(action('toggle-selection')!.getAttribute('aria-pressed')).toBe('false')

    const input = document.createElement('input')
    document.body.append(input)
    const appHandler = vi.fn()
    document.addEventListener('keydown', appHandler)
    try {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
      expect(appHandler).toHaveBeenCalledTimes(1)
      expect(appHandler.mock.calls[0][0].defaultPrevented).toBe(false)
      await Promise.resolve()
      expect(action('close-panel')).toBeTruthy()
    }
    finally {
      document.removeEventListener('keydown', appHandler)
    }
  })

  it('面板内输入法组词期间忽略 Escape', async () => {
    mount()
    click(action('toggle-panel')!)
    click(action('toggle-selection')!)
    const target = panel().querySelector('textarea') ?? action('close-panel')!
    target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, composed: true }))
    await Promise.resolve()
    expect(action('close-panel')).toBeTruthy()
  })

  it('拖拽结束在面板上方时完成拖拽，而不是留下拖拽框', () => {
    mount()
    click(action('toggle-panel')!)
    pointer('pointerdown', document.body, 10, 10)
    pointer('pointermove', document.body, 200, 200)
    expect(panel().querySelector('.annotai-drag-box')).toBeTruthy()

    pointer('pointerup', action('close-panel')!, 200, 200)
    expect(panel().querySelector('.annotai-drag-box')).toBeNull()
    // 松开后无按键移动不应再拉出拖框
    pointer('pointermove', document.body, 300, 300)
    expect(panel().querySelector('.annotai-drag-box')).toBeNull()
  })

  it('窗口失焦时清除热键预览高亮', () => {
    const target = externalTarget('preview')
    mount()
    target.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, altKey: true, shiftKey: true }))
    expect(panel().querySelector('.annotai-highlight.hovered')).toBeTruthy()

    window.dispatchEvent(new Event('blur'))
    expect(panel().querySelector('.annotai-highlight.hovered')).toBeNull()
  })

  it('选择最近的使用处路径元素，而不是远处的已标注祖先', () => {
    mount()
    // 模拟预构建组件库渲染的子树：内部无定义处标记，根上只有使用处明文路径
    const root = document.createElement('div')
    root.dataset.annotai = 'workspace-root'
    const button = document.createElement('button')
    button.setAttribute('data-annotai-use-path', '/workspace/src/App.tsx:10:9')
    const icon = document.createElement('span')
    icon.textContent = '加号图标'
    button.append(icon)
    root.append(button)
    document.body.append(root)

    // 指针落在库渲染的内部节点上：应停在使用处按钮，而不是更外层的定义处祖先
    icon.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, composed: true, altKey: true, shiftKey: true }))
    const label = panel().querySelector('.annotai-highlight.hovered .annotai-highlight-label')
    expect(label?.textContent).toMatch(/^button ·/)
  })
})
