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

export default function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route
            path="/"
            element={<Navigate to="/history" replace />}
          />

          <Route
            path="/history"
            element={<History />}
          />

          <Route
            path="/dashboard"
            element={
              <>
                <Header
                  title="Tổng quan hệ thống"
                  description="Chuyên đề Hệ thống giao thông thông minh"
                />

                <Link className="primary" to="/history">
                  Xem lịch sử
                </Link>
              </>
            }
          />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  )
}