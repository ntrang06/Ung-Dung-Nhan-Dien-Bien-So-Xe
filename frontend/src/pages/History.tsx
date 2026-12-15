import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Dialog from '../components/Dialog'
import HistorySearch from '../components/HistorySearch'
import { sampleHistory } from '../data/history'
import {
  exportHistory, filterHistory, formatConfidence, formatPlate, formatTime, sourceLabels,
  type HistoryFilters,
} from '../services/history'
import type { RecognitionRecord } from '../types/recognition'
import './History.css'

const pageSize = 7
const initialFilters: HistoryFilters = {
  plate: '', start: '2026-05-01', end: '2026-05-18', source: null,
}

type Selection = { action: 'detail' | 'delete', record: RecognitionRecord }

interface PaginationProps {
  page: number
  total: number
  onChange: (page: number) => void
}

function Pagination({ page, total, onChange }: PaginationProps) {
  if (total <= 1) return null
  const middle = Math.min(Math.max(2, page), total - 1)
  const pages = Array.from({ length: total }, (_, index) => index + 1)
    .filter(n => n === 1 || n === total || Math.abs(n - middle) <= 1)

  return (
    <nav className="pagination" aria-label="Phân trang">
      <button aria-label="Trang trước" disabled={page === 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft size={14} />
      </button>
      {pages.map((n, index) => (
        <div className="flex gap-1.5" key={n}>
          {n - pages[index - 1] > 1 && <span>…</span>}
          <button aria-label={`Trang ${n}`} aria-current={page === n ? 'page' : undefined}
            onClick={() => onChange(n)}>{n}</button>
        </div>
      ))}
      <button aria-label="Trang sau" disabled={page === total} onClick={() => onChange(page + 1)}>
        <ChevronRight size={14} />
      </button>
    </nav>
  )
}

function RecordDetails({ record }: { record: RecognitionRecord }) {
  return (
    <>
      <img className="w-full rounded-lg" src={record.image_path} alt="Ảnh phương tiện minh họa" />
      <dl className="details">
        <dt>ID</dt><dd>ND-{record.id}</dd>
        <dt>Biển số</dt><dd>{formatPlate(record.plate_number)}</dd>
        <dt>Thời gian nhận diện</dt><dd>{formatTime(record.recognized_at)}</dd>
        <dt>Độ tin cậy</dt><dd className="confidence">{formatConfidence(record.confidence)}</dd>
        <dt>Nguồn nhận diện</dt><dd>{sourceLabels[record.source]}</dd>
        <dt>Đường dẫn ảnh</dt><dd>{record.image_path}</dd>
      </dl>
    </>
  )
}

export default function History() {
  const [records, setRecords] = useState(sampleHistory)
  const [filters, setFilters] = useState(initialFilters)
  const [page, setPage] = useState(1)
  const [selection, setSelection] = useState<Selection | null>(null)

  const results = filterHistory(records, filters)
  const offset = (page - 1) * pageSize
  const close = () => setSelection(null)

  function removeRecord(id: number) {
    setRecords(records.filter(record => record.id !== id))
    if (page > 1 && results.length === offset + 1) setPage(page - 1)
    close()
  }

  return (
    <>
      <header className="history-header">
        <div>
          <h1>Lịch sử nhận diện biển số</h1>
          <p className="subtitle">Tra cứu, xem lại và quản lý các kết quả nhận diện.</p>
        </div>
        <button className="primary" disabled={!results.length}
          onClick={() => exportHistory(results)}>Xuất CSV</button>
      </header>

      <HistorySearch initial={initialFilters} applied={filters} onApply={value => {
        setFilters(value)
        setPage(1)
      }} />

      <section className="panel results">
        <header>
          <h2>Kết quả nhận diện</h2>
          <p aria-live="polite">{results.length} bản ghi</p>
        </header>
        <table aria-label="Kết quả nhận diện">
          <thead>
            <tr>
              <th>ID</th><th>Ảnh phương tiện</th><th>Biển số</th><th>Thời gian</th>
              <th>Độ tin cậy</th><th>Nguồn</th><th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {results.slice(offset, offset + pageSize).map(record => (
              <tr key={record.id}>
                <td>ND-{record.id}</td>
                <td><img src={record.image_path} alt="Ảnh phương tiện" /></td>
                <td>{formatPlate(record.plate_number)}</td>
                <td><time dateTime={record.recognized_at}>{formatTime(record.recognized_at)}</time></td>
                <td><span className="confidence">{formatConfidence(record.confidence)}</span></td>
                <td>{sourceLabels[record.source]}</td>
                <td>
                  <button className="view" onClick={() => setSelection({ action: 'detail', record })}>
                    Xem chi tiết
                  </button>
                  <button className="delete" onClick={() => setSelection({ action: 'delete', record })}>
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!results.length && <p className="empty">Không tìm thấy bản ghi phù hợp.</p>}
        <Pagination page={page} total={Math.ceil(results.length / pageSize)} onChange={setPage} />
      </section>

      {selection?.action === 'detail' && (
        <Dialog title="Chi tiết bản ghi" onDismiss={close}>
          <RecordDetails record={selection.record} />
        </Dialog>
      )}
      {selection?.action === 'delete' && (
        <Dialog title="Xóa bản ghi?" onDismiss={close}>
          <p>Bản ghi mẫu <strong>ND-{selection.record.id}</strong> của xe{' '}
            <strong>{formatPlate(selection.record.plate_number)}</strong> sẽ bị xóa khỏi danh sách hiện tại.</p>
          <footer>
            <button className="secondary" onClick={close}>Hủy</button>
            <button className="danger" onClick={() => removeRecord(selection.record.id)}>Xóa bản ghi</button>
          </footer>
        </Dialog>
      )}
    </>
  )
}
