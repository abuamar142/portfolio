import type { Achievement } from '@/types/portfolio'
import client from '@/services/client'
import { parseAchievements } from '@/lib/portfolioPayload'
import { FILES_URL } from '@/site'

export async function fetchAchievements(): Promise<Achievement[]> {
  const response = await client.get('/achievements')
  return parseAchievements(response.data)
}

export async function createAchievement(
  req: Omit<Achievement, 'id' | 'created_at' | 'file_key' | 'file_name' | 'file_size'>,
): Promise<Achievement> {
  const { data } = await client.post('/achievements', req)
  return data.data
}

export async function updateAchievement(
  id: string,
  req: Partial<Omit<Achievement, 'id' | 'created_at' | 'file_key' | 'file_name' | 'file_size'>>,
): Promise<Achievement> {
  const { data } = await client.put(`/achievements/${id}`, req)
  return data.data
}

export async function deleteAchievement(id: string): Promise<void> {
  await client.delete(`/achievements/${id}`)
}

export async function uploadAchievementFile(
  id: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<Achievement> {
  const { data } = await client.post(`/achievements/${id}/file`, file, {
    headers: {
      'Content-Type': file.type,
      'X-File-Name': encodeURIComponent(file.name),
    },
    maxBodyLength: Infinity,
    timeout: 120_000,
    onUploadProgress: (e: { loaded: number; total?: number }) => {
      if (!onProgress || !e.total) return
      onProgress(Math.round((e.loaded * 100) / e.total))
    },
  })
  return data.data
}

export async function deleteAchievementFile(id: string): Promise<Achievement> {
  const { data } = await client.delete(`/achievements/${id}/file`)
  return data.data
}

export function achievementEvidenceUrl(a: Achievement): string | null {
  if (a.file_key) return `${FILES_URL}/${a.file_key}`
  return null
}
