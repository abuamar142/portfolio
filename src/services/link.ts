import client from '@/services/client'
import type { LinkListResponse, LinkTagResponse } from '@/types/link'

export async function fetchLinks(params: {
  search?: string
  tag?: string
  page?: number
  limit?: number
}): Promise<LinkListResponse> {
  const { data } = await client.get('/links', { params })
  return data.data
}

export async function fetchLinkTags(): Promise<LinkTagResponse[]> {
  const { data } = await client.get('/links/tags')
  return data.data || []
}

export async function createLink(req: {
  url: string
  title: string
  description?: string
  tags?: string[]
}): Promise<void> {
  await client.post('/links', req)
}

export async function updateLink(
  id: string,
  req: { url: string; title: string; description?: string; tags?: string[] },
): Promise<void> {
  await client.put(`/links/${id}`, req)
}

export async function deleteLink(id: string): Promise<void> {
  await client.delete(`/links/${id}`)
}
