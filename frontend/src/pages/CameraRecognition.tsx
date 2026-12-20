import { useEffect, useRef, useState } from 'react'
import { Camera, ChevronDown, Clock3, Pause, ScanLine, Square } from 'lucide-react'
import Header from '../components/Header'
import { sampleHistory } from '../data/history'
import {
    formatPlate,
    formatConfidence,
    formatTime,
} from '../services/history'
import './CameraRecognition.css'

// Dữ liệu mẫu theo Figma. Thay bằng kết quả từ API khi backend nhận diện sẵn sàng.
const SAMPLE_CAMERA_NAME = 'Camera 01 · Cổng vào'
const SAMPLE_OCR_CONFIDENCE = 0.987

const timeZone = 'Asia/Ho_Chi_Minh'
const clockOnly = new Intl.DateTimeFormat('vi-VN', {
    timeZone, hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit',
})
const dateOnly = new Intl.DateTimeFormat('vi-VN', {
    timeZone, day: '2-digit', month: '2-digit', year: 'numeric',
})

export default function CameraRecognition() {
    const videoRef = useRef<HTMLVideoElement>(null)

    const [enabled, setEnabled] = useState(false)
    const [connected, setConnected] = useState(false)
    const [paused, setPaused] = useState(false)
    const [error, setError] = useState('')
    const [connectionLost, setConnectionLost] = useState(false)

    const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
    const [deviceId, setDeviceId] = useState('')
    const [videoSettings, setVideoSettings] = useState<MediaTrackSettings>({})
    const [activeLabel, setActiveLabel] = useState('')

    const recentRecords = sampleHistory
        .filter(record => record.source === 'camera')
        .slice(0, 3)

    const latest = recentRecords[0]
    const [clock, setClock] = useState(() => new Date())
    const sourceName =
        devices.find(device => device.deviceId === deviceId && deviceId)?.label
        || (connected && activeLabel)
        || 'Camera mặc định'

    useEffect(() => {
        if (!connected) return
        const timer = window.setInterval(() => setClock(new Date()), 1000)
        return () => window.clearInterval(timer)
    }, [connected])

    useEffect(() => {
        let cancelled = false

        async function loadDevices() {
            if (!navigator.mediaDevices?.enumerateDevices) return

            try {
                const list = await navigator.mediaDevices.enumerateDevices()

                if (!cancelled) {
                    setDevices(
                        list.filter(device => device.kind === 'videoinput'),
                    )
                }
            } catch {
                // Camera mac dinh van co the duoc su dung.
            }
        }

        void loadDevices()

        navigator.mediaDevices?.addEventListener(
            'devicechange',
            loadDevices,
        )

        return () => {
            cancelled = true

            navigator.mediaDevices?.removeEventListener(
                'devicechange',
                loadDevices,
            )
        }
    }, [])

    useEffect(() => {
        if (!enabled) return

        let cancelled = false
        let stream: MediaStream | undefined
        let track: MediaStreamTrack | undefined

        function handleTrackEnded() {
            if (cancelled) return
            setConnectionLost(true)
            setError('Camera đã mất kết nối. Kiểm tra thiết bị rồi thử lại.')
            setConnected(false)
            setPaused(false)
            setEnabled(false)
        }

        const video = videoRef.current

        async function startCamera() {
            try {
                if (!navigator.mediaDevices?.getUserMedia) {
                    throw new Error('Camera API unavailable')
                }

                stream = await navigator.mediaDevices.getUserMedia({
                    video: deviceId
                        ? { deviceId: { exact: deviceId } }
                        : true,
                    audio: false,
                })

                if (cancelled) {
                    stream.getTracks().forEach(track => track.stop())
                    return
                }

                track = stream.getVideoTracks()[0]
                track?.addEventListener('ended', handleTrackEnded)

                if (video) {
                    video.srcObject = stream
                    await video.play()
                }

                if (cancelled) return

                setVideoSettings(stream.getVideoTracks()[0]?.getSettings() ?? {})
                setActiveLabel(track?.label ?? '')
                setConnected(true)
                setPaused(false)

                try {
                    const list = await navigator.mediaDevices.enumerateDevices()

                    if (!cancelled) {
                        setDevices(
                            list.filter(device => device.kind === 'videoinput'),
                        )
                    }
                } catch {
                    // Van tiep tuc hien thi camera.
                }
            } catch (err) {
                if (cancelled) return

                stream?.getTracks().forEach(track => track.stop())

                if (err instanceof DOMException) {
                    if (err.name === 'NotAllowedError') {
                        setError('Bạn chưa cấp quyền truy cập camera.')
                    } else if (err.name === 'NotFoundError') {
                        setError('Không tìm thấy camera trên thiết bị.')
                    } else if (err.name === 'NotReadableError') {
                        setError('Camera đang được ứng dụng khác sử dụng.')
                    } else if (err.name === 'OverconstrainedError') {
                        setError('Không tìm thấy nguồn camera đã chọn.')
                    } else {
                        setError('Không thể mở camera.')
                    }
                } else if (!window.isSecureContext) {
                    setError('Trình duyệt chỉ cho phép dùng camera trên HTTPS hoặc localhost.')
                } else {
                    setError('Trình duyệt không hỗ trợ camera hoặc có lỗi xảy ra.')
                }

                setConnected(false)
                setPaused(false)
                setEnabled(false)
            }
        }

        void startCamera()

        return () => {
            cancelled = true
            track?.removeEventListener('ended', handleTrackEnded)

            stream?.getTracks().forEach(track => track.stop())

            if (video) {
                video.srcObject = null
            }
        }
    }, [enabled, deviceId])

    function startCamera() {
        setConnectionLost(false)
        setError('')
        setConnected(false)
        setPaused(false)
        setEnabled(true)
    }

    function stopCamera() {
        setConnectionLost(false)
        setEnabled(false)
        setConnected(false)
        setPaused(false)
        setError('')
    }

    async function togglePause() {
        const video = videoRef.current

        if (!video || !connected) return

        if (paused) {
            try {
                await video.play()
                setPaused(false)
                setError('')
            } catch {
                setError('Không thể tiếp tục hiển thị camera.')
            }
        } else {
            video.pause()
            setPaused(true)
        }
    }

    return (
        <section className="camera-page">
            <div className="camera-top">
                <Header
                    title="Nhận diện biển số qua camera trực tiếp"
                    description="Theo dõi hình ảnh và trạng thái camera theo thời gian thực."
                />

                <div className="camera-controls">
                    <label className="camera-source">
                        <span>Nguồn camera</span>

                        <span className="camera-select-wrap">
                            <Camera size={15} aria-hidden="true" />
                        <select
                            value={deviceId}
                            onChange={event => {
                                setConnectionLost(false)
                                setDeviceId(event.target.value)
                                setConnected(false)
                                setPaused(false)
                                setError('')
                            }}
                        >
                            <option value="">Camera mặc định</option>

                            {devices
                                .filter(device => device.deviceId)
                                .map((device, index) => (
                                    <option
                                        key={device.deviceId}
                                        value={device.deviceId}
                                    >
                                        {device.label || `Camera ${index + 1}`}
                                    </option>
                                ))}
                        </select>
                            <ChevronDown className="camera-select-arrow" size={14} aria-hidden="true" />
                        </span>
                    </label>

                    <button
                        className="camera-btn camera-btn-primary"
                        onClick={startCamera}
                        disabled={enabled}
                    >
                        <Camera size={15} aria-hidden="true" /> Bật camera
                    </button>

                    <button
                        className="camera-btn"
                        onClick={() => void togglePause()}
                        disabled={!connected}
                    >
                        <Pause size={15} aria-hidden="true" /> {paused ? 'Tiếp tục' : 'Tạm dừng'}
                    </button>

                    <button
                        className="camera-btn"
                        onClick={stopCamera}
                        disabled={!enabled}
                    >
                        <Square size={14} aria-hidden="true" /> Tắt camera
                    </button>
                </div>
            </div>

            <div className="camera-grid">
                <section className="camera-panel">
                    <div className="camera-panel-heading">
                        <div>
                            <h2>Luồng camera trực tiếp</h2>
                            <p>{sourceName}</p>
                        </div>

                        <span className={connected && !paused
                            ? 'camera-badge camera-badge-online'
                            : enabled ? 'camera-badge camera-badge-waiting' : 'camera-badge camera-badge-off'}
                        >
                            {connected && !paused ? 'Camera đang hoạt động' : paused ? 'Camera tạm dừng' : enabled ? 'Camera đang kết nối' : connectionLost ? 'Camera mất kết nối' : 'Camera đã tắt'}
                        </span>
                    </div>

                    <div className="camera-screen">
                        <video
                            ref={videoRef}
                            className="camera-video"
                            autoPlay
                            playsInline
                            muted
                        />

                        {!connected && (
                            <div className="camera-placeholder">
                                <div className="camera-placeholder-content">
                                    <Camera size={28} aria-hidden="true" />
                                    {error ? (
                                        <>
                                            <p role="alert">{error}</p>
                                            <button className="camera-retry" onClick={startCamera}>
                                                Thử lại
                                            </button>
                                        </>
                                    ) : (
                                        <p>{enabled ? 'Đang kết nối camera...' : 'Camera đang tắt'}</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {connected && (
                            <>
                                <span className="camera-stream-label">{sourceName}</span>
                                <time className="camera-stream-time" dateTime={clock.toISOString()}>
                                    {formatTime(clock.toISOString())}
                                </time>
                            </>
                        )}

                    </div>

                    <div className="camera-video-footer">
                        <span className="camera-region-legend">
                            <span className="camera-region-icon" aria-hidden="true" />
                            Vùng phát hiện biển số
                        </span>
                        <span>
                            {connected && videoSettings.width && videoSettings.height
                                ? `${videoSettings.width} × ${videoSettings.height}${videoSettings.frameRate ? ` · ${Math.round(videoSettings.frameRate)} khung hình/giây` : ''}`
                                : 'Chưa có thông tin hình ảnh'}
                        </span>
                    </div>


                </section>

                <section className="camera-panel">
                    <div className="camera-panel-heading">
                        <div>
                            <h2>Kết quả nhận diện mới nhất</h2>
                            <p className="camera-description">Cập nhật khi phát hiện biển số mới.</p>
                        </div>
                    </div>

                    {latest ? (
                        <>
                            <div className="camera-result">
                                <div className="camera-result-heading">
                                    <small>Biển số mới nhất</small>
                                    <span className="camera-badge">Dữ liệu mẫu</span>
                                </div>
                                <h3>{formatPlate(latest.plate_number)}</h3>
                                <p>{SAMPLE_CAMERA_NAME}</p>
                            </div>
                            <div className="camera-info-row">
                                <span><i><ScanLine size={16} /></i> Độ tin cậy phát hiện</span>
                                <strong>{formatConfidence(latest.confidence)}</strong>
                            </div>
                            <div className="camera-info-row">
                                <span><i><ScanLine size={16} /></i> Độ tin cậy OCR (mẫu)</span>
                                <strong>{formatConfidence(SAMPLE_OCR_CONFIDENCE)}</strong>
                            </div>
                            <div className="camera-info-row">
                                <span><i><Clock3 size={16} /></i> Thời gian nhận diện</span>
                                <strong>{clockOnly.format(new Date(latest.recognized_at))}</strong>
                            </div>
                        </>
                    ) : (
                        <p className="camera-description">Chưa có dữ liệu nhận diện.</p>
                    )}
                    <div className="camera-status">
                        <div className="camera-status-heading">
                            <h3>Trạng thái kết nối camera</h3>
                            <span className={connected ? 'camera-badge camera-badge-online' : enabled ? 'camera-badge camera-badge-waiting' : 'camera-badge camera-badge-off'}>
                                {connected ? 'Đã kết nối' : enabled ? 'Đang kết nối' : connectionLost ? 'Mất kết nối' : 'Chưa kết nối'}
                            </span>
                        </div>
                        <p>{connected ? `Đang nhận hình ảnh từ ${sourceName}.` : connectionLost ? 'Luồng camera đã bị ngắt.' : 'Chưa nhận hình ảnh từ camera.'}</p>
                        {connected && (
                            <p>Ngày ghi nhận: {clock.toLocaleDateString('vi-VN')}</p>
                        )}
                    </div>
                </section>
            </div>

            <section className="camera-panel">
                <div className="camera-panel-heading">
                    <h2>Phương tiện nhận diện gần đây</h2>
                    {latest && (
                        <small>
                            {recentRecords.length} lượt gần nhất · {dateOnly.format(new Date(latest.recognized_at))}
                        </small>
                    )}
                </div>

                {recentRecords.length > 0 ? (
                    <div className="camera-table-wrap">
                        <table className="camera-table">
                            <thead>
                                <tr>
                                    <th>Biển số</th>
                                    <th>Thời gian</th>
                                    <th>Nguồn</th>
                                </tr>
                            </thead>

                            <tbody>
                                {recentRecords.map(record => (
                                    <tr key={record.id}>
                                        <td>{formatPlate(record.plate_number)}</td>
                                        <td>{clockOnly.format(new Date(record.recognized_at))}</td>
                                        <td>{SAMPLE_CAMERA_NAME}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p>Chưa có dữ liệu camera.</p>
                )}
            </section>
        </section>
    )
}