import csv

import pytest
from playwright.sync_api import expect, sync_playwright


@pytest.fixture
def page():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        tab = browser.new_page(viewport={"width": 1440, "height": 900})
        tab.goto("http://127.0.0.1:5173/history")
        expect(tab.get_by_role("heading", name="Lịch sử nhận diện biển số")).to_be_visible()
        yield tab
        browser.close()


def test_history_search_and_details(page):
    rows = page.locator("tbody tr")
    expect(rows).to_have_count(7)
    expect(page.get_by_text("87 bản ghi")).to_be_visible()
    page.get_by_role("button", name="Trang sau").click()
    expect(rows.first).to_contain_text("ND-1241")

    search = page.get_by_role("searchbox")
    search.fill("30k 826.51")
    search.press("Enter")
    expect(rows).to_have_count(1)
    expect(rows.first).to_contain_text("30K-826.51")
    rows.first.get_by_text("Xem chi tiết").click()
    detail = page.get_by_role("dialog")
    for value in ["ND-1248", "30K-826.51", "18/05/2026 · 14:32:08", "99,2%", "Camera",
                  "/demo/parking.jpg"]:
        expect(detail).to_contain_text(value)
    page.keyboard.press("Escape")
    expect(detail).to_have_count(0)

    page.get_by_role("button", name="Video", exact=True).click()
    page.get_by_text("Lọc", exact=True).click()
    expect(page.get_by_text("Không tìm thấy bản ghi phù hợp.")).to_be_visible()
    expect(page.get_by_text("Xuất CSV")).to_be_disabled()
    page.get_by_text("Đặt lại").click()
    expect(rows).to_have_count(7)


def test_date_source_and_export(page):
    page.get_by_role("button", name="Thời gian").click()
    page.get_by_label("Từ ngày").fill("2026-05-19")
    page.get_by_text("Chọn", exact=True).click()
    expect(page.get_by_role("dialog")).to_be_visible()
    page.get_by_label("Từ ngày").fill("2026-05-18")
    page.get_by_text("Chọn", exact=True).click()
    page.get_by_role("button", name="Camera", exact=True).click()
    page.get_by_text("Lọc", exact=True).click()
    expect(page.locator("tbody tr")).to_have_count(3)
    expect(page.locator("tbody td:nth-child(6)")).to_have_text(["Camera"] * 3)

    for expected_count in (3, 87):
        with page.expect_download() as download:
            page.get_by_text("Xuất CSV").click()
        with download.value.path().open(encoding="utf-8-sig", newline="") as file:
            header, *data = csv.reader(file)
        assert len(header) == 6
        assert len(data) == expected_count
        if expected_count == 87:
            assert data[-1][4] == "01/05/2026 · 09:15:30"
        assert data[0][:4] == ["ND-1248", "30K-826.51", "Camera", "99,2%"]
        if expected_count == 3:
            assert all(row[2] == "Camera" for row in data)
            page.get_by_text("Đặt lại").click()


def test_delete_last_page_and_mobile_layout(page):
    page.set_viewport_size({"width": 375, "height": 800})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.get_by_role("button", name="Trang 13").click()
    rows = page.locator("tbody tr")
    expect(rows).to_have_count(3)
    rows.first.get_by_text("Xóa", exact=True).click()
    page.get_by_text("Hủy").click()
    expect(rows).to_have_count(3)
    for _ in range(3):
        rows.first.get_by_text("Xóa", exact=True).click()
        page.get_by_role("button", name="Xóa bản ghi").click()
    expect(page.get_by_text("84 bản ghi")).to_be_visible()
    expect(rows).to_have_count(7)
    expect(page.get_by_role("button", name="Trang 12")).to_have_attribute("aria-current", "page")
