import { useEffect, useState } from 'react'
import api from './services/api'

function App() {
  const [status, setStatus] = useState('Đang kết nối...')

  useEffect(() => {
    api.get('/api/health')
      .then((response) => {
        if (response.data.status === 'ok') {
          setStatus('Kết nối Backend thành công')
        }
      })
      .catch(() => {
        setStatus('Không thể kết nối Backend')
      })
  }, [])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
      <h1 className="text-3xl font-bold text-slate-900">
        Hệ thống nhận diện biển số xe
      </h1>

      <p className="mt-4 text-slate-600">
        Chuyên đề Hệ thống giao thông thông minh
      </p>

      <div className="mt-6 rounded-lg bg-white border px-6 py-4">
        <p className="font-medium">{status}</p>
      </div>
    </div>
  )
}

export default App