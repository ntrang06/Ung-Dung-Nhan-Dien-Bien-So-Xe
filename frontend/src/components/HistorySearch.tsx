import { useState } from 'react'
import type { RecognitionSource } from '../types/recognition'
import { formatDate, sourceLabels, type HistoryFilters } from '../services/history'
import Dialog from './Dialog'

interface Props {
  initial: HistoryFilters
  applied: HistoryFilters
  onApply: (filters: HistoryFilters) => void
}

export default function HistorySearch({ initial, applied, onApply }: Props) {
  const [draft, setDraft] = useState(initial)
  const [dates, setDates] = useState<{ start: string, end: string } | null>(null)
  const { plate, source, start, end } = draft
  const hasFilters = [draft, applied].some(filters =>
    filters.plate || filters.source || filters.start !== initial.start || filters.end !== initial.end,
  )

  function reset() {
    setDraft(initial)
    onApply(initial)
  }

  return (
    <>
      <form className="panel filters" onSubmit={event => {
        event.preventDefault()
        onApply(draft)
      }}>
        <label>
          Tìm biển số
          <input type="search" placeholder="Tìm biển số" value={plate}
            onChange={event => setDraft({ ...draft, plate: event.target.value })} />
        </label>
        <div>
          <span id="date-label">Thời gian</span>
          <button type="button" className="date-range" aria-labelledby="date-label date-value"
            aria-haspopup="dialog" onClick={() => setDates({ start, end })}>
            <span id="date-value">{formatDate(start)} – {formatDate(end)}</span>
          </button>
        </div>
        <fieldset>
          <legend>Nguồn</legend>
          <div className="sources">
            {(Object.keys(sourceLabels) as RecognitionSource[]).map(value => (
              <button key={value} type="button" aria-pressed={source === value}
                onClick={() => setDraft({ ...draft, source: source === value ? null : value })}>
                {sourceLabels[value]}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="filter-actions">
          {hasFilters && <button className="reset" type="button" onClick={reset}>Đặt lại</button>}
          <button className="primary" type="submit">Lọc</button>
        </div>
      </form>
      {dates && (
        <Dialog title="Thời gian nhận diện" onDismiss={() => setDates(null)}>
          <form onSubmit={event => {
            event.preventDefault()
            setDraft({ ...draft, ...dates })
            setDates(null)
          }}>
            <div className="date-inputs">
              <label>Từ ngày
                <input name="start" type="date" value={dates.start} required
                  onChange={event => setDates({ ...dates, start: event.target.value })} />
              </label>
              <label>Đến ngày
                <input name="end" type="date" value={dates.end} min={dates.start} required
                  onChange={event => setDates({ ...dates, end: event.target.value })} />
              </label>
            </div>
            <footer>
              <button type="button" className="secondary" onClick={() => setDates(null)}>Hủy</button>
              <button className="primary" type="submit">Chọn</button>
            </footer>
          </form>
        </Dialog>
      )}
    </>
  )
}
