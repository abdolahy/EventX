import argparse
import json
import sys

from logic.check import check_text


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Moderate a single piece of text and print a JSON verdict.",
    )
    parser.add_argument(
        "--text",
        type=str,
        default=None,
        help="Text to moderate. If omitted, stdin is used.",
    )
    parser.add_argument(
        "--stdin-json",
        action="store_true",
        help="Read JSON payload from stdin in the shape {\"text\": \"...\"}.",
    )
    return parser.parse_args()


def read_text_from_stdin(as_json: bool) -> str:
    raw = sys.stdin.read()
    if not raw:
        return ""

    if not as_json:
        return raw.strip()

    try:
        payload = json.loads(raw)
    except json.JSONDecodeError:
        return ""

    text = payload.get("text") if isinstance(payload, dict) else ""
    return str(text or "").strip()


def main() -> int:
    args = parse_args()
    text = args.text.strip() if isinstance(args.text, str) else ""

    if not text:
        text = read_text_from_stdin(as_json=args.stdin_json)

    allowed = check_text(text) if text else True
    verdict = {
        "flagged": not allowed,
        "reason": "Flagged by moderation model" if not allowed else None,
    }
    print(json.dumps(verdict, ensure_ascii=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())