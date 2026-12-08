import { makeAutoObservable } from 'mobx'
import { app_cache } from '@/domains/pdo/cache'
import { matrixDecoder } from '@/lib/rpc/matrix_decoder'
import { rpc } from '@/lib/rpc/rpc.client'
import { LoadingController } from '@/lib/store/loading_controller'
import { notifier } from '@/lib/store/notifier.store'
import type { DetailInTheGroup } from '@/server/domains/pdo/storage/detail_group_repo'
import { DetailSt } from '../detail/detail.state'
import { store } from './group.store'

type DetailInTheGroupWithStock = DetailInTheGroup & {
  safe_stock_leftover?: number | null
}

export class DetailGroupingApi {
  readonly groups_tree_loading = new LoadingController()
  readonly details_loading = new LoadingController()

  constructor() {
    makeAutoObservable(this)
  }

  async list_groups() {
    return this.groups_tree_loading.run(async () => {
      await app_cache.groups.invalidate()
    })
  }

  async load_details(groupId: number) {
    return this.details_loading.run(async () => {
      const resp = await rpc.pdo.detail_groups.get.query({ groupId })
      const details = matrixDecoder<DetailInTheGroupWithStock>(resp.details)
      store.open_group(
        resp.group,
        details.map(d => {
          const detail = new DetailSt()
          detail.id = d.id
          detail.name = d.name
          detail.drawing_number = d.drawing_number ?? ''
          detail.group_assigment.set_group_ids(d.group_ids)
          detail.warehouse.setStock(d.on_hand_balance)
          detail.safe_stock_leftover = d.safe_stock_leftover ?? null
          detail.stock_location = d.stock_location
          return detail
        }),
      )
    })
  }

  async create_group(name: string, parent_id?: number | null) {
    return this.groups_tree_loading.run(async () => {
      const newGroup = await rpc.pdo.detail_groups.create.mutate({
        name,
        parent_id,
      })
      await app_cache.groups.invalidate()
      return newGroup
    })
  }

  async delete_group(id: number) {
    await rpc.pdo.detail_groups.delete.mutate({ id })
    const results = await Promise.allSettled([
      app_cache.groups.invalidate(),
      app_cache.details.invalidate(),
    ])
    if (results.some(result => result.status === 'rejected'))
      notifier.warn(
        'Группа удалена, но не удалось обновить список. Обновите страницу.',
      )
  }

  async update_group(id: number, name: string, parent_id?: number | null) {
    return this.groups_tree_loading.run(async () => {
      const updatedGroup = await rpc.pdo.detail_groups.update.mutate({
        id,
        name,
        parent_id,
      })
      await app_cache.groups.invalidate()
      return updatedGroup
    })
  }
}

export const api = new DetailGroupingApi()
