import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { SupplyReason, WriteoffReason } from 'shared'
import { Warehouse } from './warehouse_service.js'

test('stock correction uses the locked current balance and records the difference', async () => {
  let balance = 10
  const query = {
    select: () => query,
    where: () => query,
    forUpdate: () => query,
    executeTakeFirstOrThrow: async () => ({ on_hand_balance: balance }),
  }
  const warehouse = new Warehouse({ selectFrom: () => query } as never, 1)
  warehouse.supplyDetails = async (_id, qty, reason) => {
    assert.equal(reason, SupplyReason.StockCorrection)
    balance += qty
    return { operation_id: 1, on_hand_balance: balance }
  }
  warehouse.writeoffDetails = async (_id, qty, reason) => {
    assert.equal(reason, WriteoffReason.StockCorrection)
    balance -= qty
    return { operation_id: 2, on_hand_balance: balance }
  }
  assert.equal(await warehouse.correctDetailBalance(1, 15), 15)
  assert.equal(await warehouse.correctDetailBalance(1, 3), 3)
  assert.equal(await warehouse.correctDetailBalance(1, 3), 3)
})
