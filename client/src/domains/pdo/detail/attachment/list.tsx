import { AttachmentList } from '@/components/attachments/attachment-list'
import { Box, Stack } from '@mui/joy'
import type { Attachment } from '@/components/attachments/store'
import { observer } from '@/lib'
import type { DetailSt } from '../detail.state'

interface Props {
  detail: DetailSt
  onDelete?: (attachment: Attachment) => void
}

export const DetailAttachmentList = observer(({ detail, onDelete }: Props) => (
  <Stack gap={1}>
    <Stack direction="row" flexWrap="wrap" gap={1}>
      {detail.attachments.files
        .filter(file => /\.(jpe?g|png|webp|gif|avif|tiff?)$/i.test(file.name))
        .map(file => (
          <Box
            key={file.key}
            component="a"
            href={`${import.meta.env.VITE_API_URL}/s3/${encodeURIComponent(file.key)}`}
            target="_blank"
            rel="noreferrer"
            title={file.name}
          >
            <Box
              component="img"
              src={`${import.meta.env.VITE_API_URL}/s3/${encodeURIComponent(file.key)}/preview`}
              alt={file.name}
              loading="lazy"
              sx={{
                width: 120,
                height: 120,
                objectFit: 'contain',
                borderRadius: 'sm',
              }}
            />
          </Box>
        ))}
    </Stack>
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
  </Stack>
))
