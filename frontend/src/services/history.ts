import type { RecognitionRecord, RecognitionSource } from '../types/recognition'

export const sourceLabels = {
  image: 'Hình ảnh',
  video: 'Video',
  camera: 'Camera',
} satisfies Record<RecognitionSource, string>

export interface HistoryFilters {
  plate: string
  start: string
  end: string
  source: RecognitionSource | null
}

export const formatPlate = (plate: string) =>
  plate.replace(/^([0-9]{2}[A-Z][0-9]?)([0-9]{3})([0-9]{2})$/, '$1-$2.$3')

export const formatDate = (date: string) => date.split('-').reverse().join('/')

export const formatConfidence = (confidence: number) =>
  (confidence * 100).toFixed(1).replace('.', ',') + '%'

const timeZone = 'Asia/Ho_Chi_Minh'
const localDate = new Intl.DateTimeFormat('vi-VN', {
  timeZone, day: '2-digit', month: '2-digit', year: 'numeric',
})
const localTime = new Intl.DateTimeFormat('vi-VN', {
  timeZone, hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit',
})

export function formatTime(timestamp: string) {
  const instant = new Date(timestamp)
  return `${localDate.format(instant)} · ${localTime.format(instant)}`
}

export function filterHistory(records: RecognitionRecord[], filters: HistoryFilters) {
  const query = filters.plate.toUpperCase().replace(/[.\s-]/g, '')
  const start = Date.parse(`${filters.start}T00:00:00+07:00`)
  const end = Date.parse(`${filters.end}T23:59:59.999+07:00`)
  return records.filter(record => {
    const instant = Date.parse(record.recognized_at)
    return record.plate_number.includes(query)
      && (!filters.source || record.source === filters.source)
      && instant >= start && instant <= end
  })
}

export function exportHistory(records: RecognitionRecord[]) {
  const rows = [
    ['ID', 'Biển số', 'Nguồn', 'Độ tin cậy', 'Thời gian (GMT+7)', 'Đường dẫn ảnh'],
    ...records.map(record => [
      `ND-${record.id}`, formatPlate(record.plate_number), sourceLabels[record.source],
      formatConfidence(record.confidence), formatTime(record.recognized_at), record.image_path,
    ]),
  ]
  const csv = rows.map(row => row.map(value => {
    const cell = /^[=+@-]/.test(value) ? "'" + value : value
    return '"' + cell.replaceAll('"', '""') + '"'
  }).join(',')).join('\r\n')
  const file = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = 'lich-su-nhan-dien.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
