import sharp from 'sharp'

export async function createImagePreview(input: Buffer): Promise<Buffer> {
  return sharp(input, { autoOrient: true })
    .resize(320, 320, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 75 })
    .toBuffer()
}
