import { AttachmentList } from '@/components/attachments/attachment-list'
import { Box } from '@mui/joy'
import type { Attachment } from '@/components/attachments/store'
import { observer } from '@/lib'
import type { DetailSt } from '../detail.state'

interface Props {
  detail: DetailSt
  onDelete?: (attachment: Attachment) => void
}

export const DetailPhotoPreview = observer(
  ({ detail }: { detail: DetailSt }) => {
    const photo = detail.attachments.files.find(file =>
      /\.(jpe?g|png|webp|gif|avif|tiff?)$/i.test(file.name),
    )
    if (!photo) return null
    const url = `${import.meta.env.VITE_API_URL}/s3/${encodeURIComponent(photo.key)}`
    return (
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
