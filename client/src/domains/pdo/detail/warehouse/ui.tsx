import { Stack } from '@mui/joy'
import { useCallback, useEffect, useState } from 'react'
import {
  OperationSubject,
  OperationType,
  time,
  SupplyReason,
  Unit,
  uiSupplyReason,
  uiWriteoffReason,
  WriteoffReason,
} from 'shared'
import { NumberInput } from '@/components/inputs/number_input'
import { AdaptiveNumberFormatter } from '@/domains/pdo/shared/adaptive_number_formatter'
import { value_with_unit } from '@/domains/pdo/shared/basic'
import { ReasonSelect } from '@/domains/pdo/shared/reason-select'
import {
  SupplyCompletedText,
  WriteoffCompletedText,
} from '@/domains/pdo/warehouse/card'
import {
  OperationModal,
  OperationsListModal,
} from '@/domains/pdo/warehouse/modals'
import { inventory_log_modal } from '@/domains/pdo/warehouse/modals_vm'
import { ActionButton, Box, Btn, Label, observer, P, Row } from '@/lib/index'
import { notifier } from '@/lib/store/notifier.store'
import { rpc } from '@/lib/rpc/rpc.client'
import { matrixDecoder } from '@/lib/rpc/matrix_decoder'
import type { InventoryLogRecord } from '@/domains/pdo/warehouse/inventory_log'
import type { DetailSt, DetailStProp } from '../detail.state'

const formatter = new AdaptiveNumberFormatter(0)

const CreateWarehouseDetailOperation = observer(
  (props: {
    detail: DetailSt
    reasonComponent: React.ReactNode
    submitDisabled: boolean
    onSubmit: () => Promise<unknown>
  }) => {
    const { detail } = props
    return (
      <>
        <Row>
          <P>{detail.name}</P>
          <Label>Остаток</Label>{' '}
          {value_with_unit(
            formatter.format(detail.warehouse.stock),
            Unit.Countable,
          )}
        </Row>
        <NumberInput
          label="Кол-во"
          autoFocus
          type="number"
          sx={{ width: '100px' }}
          value={detail.warehouse.qty}
          onChange={val => detail.warehouse.setQty(val)}
        />
        {props.reasonComponent}
        <Box pt={2}>
          <ActionButton
            onClick={() => props.onSubmit()}
            disabled={!detail.warehouse.qty || props.submitDisabled}
          />
        </Box>
      </>
    )
  },
)

const supply_text = 'Поставка'
const writeoff_text = 'Списание'

const SupplyContent = observer(
  ({ detail, onChange }: DetailStProp & { onChange: () => void }) => (
    <CreateWarehouseDetailOperation
      detail={detail}
      reasonComponent={
        <ReasonSelect
          reasons={[
            SupplyReason.ProductionOutput,
            SupplyReason.Purchase,
            SupplyReason.StockCorrection,
          ]}
          reason={detail.warehouse.supply.reason}
          setReason={reason => detail.warehouse.supply.setReason(reason)}
          getReasonLabel={uiSupplyReason}
        />
      }
      submitDisabled={detail.warehouse.supply.reason == null}
      onSubmit={() =>
        detail.warehouse
          .insertSupply(detail.id)
          .then(() => {
            notifier.ok(SupplyCompletedText)
            onChange()
          })
          .catch(e => {
            notifier.err(e)
          })
          .finally(() => {
            inventory_log_modal.setSupply(false)
          })
      }
    />
  ),
)

const WriteoffContent = observer(
  ({ detail, onChange }: DetailStProp & { onChange: () => void }) => (
    <CreateWarehouseDetailOperation
      detail={detail}
      reasonComponent={
        <ReasonSelect
          reasons={[
            WriteoffReason.ProductionUse,
            WriteoffReason.StockCorrection,
            WriteoffReason.DefectLoss,
            WriteoffReason.Sale,
          ]}
          reason={detail.warehouse.writeoff.reason}
          setReason={reason => detail.warehouse.writeoff.setReason(reason)}
          getReasonLabel={uiWriteoffReason}
        />
      }
      submitDisabled={detail.warehouse.writeoff.reason == null}
      onSubmit={() =>
        detail.warehouse
          .insertWriteoff(detail.id)
          .then(() => {
            notifier.ok(WriteoffCompletedText)
            onChange()
          })
          .catch(e => {
            notifier.err(e)
          })
          .finally(() => {
            inventory_log_modal.setWriteoff(false)
          })
      }
    />
  ),
)

export const DetailWarehouseButtons = observer(({ detail }: DetailStProp) => {
  const [operations, setOperations] = useState<InventoryLogRecord[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const result = await rpc.pdo.operations.list.query({
        detailId: detail.id,
        subject: OperationSubject.Detail,
      })
      setOperations(matrixDecoder<InventoryLogRecord>(result).slice(0, 3))
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [detail.id])
  useEffect(() => {
    void load()
  }, [load])
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} gap={2}>
      <Stack gap={1} sx={{ minWidth: { sm: 220 } }}>
        <Label>Остаток</Label>
        <Row gap={1}>
          <img
            src="/icons/warehouse.svg"
            width={15}
            height={15}
            style={{ opacity: 0.5 }}
          />
          {value_with_unit(
            formatter.format(detail.warehouse.stock),
            Unit.Countable,
          )}
        </Row>
        <Row gap={1} flexWrap="wrap">
          <OperationModal
            openButton={
              <Btn variant="soft" color="success" fullWidth size="sm">
                {supply_text}
              </Btn>
            }
            open={inventory_log_modal.supply}
            setOpen={o => {
              inventory_log_modal.setSupply(o)
              if (!o) void load()
            }}
          >
            <P color="success" fontWeight={600}>
              {supply_text}
            </P>
            <Stack gap={1} my={1}>
              <SupplyContent detail={detail} onChange={load} />
            </Stack>
          </OperationModal>

          <OperationModal
            openButton={
              <Btn variant="soft" color="warning" size="sm">
                {writeoff_text}
              </Btn>
            }
            open={inventory_log_modal.writeoff}
            setOpen={o => {
              inventory_log_modal.setWriteoff(o)
              if (!o) void load()
            }}
          >
            <P color="warning" fontWeight={600}>
              {writeoff_text}
            </P>
            <Stack gap={1} my={1}>
              <WriteoffContent detail={detail} onChange={load} />
            </Stack>
          </OperationModal>
        </Row>
      </Stack>
      <Stack
        gap={0.5}
        sx={{
          flex: 1,
          borderLeft: { sm: '1px solid' },
          borderColor: 'divider',
          pl: { sm: 2 },
        }}
      >
        <Row gap={1} justifyContent="space-between">
          <Label>Последние движения</Label>
          <OperationsListModal detailId={detail.id} onClose={load} />
        </Row>
        {status === 'loading' && <P level="body-sm">Загрузка…</P>}
        {status === 'error' && (
          <P level="body-sm" color="danger">
            Не удалось загрузить движения
          </P>
        )}
        {status === 'ready' && operations.length === 0 && (
          <P level="body-sm">Движений пока нет</P>
        )}
        {status === 'ready' &&
          operations.map(operation => {
            const supply =
              Number(operation.operation_type) === OperationType.Supply
            const reason = supply
              ? uiSupplyReason(operation.reason as SupplyReason)
              : uiWriteoffReason(operation.reason as WriteoffReason)
            return (
              <Row
                key={operation.id}
                gap={1}
                flexWrap="wrap"
                sx={{ lineHeight: 1 }}
              >
                <P
                  level="body-sm"
                  color={supply ? 'success' : 'warning'}
                  fontWeight={600}
                  lineHeight={1}
                >
                  {supply ? '+' : '−'}
                  {formatter.format(operation.qty)} шт
                </P>
                <P level="body-sm" lineHeight={1}>
                  {reason || (supply ? supply_text : writeoff_text)}
                </P>
                <P level="body-xs" lineHeight={1}>
                  {time.fmt_relative_or_calendar_date(operation.timestamp)}
                </P>
              </Row>
            )
          })}
      </Stack>
    </Stack>
  )
})
