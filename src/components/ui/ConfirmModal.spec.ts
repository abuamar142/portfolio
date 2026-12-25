import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import BaseModal from '@/components/ui/BaseModal.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import id from '@/locales/id'

// BaseModal teleports to <body>, so assertions read from there and each case
// starts with an empty one.
afterEach(() => {
  document.body.innerHTML = ''
})

function mountConfirm(props: Record<string, unknown>) {
  const i18n = createI18n({ legacy: false, locale: 'id', messages: { id } })
  const host = document.createElement('div')
  document.body.appendChild(host)
  const wrapper = mount(ConfirmModal, {
    props: { open: true, title: 'Hapus kutipan ini?', ...props },
    global: { plugins: [i18n] },
    attachTo: host,
  })
  return wrapper
}

function dialog() {
  const all = document.body.querySelectorAll('dialog')
  return all[all.length - 1]!
}

function buttons(): HTMLButtonElement[] {
  return [...dialog().querySelectorAll('button')]
}

describe('ConfirmModal', () => {
  it('renders the title and both actions', () => {
    mountConfirm({})
    expect(dialog().textContent).toContain('Hapus kutipan ini?')
    const labels = buttons().map((b) => b.textContent?.trim())
    expect(labels).toContain('Batal')
    expect(labels).toContain('Hapus')
  })

  it('emits confirm when the destructive action is pressed', async () => {
    const wrapper = mountConfirm({})
    buttons().find((b) => b.textContent?.includes('Hapus'))!.click()
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('confirm')).toHaveLength(1)
  })

  it('emits cancel when the cancel action is pressed', async () => {
    const wrapper = mountConfirm({})
    buttons().find((b) => b.textContent?.includes('Batal'))!.click()
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('cancel')).toHaveLength(1)
  })

  it('exposes a busy state while the request runs', () => {
    mountConfirm({ busy: true })
    const confirmBtn = buttons().find((b) => b.textContent?.includes('Hapus'))!
    expect(confirmBtn.getAttribute('aria-busy')).toBe('true')
    expect(confirmBtn.disabled).toBe(true)
  })

  it('keeps the page locked when another, closed dialog mounts and unmounts', () => {
    mountConfirm({})
    const closed = mountConfirm({ open: false })
    expect(document.documentElement.style.overflow).toBe('hidden')
    closed.unmount()
    expect(document.documentElement.style.overflow).toBe('hidden')
  })

  it('stays open when a file picker inside it is dismissed', () => {
    const wrapper = mount(BaseModal, {
      props: { open: true, closeLabel: 'Tutup' },
      slots: { default: '<input type="file" />' },
    })
    // Dismissing the picker fires a bubbling `cancel` on the input.
    dialog().querySelector('input')!.dispatchEvent(new Event('cancel', { bubbles: true }))
    expect(wrapper.emitted('close')).toBeUndefined()
  })

  it('uses the shared dialog shell with an accessible name', () => {
    mountConfirm({})
    const dlg = dialog()
    expect(dlg.getAttribute('aria-modal')).toBe('true')
    expect(dlg.getAttribute('aria-labelledby')).toBeTruthy()
  })
})
