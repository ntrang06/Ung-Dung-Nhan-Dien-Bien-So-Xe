import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'
import Sidebar from './components/Sidebar'
import History from './pages/History'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <Sidebar />
      <main>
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
                <h1>Tổng quan hệ thống</h1>
                <p className="subtitle">
                  Chuyên đề Hệ thống giao thông thông minh
                </p>
                <Link className="primary mt-6" to="/history">
                  Xem lịch sử
                </Link>
              </>
            }
          />
        </Routes>
      </main>
    </BrowserRouter>
  )
}