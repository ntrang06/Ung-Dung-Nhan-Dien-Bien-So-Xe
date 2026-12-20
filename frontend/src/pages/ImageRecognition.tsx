import { useState, useRef, type ChangeEvent, type DragEvent } from 'react'
import {
  CheckCircle2,
  Clock,
  Eye,
  FileImage,
  RefreshCw,
  Save,
  ScanSearch,
  Upload,
} from 'lucide-react'

interface PlateResult {
  stt: string
  plate: string
  detectionConfidence: number
  ocrConfidence: number
  processingTime: number
  box: { x: number; y: number; w: number; h: number }
}

interface RecognitionOutput {
  imageName: string
  imageUrl: string
  totalTime: number
  plates: PlateResult[]
}

const SAMPLE_OUTPUT: RecognitionOutput = {
  imageName: 'bai_xe_ha_noi.jpg',
  imageUrl:
    'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80',
  totalTime: 0.42,
  plates: [
    {
      stt: '01',
      plate: '30K-826.51',
      detectionConfidence: 99.2,
      ocrConfidence: 98.7,
      processingTime: 0.19,
      box: { x: 18, y: 54, w: 22, h: 9 },
    },
    {
      stt: '02',
      plate: '29A-517.08',
      detectionConfidence: 98.4,
      ocrConfidence: 97.9,
      processingTime: 0.23,
      box: { x: 64, y: 55, w: 20, h: 9 },
    },
  ],
}

export default function ImageRecognition() {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [result, setResult] = useState<RecognitionOutput | null>(SAMPLE_OUTPUT)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [showBoxes, setShowBoxes] = useState(true)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)

 const MAX_FILE_SIZE = 20 * 1024 * 1024 // 20 MB
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/bmp']

  const handleFileChange = (file: File | undefined) => {
    if (!file) return

    const isValidType =
      ALLOWED_TYPES.includes(file.type) ||
      /\.(jpe?g|png|bmp)$/i.test(file.name)

    if (!isValidType) {
      setFileError('Định dạng không hợp lệ. Chỉ hỗ trợ JPG, PNG hoặc BMP.')
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1).replace('.', ',')
      setFileError(`Ảnh nặng ${sizeMb} MB, vượt quá giới hạn tối đa 20 MB.`)
      return
    }

    setFileError(null)
    setStatusMessage(null)
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }

    const url = URL.createObjectURL(file)
    setSelectedFile(file)
    setPreviewUrl(url)
    setResult(null)
  }

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFileChange(e.target.files?.[0])
  }
const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (!isDragging) setIsDragging(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragging(false)
    }
  }
  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    handleFileChange(e.dataTransfer.files?.[0])
  }
  const handleRecognize = () => {
    if (!currentSourceUrl) {
      setFileError('Vui lòng chọn hoặc kéo thả một ảnh trước khi nhận diện.')
      return
    }

    setFileError(null)
    setIsProcessing(true)
    setStatusMessage(null)

    setTimeout(() => {
      setResult({
        imageName: currentFileName ?? SAMPLE_OUTPUT.imageName,
        imageUrl: currentSourceUrl,
        totalTime: 0.42,
        plates: SAMPLE_OUTPUT.plates,
      })
      setIsProcessing(false)
    }, 350)
  }

  const handleReset = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    setResult(null)
    setStatusMessage(null)
    setFileError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSave = () => {
    if (!result) return
    setStatusMessage(`Đã lưu kết quả của "${result.imageName}" (${result.plates.length} biển số).`)
  }

  const currentSourceUrl = previewUrl ?? result?.imageUrl ?? null
  const currentFileName = selectedFile?.name ?? result?.imageName ?? null

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Nhận diện biển số từ hình ảnh
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Tải ảnh lên để phát hiện và đọc biển số xe.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={15} />
            Làm mới
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={!result}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={15} />
            Lưu kết quả
          </button>

          <button
            type="button"
            onClick={handleRecognize}
            disabled={isProcessing}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <ScanSearch size={15} />
            {isProcessing ? 'Đang nhận diện...' : 'Nhận diện'}
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm text-blue-800">
          {statusMessage}
        </div>
      )}

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Upload & Original Image */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Tải hình ảnh</h2>
            <p className="text-xs text-slate-500">Thêm một ảnh để bắt đầu nhận diện.</p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.bmp"
            onChange={onInputChange}
            className="hidden"
          />

         <div
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={onDrop}
            className={`flex flex-col items-center justify-center rounded-xl px-4 py-6 text-center transition-all ${
              isDragging
                ? 'border-2 border-solid border-blue-600 bg-blue-100/70 ring-4 ring-blue-500/20'
                : 'border border-dashed border-blue-200 bg-blue-50/40'
            }`}
          >
            <Upload
              size={20}
              className={`mb-2 transition-colors ${
                isDragging ? 'text-blue-600' : 'text-slate-400'
              }`}
            />
            <p className="text-sm font-medium text-slate-700">
              {isDragging
                ? 'Thả ảnh vào đây để tải lên'
                : 'Kéo và thả hình ảnh vào đây'}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              JPG, PNG hoặc BMP • Tối đa 20 MB
            </p>
        <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 rounded-lg border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50"
            >
              Chọn hình ảnh →
            </button>
          </div>

          {fileError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {fileError}
            </p>
          )}

          {/* Original image preview */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800">Ảnh gốc</span>
              <span className="text-slate-400">
                {currentSourceUrl ? '1 ảnh đã tải' : 'Chưa có ảnh'}
              </span>
            </div>

            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              {currentSourceUrl ? (
                <img
                  src={currentSourceUrl}
                  alt={currentFileName ?? 'Ảnh gốc'}
                  className="h-48 w-full object-cover"
                />
              ) : (
                <div className="flex h-48 items-center justify-center text-xs text-slate-400">
                  Chưa chọn ảnh gốc
                </div>
              )}
            </div>

            {currentFileName && (
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <FileImage size={13} className="text-slate-400" />
                <span className="truncate">{currentFileName}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Processed Image */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Ảnh đã xử lý</h2>
                <p className="text-xs text-slate-500">
                  Khung xanh đánh dấu vị trí biển số được phát hiện.
                </p>
              </div>

              {result && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Phát hiện {result.plates.length} biển số
                </span>
              )}
            </div>

            <div className="relative mt-4 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              {result ? (
                <div className="relative">
                  <img
                    src={result.imageUrl}
                    alt="Ảnh đã xử lý"
                    className="h-72 w-full object-cover"
                  />

                  {showBoxes &&
                    result.plates.map((item) => (
                      <div
                        key={item.stt}
                        style={{
                          left: `${item.box.x}%`,
                          top: `${item.box.y}%`,
                          width: `${item.box.w}%`,
                          height: `${item.box.h}%`,
                        }}
                        className="pointer-events-none absolute border-2 border-emerald-400"
                      >
                        <span className="absolute -top-5 left-0 whitespace-nowrap rounded-sm bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          {item.stt} · {item.plate}
                        </span>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="flex h-72 items-center justify-center text-xs text-slate-400">
                  {currentSourceUrl
                    ? 'Bấm “Nhận diện” để xem ảnh đã xử lý'
                    : 'Chọn ảnh và bấm “Nhận diện” để xem kết quả'}
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setShowBoxes((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              <Eye size={14} className="text-emerald-600" />
              {showBoxes ? 'Ẩn vùng phát hiện biển số' : 'Vùng phát hiện biển số'}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom: Recognition Results */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Kết quả nhận diện</h2>
            <p className="text-xs text-slate-500">
              Đối chiếu vùng ảnh đã cắt với kết quả đọc ký tự.
            </p>
          </div>

          {result && (
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Clock size={13} />
              <span>Tổng thời gian xử lý:</span>
              <strong className="font-semibold text-slate-800">
                {result.totalTime.toFixed(2).replace('.', ',')} giây
              </strong>
            </div>
          )}
        </div>

        {result && result.plates.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Cropped plates */}
            <div className="lg:col-span-5">
              <p className="mb-3 text-xs font-semibold text-slate-800">Biển số đã cắt</p>
              <div className="grid grid-cols-2 gap-3">
                {result.plates.map((item) => (
                  <div key={item.stt} className="space-y-1.5">
                    <div className="flex h-16 items-center justify-center rounded-lg border-2 border-slate-800 bg-white px-3 shadow-xs">
                      <span className="font-mono text-lg font-extrabold tracking-wider text-slate-900">
                        {item.plate}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-blue-600">{item.stt}</span>{' '}
                      {item.plate}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Table */}
            <div className="lg:col-span-7">
              <p className="mb-3 text-xs font-semibold text-slate-800">Danh sách biển số</p>
              <div className="overflow-x-auto rounded-lg border border-slate-100">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-100 bg-slate-50/70 text-slate-400">
                    <tr>
                      <th className="px-3 py-2.5 font-medium">STT</th>
                      <th className="px-3 py-2.5 font-medium">Biển số nhận diện</th>
                      <th className="px-3 py-2.5 font-medium">Độ tin cậy phát hiện</th>
                      <th className="px-3 py-2.5 font-medium">Độ tin cậy OCR</th>
                      <th className="px-3 py-2.5 font-medium">Thời gian xử lý</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {result.plates.map((item) => (
                      <tr key={item.stt} className="hover:bg-slate-50/60">
                        <td className="px-3 py-3 font-medium text-slate-500">{item.stt}</td>
                        <td className="px-3 py-3 font-bold text-slate-900">{item.plate}</td>
                        <td className="px-3 py-3 font-semibold text-emerald-600">
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 size={13} />
                            {item.detectionConfidence.toFixed(1).replace('.', ',')}%
                          </span>
                        </td>
                        <td className="px-3 py-3 font-semibold text-emerald-600">
                          {item.ocrConfidence.toFixed(1).replace('.', ',')}%
                        </td>
                        <td className="px-3 py-3 text-slate-600">
                          {item.processingTime.toFixed(2).replace('.', ',')} giây
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 py-8 text-center text-xs text-slate-400">
            Chưa có kết quả nhận diện.
          </div>
        )}
      </div>
    </div>
  )
}