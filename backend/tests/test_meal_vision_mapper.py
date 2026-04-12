"""Unit tests for meal vision response mapping (no live API calls)."""

import json

from services.meal_vision_mapper import (
    map_analysis_to_meal_log,
    map_openai_chat_response_to_meal_payload,
    parse_model_json_content,
    to_bool,
)


def test_parse_model_json_strips_fence():
    raw = '```json\n{"food_name": "Pizza", "unrecognized": false}\n```'
    out = parse_model_json_content(raw)
    assert out["food_name"] == "Pizza"


def test_map_analysis_to_meal_log_success():
    parsed = {
        "food_name": "Greek salad",
        "calories": 320,
        "protein": 12,
        "carbs": 18,
        "fats": 22,
        "portion_description": "one bowl",
        "confidence": "medium",
        "unrecognized": False,
    }
    body, err = map_analysis_to_meal_log(parsed)
    assert err is None
    assert body["unrecognized"] is False
    assert body["meal"]["food_name"] == "Greek salad"
    assert body["meal"]["calories"] == 320.0


def test_map_analysis_unrecognized():
    body, err = map_analysis_to_meal_log(
        {"unrecognized": True, "food_name": "", "confidence": "low"}
    )
    assert err is None
    assert body["unrecognized"] is True
    assert body["meal"] is None


def test_to_bool_coercion():
    assert to_bool(True) is True
    assert to_bool(False) is False
    assert to_bool(None) is False
    assert to_bool("false") is False
    assert to_bool("true") is True
    assert to_bool("TRUE") is True
    assert to_bool("0") is False
    assert to_bool("1") is True
    assert to_bool(0) is False
    assert to_bool(1) is True
    assert to_bool("maybe", default=False) is False


def test_map_analysis_string_false_unrecognized_not_truthy():
    """String 'false' must not behave like bool('false') (truthy)."""
    body, err = map_analysis_to_meal_log(
        {
            "unrecognized": "false",
            "food_name": "Banana",
            "calories": 100,
            "protein": 1,
            "carbs": 25,
            "fats": 0,
            "portion_description": "one",
            "confidence": "high",
        }
    )
    assert err is None
    assert body["unrecognized"] is False
    assert body["meal"]["food_name"] == "Banana"


def test_map_analysis_string_true_treated_as_unrecognized():
    body, err = map_analysis_to_meal_log(
        {
            "unrecognized": "true",
            "food_name": "Anything",
            "confidence": "low",
        }
    )
    assert err is None
    assert body["unrecognized"] is True
    assert body["meal"] is None


def test_map_openai_string_false_unrecognized_in_json():
    body, err = map_openai_chat_response_to_meal_payload(
        _openai_payload_from_model_dict(
            {
                "food_name": "Toast",
                "calories": 80,
                "protein": 3,
                "carbs": 14,
                "fats": 1,
                "portion_description": "slice",
                "confidence": "medium",
                "unrecognized": "false",
            }
        )
    )
    assert err is None
    assert body["unrecognized"] is False
    assert body["meal"]["food_name"] == "Toast"


def test_map_openai_chat_response_full():
    openai_json = {
        "choices": [
            {
                "message": {
                    "content": json.dumps(
                        {
                            "food_name": "Oatmeal",
                            "calories": 200,
                            "protein": 8,
                            "carbs": 35,
                            "fats": 4,
                            "portion_description": "1 cup",
                            "confidence": "high",
                            "unrecognized": False,
                        }
                    )
                }
            }
        ]
    }
    body, err = map_openai_chat_response_to_meal_payload(openai_json)
    assert err is None
    assert body["meal"]["food_name"] == "Oatmeal"


def _openai_payload_from_model_dict(model_obj: dict) -> dict:
    return {
        "choices": [{"message": {"content": json.dumps(model_obj)}}],
    }


def test_map_openai_missing_nutrition_fields_default_to_zero():
    """Omitted calories/macros should map to 0.0 without failing."""
    body, err = map_openai_chat_response_to_meal_payload(
        _openai_payload_from_model_dict(
            {
                "food_name": "Apple",
                "portion_description": "one medium",
                "confidence": "high",
                "unrecognized": False,
            }
        )
    )
    assert err is None
    assert body["unrecognized"] is False
    m = body["meal"]
    assert m["calories"] == 0.0
    assert m["protein"] == 0.0
    assert m["carbs"] == 0.0
    assert m["fats"] == 0.0


def test_map_openai_non_numeric_nutrition_coerces_to_zero():
    """Non-numeric macro values should not break parsing; they become 0.0."""
    body, err = map_openai_chat_response_to_meal_payload(
        _openai_payload_from_model_dict(
            {
                "food_name": "Soup",
                "calories": "not a number",
                "protein": None,
                "carbs": [],
                "fats": "12",
                "portion_description": "bowl",
                "confidence": "medium",
                "unrecognized": False,
            }
        )
    )
    assert err is None
    assert body["unrecognized"] is False
    m = body["meal"]
    assert m["calories"] == 0.0
    assert m["protein"] == 0.0
    assert m["carbs"] == 0.0
    assert m["fats"] == 12.0
