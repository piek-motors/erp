import assert from 'node:assert/strict'
import test from 'node:test'
import sharp from 'sharp'
import { createImagePreview } from './image_preview.js'

test('creates a bounded WebP preview without changing the original', async () => {
  const original = await sharp({
    create: { width: 1600, height: 800, channels: 3, background: '#336699' },
  })
    .png()
    .toBuffer()
  const preview = await createImagePreview(original)
  const metadata = await sharp(preview).metadata()
  assert.equal(metadata.format, 'webp')
  assert.equal(metadata.width, 320)
  assert.equal(metadata.height, 160)
  assert.equal((await sharp(original).metadata()).width, 1600)
})

test('does not enlarge small photos', async () => {
  const original = await sharp({
    create: { width: 40, height: 20, channels: 3, background: '#336699' },
  })
    .png()
    .toBuffer()
  const metadata = await sharp(await createImagePreview(original)).metadata()
  assert.equal(metadata.width, 40)
  assert.equal(metadata.height, 20)
})
