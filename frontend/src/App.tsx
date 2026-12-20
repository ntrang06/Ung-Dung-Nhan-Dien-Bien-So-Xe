import CameraRecognition from './pages/CameraRecognition'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Header from './components/Header'
import History from './pages/History'
import './App.css'
import Dashboard from './pages/Dashboard'
import VideoRecognition from './pages/VideoRecognition'
import ImageRecognition from './pages/ImageRecognition'

function PendingPage({ title }: { title: string }) {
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
            element={<ImageRecognition />}
          />

          <Route path="/video" element={<VideoRecognition />} />

          <Route
            path="/camera"
            element={<CameraRecognition />}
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
        </Routes>
      </MainLayout>
    </BrowserRouter>
  )
}
