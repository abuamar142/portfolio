/** nginx in front of the API refuses bodies above 1 MB. */
const MAX_BYTES = 950_000

/** Longest side and quality, from good to small. */
const STEPS = [
  [1600, 0.85],
  [1600, 0.6],
  [1000, 0.5],
] as const

/**
 * An image small enough to upload and quick to load for readers. Drawing it
 * again also drops the photo's metadata, such as where it was taken.
 */
export async function shrinkImage(file: Blob): Promise<Blob> {
  const image = await createImageBitmap(file)
  try {
    for (const [side, quality] of STEPS) {
      const blob = await encode(image, side, quality)
      if (blob && blob.size <= MAX_BYTES) return blob
    }
  } finally {
    image.close()
  }
  throw new Error('image is still too large')
}

async function encode(image: ImageBitmap, side: number, quality: number): Promise<Blob | null> {
  const scale = Math.min(1, side / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const context = canvas.getContext('2d')!
  context.drawImage(image, 0, 0, canvas.width, canvas.height)

  const toBlob = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))
  const webp = await toBlob('image/webp')
  if (webp?.type === 'image/webp') return webp

  // This browser cannot write WebP and answered with PNG, which is large for
  // photos. JPEG has no transparency, so it needs a background.
  context.globalCompositeOperation = 'destination-over'
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  return toBlob('image/jpeg')
}
