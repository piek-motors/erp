export const DETAIL_PHOTO_NAME = 'photo'

export function findDetailPhoto<T extends { id: number; name: string }>(
  files: T[],
): T | undefined {
  return files
    .filter(file => file.name === DETAIL_PHOTO_NAME)
    .reduce<T | undefined>(
      (latest, file) => (!latest || file.id > latest.id ? file : latest),
      undefined,
    )
}
