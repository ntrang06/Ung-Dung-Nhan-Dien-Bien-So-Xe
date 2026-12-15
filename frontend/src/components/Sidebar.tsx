import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Camera, ChartColumn, History as HistoryIcon, Image, LayoutGrid, Menu, ScanLine, Video, X,
} from 'lucide-react'
import api from '../services/api'

const navigation = [
  { label: 'Tổng quan', icon: LayoutGrid, path: '/dashboard' },
  { label: 'Nhận diện hình ảnh', icon: Image, path: '/image' },
  { label: 'Nhận diện video', icon: Video, path: '/video' },
  { label: 'Camera trực tiếp', icon: Camera, path: '/camera' },
  { label: 'Lịch sử nhận diện', icon: HistoryIcon, path: '/history' },
  { label: 'Thống kê', icon: ChartColumn, path: '/statistics' },
]

export default function Sidebar() {
  const [expanded, setExpanded] = useState(false)
  const [connected, setConnected] = useState<boolean | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    api.get('/api/health', { signal: controller.signal })
      .then(({ data }) => setConnected(data.status === 'ok'))
      .catch(() => {
        if (!controller.signal.aborted) setConnected(false)
      })
    return () => controller.abort()
  }, [])

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="logo"><ScanLine size={24} /></span>
        <h2>Hệ thống nhận diện biển số xe</h2>
        <button className="menu" aria-label="Điều hướng" aria-expanded={expanded}
          aria-controls="navigation" onClick={() => setExpanded(!expanded)}>
          {expanded ? <X /> : <Menu />}
        </button>
      </div>
      <nav id="navigation" aria-label="Điều hướng" className={expanded ? 'expanded' : ''}>
        <p>Điều hướng</p>
        {navigation.map(({ label, icon: Icon, path }) => {
          const item = <><Icon size={17} strokeWidth={1.7} />{label}</>
          return path ? (
            <NavLink key={label} to={path}
              onClick={() => setExpanded(false)}>{item}</NavLink>
          ) : (
            <button key={label} disabled title="Chức năng đang phát triển">{item}</button>
          )
        })}
      </nav>
      <div role="status" className="health">
        <span className={connected ? 'bg-emerald-400' : 'bg-slate-400'} />
        {connected === null ? 'Đang kết nối...' :
          connected ? 'Kết nối Backend thành công' : 'Không thể kết nối Backend'}
      </div>
    </aside>
  )
}


