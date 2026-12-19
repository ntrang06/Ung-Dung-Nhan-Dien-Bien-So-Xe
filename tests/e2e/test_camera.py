import pytest
from playwright.sync_api import expect, sync_playwright


CAMERA_MOCK = """
(() => {
  const state = { mode: 'live', tracks: [], requests: [] };
  const devices = new EventTarget();
  devices.enumerateDevices = async () => [
    { kind: 'videoinput', deviceId: 'one', label: 'Camera 01' },
    { kind: 'videoinput', deviceId: 'two', label: 'Camera 02' },
  ];
  devices.getUserMedia = async (constraints) => {
    state.requests.push(constraints);
    if (state.mode === 'missing') throw new DOMException('No camera', 'NotFoundError');
    if (state.mode === 'denied') throw new DOMException('Denied', 'NotAllowedError');
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const context = canvas.getContext('2d');
    context.fillRect(0, 0, 640, 480);
    const stream = canvas.captureStream(10);
    const track = stream.getVideoTracks()[0];
    const timer = setInterval(() => context.fillRect(0, 0, 640, 480), 100);
    const stop = track.stop.bind(track);
    track.stop = () => { clearInterval(timer); stop(); };
    state.tracks.push(track);
    return stream;
  };
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: devices });
  window.cameraTest = state;
})();
"""


@pytest.fixture
def camera_page():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.add_init_script(CAMERA_MOCK)
        page.goto("http://127.0.0.1:5173/camera")
        expect(page.get_by_role("heading", name="Luồng camera trực tiếp")).to_be_visible()
        yield page
        browser.close()


@pytest.mark.parametrize(
    ("mode", "message"),
    [
        ("missing", "Không tìm thấy camera trên thiết bị."),
        ("denied", "Bạn chưa cấp quyền truy cập camera."),
    ],
)
def test_camera_error_and_retry(camera_page, mode, message):
    page = camera_page
    page.evaluate("(mode) => { window.cameraTest.mode = mode }", mode)
    page.get_by_role("button", name="Bật camera").click()
    expect(page.get_by_role("alert")).to_have_text(message)
    page.evaluate("window.cameraTest.mode = 'live'")
    page.get_by_role("button", name="Thử lại").click()
    expect(page.get_by_text("Camera đang hoạt động", exact=True)).to_be_visible()


def test_switch_disconnect_retry_and_release(camera_page):
    page = camera_page
    page.get_by_role("button", name="Bật camera").click()
    expect(page.get_by_text("Camera đang hoạt động", exact=True)).to_be_visible()
    page.get_by_role("button", name="Tạm dừng").click()
    expect(page.get_by_text("Camera tạm dừng", exact=True)).to_be_visible()
    page.get_by_label("Nguồn camera").select_option("two")
    expect(page.get_by_text("Camera đang hoạt động", exact=True)).to_be_visible()
    assert page.evaluate("window.cameraTest.tracks[0].readyState") == "ended"
    assert page.evaluate(
        "window.cameraTest.requests.at(-1).video.deviceId.exact"
    ) == "two"
    page.evaluate("window.cameraTest.tracks.at(-1).dispatchEvent(new Event('ended'))")
    expect(page.get_by_role("alert")).to_contain_text("Camera đã mất kết nối")
    page.get_by_role("button", name="Thử lại").click()
    expect(page.get_by_text("Camera đang hoạt động", exact=True)).to_be_visible()
    page.locator(".sidebar").get_by_role("link", name="Tổng quan", exact=True).click()
    page.wait_for_function(
        "window.cameraTest.tracks.every(track => track.readyState === 'ended')"
    )
