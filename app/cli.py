"""ConvertBox CLI — CMD/터미널에서 파일 변환."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from app.registry import all_format_pairs, normalize_ext, targets_for_source
from app.services.conversion import convert_file


def _cmd_convert(args: argparse.Namespace) -> int:
    try:
        out = convert_file(args.input, args.to, args.output)
    except (ValueError, RuntimeError) as exc:
        print(f"오류: {exc}", file=sys.stderr)
        return 1
    print(f"완료: {out.resolve()}")
    return 0


def _cmd_formats(_: argparse.Namespace) -> int:
    pairs = all_format_pairs()
    print(f"지원 변환 {len(pairs)}종\n")
    for row in pairs:
        print(f"  {row['from']:8} → {row['to']}")
    return 0


def _cmd_targets(args: argparse.Namespace) -> int:
    ext = normalize_ext(f"x.{args.ext}")
    targets = targets_for_source(ext)
    if not targets:
        print(f"{ext} 형식에서 변환 가능한 대상이 없습니다.", file=sys.stderr)
        return 1
    print(f"{ext} → 변환 가능:\n")
    for t in targets:
        print(f"  {t}")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="convertbox",
        description="ConvertBox - image, data, media, PDF file converter (CLI)",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_convert = sub.add_parser("convert", help="파일 변환")
    p_convert.add_argument("input", type=Path, help="입력 파일 경로")
    p_convert.add_argument(
        "-t",
        "--to",
        required=True,
        metavar="FORMAT",
        help="변환할 확장자 (예: webp, pdf)",
    )
    p_convert.add_argument(
        "-o",
        "--output",
        type=Path,
        default=None,
        help="출력 경로 (생략 시 입력 파일과 같은 폴더)",
    )
    p_convert.set_defaults(func=_cmd_convert)

    p_formats = sub.add_parser("formats", help="지원하는 변환 목록")
    p_formats.set_defaults(func=_cmd_formats)

    p_targets = sub.add_parser("targets", help="특정 형식에서 변환 가능한 대상")
    p_targets.add_argument("ext", help="원본 확장자 (예: png)")
    p_targets.set_defaults(func=_cmd_targets)

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
