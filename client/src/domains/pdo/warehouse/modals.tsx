import { Button } from '@mui/joy'
import { observer } from 'mobx-react-lite'
import { type ReactNode, useCallback, useState } from 'react'
import { InModal } from '@/components/modal'
import { useEscapeClose } from '../../../hooks/use-escape-close'
import { InventoryLog, InventoryLogTitle } from './inventory_log'

type OperationModalProps = {
  children: React.ReactNode
  open: boolean
  setOpen: (open: boolean) => void
  openButton: ReactNode
}

export const OperationModal = observer(
  ({ children, open, setOpen, openButton }: OperationModalProps) => {
    const handleClose = useCallback(() => {
      setOpen(false)
    }, [])
    useEscapeClose(open, handleClose)
    return (
      <InModal
        size="sm"
        openButton={openButton}
        open={open}
        setOpen={o => setOpen(o)}
      >
        {children}
      </InModal>
    )
  },
)

export const OperationsListModal = observer(
  (props: { materialId?: number; detailId?: number; onClose?: () => void }) => {
    const [open, setOpen] = useState(false)
    const handleClose = useCallback(() => {
      setOpen(false)
      props.onClose?.()
    }, [props.onClose])
    useEscapeClose(open, handleClose)
    return (
      <InModal
        open={open}
        layout="fullscreen"
        setOpen={open => {
          setOpen(open)
          if (!open) props.onClose?.()
        }}
        openButton={
          <Button variant="soft" color="neutral" size="sm">
            Журнал
          </Button>
        }
      >
        <InventoryLogTitle />
        <InventoryLog materialId={props.materialId} detailId={props.detailId} />
      </InModal>
    )
  },
)
