import { AttachmentList } from '@/components/attachments/attachment-list'
import { MoreVertRounded } from '@mui/icons-material'
import { Box, Dropdown, Menu, MenuButton, MenuItem, Stack } from '@mui/joy'
import { useRef } from 'react'
import type { Attachment } from '@/components/attachments/store'
import { observer } from '@/lib'
import { notifier } from '@/lib/store/notifier.store'
import type { DetailSt } from '../detail.state'
import { DETAIL_PHOTO_NAME, findDetailPhoto } from './photo'

interface Props {
  detail: DetailSt
  onDelete?: (attachment: Attachment) => void
}

export const DetailPhotoPreview = observer(
  ({ detail }: { detail: DetailSt }) => {
    const photoInput = useRef<HTMLInputElement>(null)
    const photo = findDetailPhoto(detail.attachments.files)
    if (!detail.id) return null
    const url =
      photo &&
      `${import.meta.env.VITE_API_URL}/s3/${encodeURIComponent(photo.key)}`
    return (
      <Stack direction="row" alignItems="center" gap={0.5}>
        {photo && (
          <Box
            component="a"
            href={url}
            target="_blank"
            rel="noreferrer"
            title={photo.name}
          >
            <Box
              component="img"
              src={`${url}/preview`}
              alt={photo.name}
              sx={{
                width: { xs: 80, sm: 120 },
                height: { xs: 80, sm: 120 },
                objectFit: 'contain',
                borderRadius: 'sm',
              }}
            />
          </Box>
        )}
        <Dropdown>
          <MenuButton
            size="sm"
            variant="plain"
            sx={{ borderRadius: 'sm' }}
            aria-label="Действия с фото"
            disabled={detail.attachments.uploadingFiles.length > 0}
          >
            <MoreVertRounded />
          </MenuButton>
          <Menu size="sm">
            <MenuItem onClick={() => photoInput.current?.click()}>
              Уст. Фото
            </MenuItem>
          </Menu>
        </Dropdown>
        <input
          ref={photoInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/tiff"
          aria-label="Выбрать фото"
          style={{ display: 'none' }}
          onChange={event => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file) {
              const previous = detail.attachments.files.filter(
                attachment => attachment.name === DETAIL_PHOTO_NAME,
              )
              const renamed = new File([file], DETAIL_PHOTO_NAME, {
                type: file.type,
                lastModified: file.lastModified,
              })
              void detail.attachments
                .onDrop([renamed], detail.id, 'detail')
                .then(async () => {
                  for (const oldPhoto of previous) {
                    await detail.attachments.rename(
                      oldPhoto,
                      `photo-${oldPhoto.id}`,
                    )
                  }
                })
                .catch(error => {
                  detail.attachments.setUploadingFiles([])
                  notifier.err(error instanceof Error ? error : String(error))
                })
            }
          }}
        />
      </Stack>
    )
  },
)

export const DetailAttachmentList = observer(({ detail, onDelete }: Props) => (
  <AttachmentList
    attachments={detail.attachments.files}
    uploadingFiles={detail.attachments.uploadingFiles}
    onDelete={
      onDelete ||
      ((attachment: Attachment) => {
        detail.attachments.delete(attachment, 'detail')
      })
    }
    onRename={(attachment: Attachment, name: string) => {
      if (attachment.name === DETAIL_PHOTO_NAME || name === DETAIL_PHOTO_NAME) {
        notifier.err('Название photo зарезервировано для фотографии детали')
        return
      }
      detail.attachments.rename(attachment, name)
    }}
    onUpload={(files: FileList) => {
      const accepted = Array.from(files).filter(
        file => file.name !== DETAIL_PHOTO_NAME,
      )
      if (accepted.length !== files.length)
        notifier.err('Добавьте фотографию кнопкой вверху карточки')
      if (accepted.length)
        detail.attachments.onDrop(accepted, detail.id, 'detail')
    }}
    title=""
  />
))
