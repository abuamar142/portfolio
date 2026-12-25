import client from '@/services/client'
import type { CreateFeedbackRequest, FeedbackListResponse } from '@/types/feedback'

/** The only write that needs no login. */
export async function submitFeedback(req: CreateFeedbackRequest): Promise<void> {
  await client.post('/feedback', req)
}

export async function fetchFeedback(): Promise<FeedbackListResponse> {
  const { data } = await client.get('/feedback')
  return data.data
}

export async function updateFeedbackStatus(id: string, status: 'new' | 'read'): Promise<void> {
  await client.patch(`/feedback/${id}`, { status })
}

export async function deleteFeedback(id: string): Promise<void> {
  await client.delete(`/feedback/${id}`)
}
