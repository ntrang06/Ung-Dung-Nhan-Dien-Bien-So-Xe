
import pytest
from playwright.sync_api import expect, sync_playwright


@pytest.fixture
def page():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        tab = browser.new_page(
            viewport={"width": 1440, "height": 900}
        )
        tab.goto("http://127.0.0.1:5173")
        yield tab
        browser.close()


def test_dashboard_loads(page):
    expect(page).to_have_url(
        "http://127.0.0.1:5173/dashboard"
    )

    expect(
        page.get_by_role("heading", name="Tổng quan hệ thống")
    ).to_be_visible()

    expect(
        page.locator(".dashboard-stat-card")
    ).to_have_count(4)

    for value in ["1.248", "1.212", "36", "Hoạt động"]:
        expect(
            page.locator(".dashboard-stat-value")
            .get_by_text(value, exact=True)
        ).to_be_visible()


def test_dashboard_chart(page):
    expect(
        page.get_by_role(
            "heading", name="Thống kê nhận diện theo ngày"
        )
    ).to_be_visible()

    expect(
        page.locator(".dashboard-chart svg").first
    ).to_be_visible()


def test_recent_recognition_records(page):
    expect(
        page.locator(".dashboard-table tbody tr")
    ).to_have_count(5)

    expect(
        page.locator(".dashboard-table tbody tr").first
    ).to_contain_text("30K-826.51")

    page.get_by_role("link", name="Xem lịch sử").click()

    expect(page).to_have_url(
        "http://127.0.0.1:5173/history"
    )

    expect(
        page.get_by_role(
            "heading", name="Lịch sử nhận diện biển số"
        )
    ).to_be_visible()


def test_navigation_six_screens(page):
    navigation = [
        ("Nhận diện hình ảnh", "/image"),
        ("Nhận diện video", "/video"),
        ("Camera trực tiếp", "/camera"),
        ("Lịch sử nhận diện", "/history"),
        ("Thống kê", "/statistics"),
        ("Tổng quan", "/dashboard"),
    ]

    for label, path in navigation:
        link = page.locator(".sidebar").get_by_role(
            "link", name=label, exact=True
        )

        link.click()

        expect(page).to_have_url(
            f"http://127.0.0.1:5173{path}"
        )

        expect(link).to_have_class("active")


def test_new_recognition_button(page):
    page.get_by_role(
        "link", name="Nhận diện mới"
    ).click()

    expect(page).to_have_url(
        "http://127.0.0.1:5173/image"
    )


def test_dashboard_mobile_layout(page):
    page.set_viewport_size(
        {"width": 375, "height": 800}
    )

    expect(
        page.get_by_role("heading", name="Tổng quan hệ thống")
    ).to_be_visible()

    assert page.evaluate(
        "document.documentElement.scrollWidth <= innerWidth"
    )

    page.get_by_role(
        "button", name="Điều hướng"
    ).click()

    expect(
        page.get_by_role(
            "link", name="Lịch sử nhận diện", exact=True
        )
    ).to_be_visible()
