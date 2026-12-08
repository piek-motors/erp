import { AttachmentList } from '@/components/attachments/attachment-list'
import { AddAPhotoRounded } from '@mui/icons-material'
import { Box, IconButton, Stack } from '@mui/joy'
import type { Attachment } from '@/components/attachments/store'
import { observer } from '@/lib'
import { notifier } from '@/lib/store/notifier.store'
import type { DetailSt } from '../detail.state'

interface Props {
  detail: DetailSt
  onDelete?: (attachment: Attachment) => void
}

export const DetailPhotoPreview = observer(
  ({ detail }: { detail: DetailSt }) => {
    const photo = detail.attachments.files
      .filter(file => /\.(jpe?g|png|webp|gif|avif|tiff?)$/i.test(file.name))
      .reduce<Attachment | undefined>(
        (latest, file) => (!latest || file.id > latest.id ? file : latest),
        undefined,
      )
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
                width: 120,
                height: 120,
                objectFit: 'contain',
                borderRadius: 'sm',
              }}
            />
          </Box>
        )}
        <IconButton
          component="label"
          variant="soft"
          color="primary"
          title="Добавить фото"
          aria-label="Добавить фото"
          disabled={detail.attachments.uploadingFiles.length > 0}
        >
          <AddAPhotoRounded />
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/tiff"
            aria-label="Выбрать фото"
            style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}
            onChange={event => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file)
                void detail.attachments
                  .onDrop([file], detail.id, 'detail')
                  .catch(error => {
                    detail.attachments.setUploadingFiles([])
                    notifier.err(error instanceof Error ? error : String(error))
                  })
            }}
          />
        </IconButton>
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
      detail.attachments.rename(attachment, name)
    }}
    onUpload={(files: FileList) => {
      detail.attachments.onDrop(Array.from(files), detail.id, 'detail')
    }}
    title=""
  />
))
