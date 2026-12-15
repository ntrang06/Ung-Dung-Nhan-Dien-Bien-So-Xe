
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CircleCheck,
  CircleX,
  Plus,
  ScanLine,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Cell,
  LabelList,
} from 'recharts'

import Header from '../components/Header'
import StatCard from '../components/StatCard'
import { sampleHistory } from '../data/history'
import {
  formatConfidence,
  formatPlate,
  formatTime,
  sourceLabels,
} from '../services/history'

import './Dashboard.css'

const dailyRecognition = [
  { date: '12/05', total: 154 },
  { date: '13/05', total: 169 },
  { date: '14/05', total: 151 },
  { date: '15/05', total: 182 },
  { date: '16/05', total: 202 },
  { date: '17/05', total: 185 },
  { date: '18/05', total: 205 },
]

const recentRecords = sampleHistory.slice(0, 5)

export default function Dashboard() {
  return (
    <div className="dashboard">
      <Header
        title="Tổng quan hệ thống"
        description="Theo dõi hoạt động nhận diện biển số xe và tình trạng hệ thống."
        action={
          <Link className="primary dashboard-action" to="/image">
            <Plus size={16} />
            Nhận diện mới
          </Link>
        }
      />

      <section
        className="dashboard-stat-grid"
        aria-label="Tổng quan nhận diện"
      >
        <StatCard
          title="Tổng lượt nhận diện"
          value="1.248"
          description="Trong 7 ngày gần nhất"
          icon={ScanLine}
          variant="blue"
        />

        <StatCard
          title="Nhận diện thành công"
          value="1.212"
          description="97,1% tổng lượt nhận diện"
          icon={CircleCheck}
          variant="green"
        />

        <StatCard
          title="Nhận diện thất bại"
          value="36"
          description="2,9% tổng lượt nhận diện"
          icon={CircleX}
          variant="red"
        />

        <StatCard
          title="Trạng thái hệ thống"
          value="Hoạt động"
          description="4/4 dịch vụ sẵn sàng"
          icon={Activity}
          variant="green"
          highlight
        />
      </section>

      <section className="dashboard-panel">
        <div className="dashboard-panel-header">
          <div>
            <h2>Thống kê nhận diện theo ngày</h2>
            <p>Số lượt nhận diện từ tất cả nguồn</p>
          </div>

          <span className="dashboard-date">
            <CalendarDays size={14} />
            12/05 – 18/05/2026
          </span>
        </div>

        <div className="dashboard-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={dailyRecognition}
              margin={{
                top: 25,
                right: 15,
                left: 0,
                bottom: 0,
              }}
            >
              <CartesianGrid
                vertical={false}
                stroke="#e5eaf2"
              />

              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#64748b' }}
              />

              <YAxis
                domain={[0, 240]}
                ticks={[0, 60, 120, 180, 240]}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#64748b' }}
              />

              <Tooltip
                cursor={{ fill: '#f1f5f9' }}
                formatter={(value) => [
                  value,
                  'Lượt nhận diện',
                ]}
              />

              <Bar
                dataKey="total"
                radius={[4, 4, 0, 0]}
                maxBarSize={48}
              >
                {dailyRecognition.map((item, index) => (
                  <Cell
                    key={item.date}
                    fill={
                      index === dailyRecognition.length - 1
                        ? '#2055d8'
                        : '#a4bfff'
                    }
                  />
                ))}

                <LabelList
                  dataKey="total"
                  position="top"
                  fontSize={12}
                  fill="#536886"
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="dashboard-panel">
        <div className="dashboard-panel-header">
          <div>
            <h2>Lịch sử nhận diện gần đây</h2>
            <p>5 bản ghi mới nhất từ các nguồn nhận diện</p>
          </div>

          <Link
            to="/history"
            className="dashboard-history-link"
          >
            Xem lịch sử
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Biển số</th>
                <th>Nguồn</th>
                <th>Thời gian</th>
                <th>Độ tin cậy</th>
              </tr>
            </thead>

            <tbody>
              {recentRecords.map(record => (
                <tr key={record.id}>
                  <td>ND-{record.id}</td>

                  <td className="dashboard-plate">
                    {formatPlate(record.plate_number)}
                  </td>

                  <td>
                    {record.source === 'camera'
                      ? 'Camera trực tiếp'
                      : sourceLabels[record.source]}
                  </td>

                  <td>
                    <time dateTime={record.recognized_at}>
                      {formatTime(record.recognized_at)}
                    </time>
                  </td>

                  <td>
                    <span className="dashboard-confidence">
                      {formatConfidence(record.confidence)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
