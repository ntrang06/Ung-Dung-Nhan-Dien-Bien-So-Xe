
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Header from './components/Header'
import History from './pages/History'
import ImageRecognition from './pages/ImageRecognition'
import './App.css'
import Dashboard from './pages/Dashboard'

<<<<<<< Updated upstream
function PendingPage({ title }: { title: string }) {
=======
const navigation = [
  { label: 'Tổng quan', icon: LayoutGrid, path: '/dashboard' },
  { label: 'Nhận diện hình ảnh', icon: Image, path: '/image-recognition' },
  { label: 'Nhận diện video', icon: Video },
  { label: 'Camera trực tiếp', icon: Camera },
  { label: 'Lịch sử nhận diện', icon: HistoryIcon, path: '/history' },
  { label: 'Thống kê', icon: ChartColumn },
]

function Sidebar() {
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

>>>>>>> Stashed changes
  return (
    <Header
      title={title}
      description="Chức năng đang được phát triển."
    />
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
<<<<<<< Updated upstream
          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/image"
            element={<PendingPage title="Nhận diện hình ảnh" />}
          />

          <Route
            path="/video"
            element={<PendingPage title="Nhận diện video" />}
          />

          <Route
            path="/camera"
            element={<PendingPage title="Camera trực tiếp" />}
          />

          <Route
            path="/history"
            element={<History />}
          />

          <Route
            path="/statistics"
            element={<PendingPage title="Thống kê" />}
          />

          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />
=======
          <Route path="/" element={<Navigate to="/history" replace />} />
          <Route path="/history" element={<History />} />
          <Route path="/image-recognition" element={<ImageRecognition />} />
          <Route path="/dashboard" element={
            <>
              <h1>Tổng quan hệ thống</h1>
              <p className="subtitle">Chuyên đề Hệ thống giao thông thông minh</p>
              <Link className="primary mt-6" to="/history">Xem lịch sử</Link>
            </>
          } />
>>>>>>> Stashed changes
        </Routes>
      </MainLayout>
    </BrowserRouter>
  )
}
