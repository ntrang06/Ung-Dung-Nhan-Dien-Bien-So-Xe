import type { RecognitionRecord, RecognitionSource } from '../types/recognition'

const recent: [string, RecognitionSource, number, string][] = [
  ['30K82651', 'camera', 0.992, '14:32:08'],
  ['51K39276', 'image', 0.987, '14:28:41'],
  ['43A68925', 'video', 0.974, '14:22:16'],
  ['29H51708', 'camera', 0.981, '14:19:53'],
  ['60K20439', 'image', 0.968, '14:15:07'],
  ['29A51708', 'video', 0.976, '14:08:32'],
  ['30H44216', 'camera', 0.990, '13:59:44'],
]

const sources: RecognitionSource[] = ['image', 'video', 'camera']
const series = ['30A', '51F', '29B', '43C', '60A', '15K', '36H', '92A']

// Older samples are five hours apart, starting the evening before the first page.
const previousEvening = Date.parse('2026-05-17T20:15:30+07:00')
const interval = 5 * 60 * 60 * 1000
export const sampleHistory: RecognitionRecord[] = Array.from({ length: 87 }, (_, i) => {
  const [plate, source, confidence, time] = recent[i] ?? [
    series[i % series.length] + (10000 + (i * 7919) % 90000),
    sources[i % 3],
    (950 + (i * 11) % 50) / 1000,
    null,
  ]
  return {
    id: 1248 - i,
    plate_number: plate,
    source,
    confidence,
    recognized_at: time
      ? `2026-05-18T${time}+07:00`
      : new Date(previousEvening - (i - recent.length) * interval).toISOString(),
    image_path: (source === 'camera' && i !== 0) || i === 5
      ? '/demo/entrance.jpg' : '/demo/parking.jpg',
  }
})
