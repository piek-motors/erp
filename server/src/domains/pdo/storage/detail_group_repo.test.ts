import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { DetailGroupRepo } from './detail_group_repo.js'

function fixture(hasChild = false) {
  const groups = [{ id: 1, parent_id: null as number | null }]
  if (hasChild) groups.push({ id: 2, parent_id: 1 })
  const details = [{ id: 10 }]
  const associations = [{ group_id: 1, detail_id: 10 }]
  const db = {
    transaction: () => ({
      execute: (fn: (trx: typeof db) => unknown) => fn(db),
    }),
    selectFrom: (table: string) => {
      let field = ''
      let value = 0
      const query = {
        select: () => query,
        where: (f: string, _op: string, v: number) => {
          field = f
          value = v
          return query
        },
        forUpdate: () => query,
        executeTakeFirst: async () =>
          table === 'pdo.detail_group'
            ? groups.find(group => group[field as 'id' | 'parent_id'] === value)
            : undefined,
      }
      return query
    },
    deleteFrom: (table: string) => ({
      where: (_field: string, _op: string, id: number) => ({
        execute: async () => {
          const items =
            table === 'pdo.detail_group_details' ? associations : groups
          for (let i = items.length - 1; i >= 0; i--) {
            const item = items[i]
            if (('group_id' in item ? item.group_id : item.id) === id)
              items.splice(i, 1)
          }
        },
      }),
    }),
  }
  return {
    repo: new DetailGroupRepo(db as never),
    groups,
    details,
    associations,
  }
}

test('deleting a group removes its membership but preserves details', async () => {
  const data = fixture()
  await data.repo.delete(1)
  assert.deepEqual(data.groups, [])
  assert.deepEqual(data.associations, [])
  assert.deepEqual(data.details, [{ id: 10 }])
})

test('deleting a group with subgroups is rejected without changes', async () => {
  const data = fixture(true)
  await assert.rejects(() => data.repo.delete(1), /подгрупп/)
  assert.equal(data.groups.length, 2)
  assert.equal(data.associations.length, 1)
})
