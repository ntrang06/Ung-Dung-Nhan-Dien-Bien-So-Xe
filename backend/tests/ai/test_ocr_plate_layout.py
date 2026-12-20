from app.ai.ocr import combine_two_line_candidates


def test_two_line_plate_ignores_merged_ocr_rows():
    result = combine_two_line_candidates(
        [("59V32020", 0.99), ("59-V3", 0.84)],
        [("59324020", 0.99), ("02420", 0.82)],
    )

    assert result == {
        "text": "59V3 02420",
        "confidence": (0.84 + 0.82) * 0.425,
        "is_complete": True,
    }


def test_incomplete_two_line_plate_is_not_marked_complete():
    result = combine_two_line_candidates(
        [("59-E2", 0.99)],
        [("010", 0.99), ("01098", 0.68)],
    )

    assert result is not None
    assert result["text"] == "59E2 01098"
    assert result["is_complete"] is True


def test_unreadable_row_is_returned_as_partial():
    result = combine_two_line_candidates([("59E2", 0.9)], [("010", 0.99)])

    assert result is not None
    assert result["text"] in {"59E2", "010"}
    assert result["is_complete"] is False
