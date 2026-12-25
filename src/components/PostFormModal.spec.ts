import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { AxiosError, type AxiosResponse } from 'axios'
import { createI18n } from 'vue-i18n'
import PostFormModal from '@/components/PostFormModal.vue'
import id from '@/locales/id'
import { createPost, updatePost, uploadPostImage } from '@/services/post'
import type { Post } from '@/types/post'

vi.mock('@/services/post')
vi.mock('@/lib/shrinkImage', () => ({ shrinkImage: (file: File) => Promise.resolve(file) }))

const POST: Post = {
  id: '7',
  kind: 'article',
  slug: 'tulisan-lama',
  title: 'Tulisan Lama',
  excerpt: '',
  body: 'isi lama',
  tags: [],
  date: '2026-12-01',
  published: true,
}

async function open(post: Post | null = null) {
  const wrapper = mount(PostFormModal, {
    props: { show: false, post },
    global: {
      plugins: [createI18n({ legacy: false, locale: 'id', messages: { id } })],
      stubs: { teleport: true },
    },
  })
  await wrapper.setProps({ show: true })
  return wrapper
}

const value = (wrapper: Awaited<ReturnType<typeof open>>, selector: string) =>
  (wrapper.find(selector).element as HTMLInputElement).value

beforeEach(() => localStorage.clear())
afterEach(() => vi.clearAllMocks())

describe('PostFormModal', () => {
  it('derives the address from the title until it is edited', async () => {
    const wrapper = await open()
    await wrapper.find('#post-title').setValue('Halo, Dunia!')
    expect(value(wrapper, '#post-slug')).toBe('halo-dunia')
    await wrapper.find('#post-slug').setValue('alamat-sendiri')
    await wrapper.find('#post-title').setValue('Judul Lain')
    expect(value(wrapper, '#post-slug')).toBe('alamat-sendiri')
  })

  it('keeps the address of a published post', async () => {
    const wrapper = await open(POST)
    await wrapper.find('#post-title').setValue('Judul Lain')
    expect(value(wrapper, '#post-slug')).toBe('tulisan-lama')
    expect(wrapper.find('#post-slug').attributes('disabled')).toBeDefined()
  })

  it('brings back unsaved text, per post, until it is discarded', async () => {
    const first = await open(POST)
    await first.find('#post-body').setValue('paragraf panjang')
    first.unmount()

    expect(value(await open(), '#post-body')).toBe('')
    const second = await open(POST)
    expect(value(second, '#post-body')).toBe('paragraf panjang')
    await second.find('[role="status"] button').trigger('click')
    expect(value(second, '#post-body')).toBe('isi lama')
    second.unmount()
    expect((await open(POST)).find('[role="status"]').exists()).toBe(false)
  })

  it('saves as a draft by default and forgets the backup', async () => {
    const wrapper = await open()
    await wrapper.find('#post-title').setValue('Halo')
    await wrapper.find('#post-body').setValue('isi')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(vi.mocked(createPost).mock.calls[0]![0]).toMatchObject({ slug: 'halo', published: false })
    expect(wrapper.emitted('saved')).toHaveLength(1)
    expect(localStorage.length).toBe(0)
  })

  it('stays open with the text when the address is taken', async () => {
    vi.mocked(updatePost).mockRejectedValue(
      new AxiosError('', '', undefined, undefined, { status: 409, data: {} } as AxiosResponse),
    )
    const wrapper = await open(POST)
    await wrapper.find('#post-body').setValue('isi baru')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toBe(id.dashboard.posts.slugTaken)
    expect(wrapper.emitted('close')).toBeUndefined()
    expect(value(wrapper, '#post-body')).toBe('isi baru')
  })

  it('adds pasted images one after another and ignores other files', async () => {
    vi.mocked(uploadPostImage)
      .mockResolvedValueOnce('https://files.example/a.webp')
      .mockResolvedValueOnce('https://files.example/b.webp')
    const wrapper = await open()
    const body = wrapper.find('#post-body')
    const paste = async (type: string) => {
      await body.trigger('paste', { clipboardData: { files: [new File(['x'], 'x', { type })] } })
      await flushPromises()
    }

    await paste('application/pdf')
    expect(uploadPostImage).not.toHaveBeenCalled()
    await paste('image/png')
    await paste('image/jpeg')
    const alt = id.dashboard.posts.imageDescription
    expect(value(wrapper, '#post-body')).toBe(
      `![${alt}](https://files.example/a.webp)\n\n![${alt}](https://files.example/b.webp)\n\n`,
    )
  })

  it('sends an English version only when it has a title and a body', async () => {
    vi.mocked(updatePost).mockResolvedValue()
    const wrapper = await open(POST)
    const disabled = () => wrapper.find('button[type="submit"]').attributes('disabled')
    await wrapper.find('#post-en-title').setValue('Old Post')
    expect(disabled()).toBeDefined()
    await wrapper.find('#post-en-body').setValue('old text')
    expect(disabled()).toBeUndefined()
    await wrapper.find('form').trigger('submit')
    expect(vi.mocked(updatePost).mock.calls[0]![1].en).toEqual({
      title: 'Old Post',
      excerpt: '',
      body: 'old text',
    })
  })
})
