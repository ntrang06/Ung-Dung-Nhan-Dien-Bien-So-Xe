from playwright.sync_api import expect, sync_playwright


def test_application_loads():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True
        )

        try:
            page = browser.new_page()

            with page.expect_response(
                lambda response: (
                    response.url.endswith("/api/health")
                    and response.status == 200
                )
            ):
                page.goto(
                    "http://127.0.0.1:5173"
                )

            expect(
                page.get_by_role(
                    "heading",
                    name="Hệ thống nhận diện biển số xe"
                )
            ).to_be_visible()

            expect(
                page.get_by_text(
                    "Kết nối Backend thành công"
                )
            ).to_be_visible()

        finally:
            browser.close()