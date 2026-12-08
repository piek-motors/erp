import assert from 'node:assert/strict'
import test from 'node:test'
import { findDetailPhoto } from './photo'

test('only the attachment named photo is used for the preview', () => {
  const drawing = { id: 4, name: 'drawing.png' }
  const photo = { id: 3, name: 'photo' }
  assert.equal(findDetailPhoto([drawing, photo]), photo)
  assert.equal(findDetailPhoto([drawing]), undefined)
})

test('uses the newest photo when more than one exists', () => {
  const old = { id: 1, name: 'photo' }
  const newest = { id: 2, name: 'photo' }
  assert.equal(findDetailPhoto([newest, old]), newest)
})
