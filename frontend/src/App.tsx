
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Header from './components/Header'
import History from './pages/History'
import './App.css'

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
            element={
              <Header
                title="Tổng quan hệ thống"
                description="Theo dõi hoạt động nhận diện biển số xe và tình trạng hệ thống."
                action={
                  <Link className="primary" to="/image">
                    + Nhận diện mới
                  </Link>
                }
              />
            }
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
        </Routes>
      </MainLayout>
    </BrowserRouter>
  )
}
