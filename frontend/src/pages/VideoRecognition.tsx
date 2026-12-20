import { useEffect, useRef, useState } from 'react'
import { Check, Clock3, FileVideo2, Play, RotateCcw, Upload, Video } from 'lucide-react'
import Header from '../components/Header'
import api from '../services/api'

interface PlateResult {
  plate_number: string
  ocr_confidence?: number
  confidence?: number
  detection_confidence?: number
  timestamp?: number
  bounding_box?: number[]
  plate_image?: string
  is_complete?: boolean
}
interface VideoResponse { job_id?: string; status?: string; progress?: number; results?: PlateResult[]; error?: string }
const MAX_VIDEO_BYTES = 100 * 1024 * 1024
const formatSize = (n: number) => n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`
const formatTime = (n?: number) => n == null || !Number.isFinite(n) ? '—' : `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(Math.floor(n % 60)).padStart(2, '0')}`

export default function VideoRecognition() {
  const inputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [duration, setDuration] = useState(0)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
  const [previewSize, setPreviewSize] = useState({ width: 0, height: 0 })
  const [currentTime, setCurrentTime] = useState(0)
  const [progress, setProgress] = useState(0)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('Chưa xử lý')
  const [results, setResults] = useState<PlateResult[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [processingSeconds, setProcessingSeconds] = useState(0)
  const [error, setError] = useState('')
  const [enlargedImage, setEnlargedImage] = useState('')

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }, [previewUrl])
  useEffect(() => {
    const element = previewRef.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setPreviewSize({ width: entry.contentRect.width, height: entry.contentRect.height }))
    observer.observe(element)
    return () => observer.disconnect()
  }, [previewUrl])

  function chooseFile(candidate?: File) {
    if (!candidate) return
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setFile(null); setPreviewUrl(''); setResults([]); setSelectedIndex(0); setProgress(0); setDuration(0); setDimensions({ width: 0, height: 0 }); setProcessingSeconds(0); setError('')
    const extension = candidate.name.split('.').pop()?.toLowerCase()
    if (!candidate.type.startsWith('video/') && !['mp4', 'avi', 'mov', 'mkv', 'webm'].includes(extension ?? '')) { setError('Vui lòng chọn video MP4, AVI, MOV hoặc MKV.'); return }
    if (candidate.size > MAX_VIDEO_BYTES) { setError('Video vượt quá giới hạn 100 MB.'); return }
    setFile(candidate); setPreviewUrl(URL.createObjectURL(candidate)); setStatus('Sẵn sàng')
  }

  async function processVideo() {
    if (!file || busy) return
    const started = Date.now()
    const body = new FormData(); body.append('file', file)
    setBusy(true); setProgress(0); setError(''); setResults([]); setStatus('Đang tải video lên')
    try {
      const response = await api.post<VideoResponse>('/api/recognition/video', body, {
        timeout: 0,
        onUploadProgress: (event) => { if (event.total) setProgress(Math.round(event.loaded / event.total * 25)) },
      })
      if (!response.data.job_id) throw new Error('Backend did not return a video job id.')
      let job = response.data
      while (job.status === 'pending' || job.status === 'processing') {
        await new Promise((resolve) => window.setTimeout(resolve, 900))
        const current = await api.get<VideoResponse>(`/api/recognition/jobs/${response.data.job_id}`)
        job = current.data; setProgress(25 + Math.round((job.progress ?? 0) * 0.75))
        setStatus(job.status === 'pending' ? 'Đang chờ xử lý' : 'Đang nhận diện biển số')
      }
      const found = job.results ?? []
      setResults(found); setSelectedIndex(0)
      if (job.status === 'failed') throw new Error(job.error || 'Video processing failed.')
      setStatus('Hoàn tất'); setProgress(100); setProcessingSeconds((Date.now() - started) / 1000)
      if (found[0]?.timestamp != null && videoRef.current) videoRef.current.currentTime = found[0].timestamp
    } catch (reason) {
      setStatus('Không thể xử lý'); setError(reason instanceof Error ? reason.message : 'Không xử lý được video.')
    } finally { setBusy(false) }
  }

  function reset() {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setFile(null); setPreviewUrl(''); setResults([]); setSelectedIndex(0); setDuration(0); setDimensions({ width: 0, height: 0 }); setProgress(0); setProcessingSeconds(0); setStatus('Chưa xử lý'); setError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  function selectResult(item: PlateResult, index: number) {
    setSelectedIndex(index)
    if (item.timestamp != null && videoRef.current) { videoRef.current.currentTime = item.timestamp; void videoRef.current.play().catch(() => undefined) }
  }

  const selected = results[selectedIndex]
  const box = selected?.bounding_box
  const fitScale = dimensions.width && dimensions.height && previewSize.width && previewSize.height
    ? Math.min(previewSize.width / dimensions.width, previewSize.height / dimensions.height) : 0
  const imageWidth = dimensions.width * fitScale
  const imageHeight = dimensions.height * fitScale
  const offsetX = (previewSize.width - imageWidth) / 2
  const offsetY = (previewSize.height - imageHeight) / 2
  const showBox = box?.length === 4 && selected?.timestamp != null && Math.abs(currentTime - selected.timestamp) < 1.1 && fitScale > 0

  return <>
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <Header title="Nhận diện biển số từ video" description="Phát video và theo dõi biển số phát hiện theo từng khung hình." />
      <div className="flex gap-2"><button className="secondary" type="button" onClick={reset} disabled={busy}><RotateCcw size={15} className="mr-2" />Làm mới</button><button className="primary" type="button" onClick={() => inputRef.current?.click()}><Upload size={15} className="mr-2" />Chọn video</button></div>
    </div>
    <input ref={inputRef} className="hidden" type="file" accept="video/*,.mp4,.avi,.mov,.mkv" onChange={(event) => chooseFile(event.target.files?.[0])} />

    <section className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,0.9fr)]">
      <div className="rounded-xl border border-[var(--line)] bg-white p-4 shadow-sm md:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-semibold">Xem trước video</h2><p className="mt-1 text-xs text-slate-500">Khung xanh đánh dấu biển số tại thời điểm đang chọn.</p></div><span className="rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600">{busy ? 'Đang nhận diện' : status}</span></div>
        <div ref={previewRef} className="relative aspect-video w-full overflow-hidden rounded-lg bg-slate-950">
          {previewUrl ? <video ref={videoRef} className="absolute inset-0 h-full w-full object-contain" controls src={previewUrl}
            onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
            onLoadedMetadata={(event) => { setDuration(event.currentTarget.duration); setDimensions({ width: event.currentTarget.videoWidth, height: event.currentTarget.videoHeight }) }} /> :
            <button className="absolute inset-0 flex flex-col items-center justify-center border-2 border-dashed border-blue-200 bg-blue-50/50 text-center text-slate-800 hover:bg-blue-50" onClick={() => inputRef.current?.click()} type="button"><span className="mb-3 grid size-12 place-items-center rounded-full bg-white text-blue-600 shadow-sm"><Upload /></span><strong>Chọn video từ thiết bị</strong><span className="mt-1 text-xs text-slate-500">MP4, AVI, MOV hoặc MKV · tối đa 100 MB</span></button>}
          {showBox && <div className="pointer-events-none absolute border-2 border-emerald-400 shadow-[0_0_0_9999px_rgb(4_16_35/12%)]" style={{ left: offsetX + box[0] * fitScale, top: offsetY + box[1] * fitScale, width: (box[2] - box[0]) * fitScale, height: (box[3] - box[1]) * fitScale }}><span className="absolute -top-6 left-0 whitespace-nowrap rounded bg-emerald-600 px-2 py-1 text-[10px] font-semibold text-white">{selected?.plate_number}</span></div>}
        </div>
        {file && <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-3 text-xs"><span className="flex min-w-0 items-center gap-2 truncate font-medium"><FileVideo2 size={16} className="shrink-0 text-blue-600" />{file.name}</span><span className="text-slate-500">{dimensions.width} × {dimensions.height} · {formatSize(file.size)}</span></div>}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><div className="flex gap-2"><button className="primary" type="button" onClick={processVideo} disabled={!file || busy}><Play size={15} className="mr-2" />Bắt đầu nhận diện</button><button className="secondary" type="button" onClick={() => inputRef.current?.click()} disabled={busy}>Chọn video khác</button></div><span className="text-xs text-slate-500">{formatTime(currentTime)} / {formatTime(duration)} · {progress}%</span></div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${progress}%` }} /></div>
        {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-[var(--line)] bg-white p-4 shadow-sm md:p-5"><h2 className="font-semibold">Danh sách biển số phát hiện</h2><p className="mt-1 text-xs text-slate-500">Ghi lần xuất hiện đầu tiên của từng biển số.</p>
          <div className="mt-3 grid grid-cols-[1fr_64px_62px] rounded-t-lg bg-slate-50 px-3 py-2 text-[10px] font-medium text-slate-500"><span>Biển số</span><span>Mốc</span><span className="text-right">Tin cậy</span></div>
          <div className="max-h-64 overflow-auto">{results.length ? results.map((item, index) => <button key={`${item.plate_number}-${index}`} type="button" onClick={() => selectResult(item, index)} className={`grid w-full grid-cols-[1fr_64px_62px] items-center border-b border-slate-100 px-3 py-2.5 text-left text-xs hover:bg-blue-50 ${index === selectedIndex ? 'bg-blue-50' : 'bg-white'}`}><span className="min-w-0"><strong className="block truncate">{item.plate_number}</strong>{item.is_complete === false && <small className="text-amber-700">Chưa đủ ký tự</small>}</span><span className="text-slate-500">{formatTime(item.timestamp ?? 0)}</span><span className="text-right font-semibold text-emerald-700">{((item.ocr_confidence ?? item.confidence ?? 0) * 100).toFixed(1)}%</span></button>) : <p className="py-8 text-center text-sm text-slate-500">{busy ? 'Đang tìm biển số…' : 'Kết quả sẽ hiển thị sau khi xử lý video.'}</p>}</div>
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-white p-4 shadow-sm md:p-5"><div className="mb-3 flex items-center justify-between"><div><h2 className="font-semibold">Khung hình tốt nhất</h2><p className="mt-1 text-xs text-slate-500">Ảnh crop của kết quả đang chọn.</p></div>{selected && <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">{((selected.ocr_confidence ?? selected.confidence ?? 0) * 100).toFixed(1)}%</span>}</div>
          {selected?.plate_image ? <button type="button" className="block w-full overflow-hidden rounded-lg bg-slate-100" onClick={() => setEnlargedImage(selected.plate_image!)}><img src={selected.plate_image} alt={`Ảnh biển số ${selected.plate_number}`} className="max-h-44 w-full object-contain" /></button> : <div className="grid h-36 place-items-center rounded-lg bg-slate-50 text-sm text-slate-400">Chọn video để bắt đầu</div>}
          {selected && <div className="mt-3 flex justify-between text-xs"><strong>{selected.plate_number}</strong><span className="text-slate-500">Tại {formatTime(selected.timestamp ?? 0)}</span></div>}
        </div>
      </div>
    </section>

    <section className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-xl border border-[var(--line)] bg-white p-4"><span className="text-xs text-slate-500">Tổng số biển số phát hiện</span><div className="mt-1 text-2xl font-bold">{String(results.length).padStart(2, '0')}</div><span className="text-xs text-slate-500">Kết quả đã đọc được</span></div>
      <div className="rounded-xl border border-[var(--line)] bg-white p-4"><span className="flex items-center gap-2 text-xs text-slate-500"><Clock3 size={14} />Thời gian xử lý</span><div className="mt-1 text-2xl font-bold">{processingSeconds ? `${processingSeconds.toFixed(1).replace('.', ',')} giây` : '—'}</div><span className="text-xs text-slate-500">Video hiện tại</span></div>
      <div className="rounded-xl border border-[var(--line)] bg-white p-4"><span className="flex items-center gap-2 text-xs text-slate-500"><Video size={14} />Nguồn video</span><div className="mt-2 truncate text-sm font-semibold">{file?.name ?? 'Chưa chọn video'}</div><span className="text-xs text-slate-500">{file ? `${formatSize(file.size)} · ${dimensions.width} × ${dimensions.height}` : 'Tệp cục bộ'}</span></div>
      <div className="rounded-xl border border-[var(--line)] bg-white p-4"><span className="flex items-center gap-2 text-xs text-slate-500"><Check size={14} />Chống trùng lặp</span><div className="mt-2 text-sm font-semibold">{results.length ? 'Đang hoạt động' : 'Chờ xử lý'}</div><span className="text-xs text-slate-500">Gộp kết quả lặp trong video</span></div>
    </section>
    {enlargedImage && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-6" onClick={() => setEnlargedImage('')} role="presentation"><button type="button" className="absolute right-5 top-5 rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-800" onClick={() => setEnlargedImage('')}>Đóng</button><img src={enlargedImage} alt="Ảnh cận biển số" className="max-h-[88vh] max-w-[92vw] rounded-lg bg-white object-contain p-2" onClick={(event) => event.stopPropagation()} /></div>}
  </>
}
