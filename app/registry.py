from pathlib import Path

from app.converters import ALL_CONVERTERS
from app.converters.base import BaseConverter


def normalize_ext(filename: str) -> str:
    ext = Path(filename).suffix.lower().lstrip(".")
    if ext == "jpeg":
        return "jpg"
    if ext == "tif":
        return "tiff"
    return ext


def find_converter(source_ext: str, target_ext: str) -> BaseConverter | None:
    src, dst = source_ext.lower(), target_ext.lower()
    for converter in ALL_CONVERTERS:
        if converter.supports(src, dst):
            return converter
    return None


def all_format_pairs() -> list[dict[str, str]]:
    seen: set[tuple[str, str]] = set()
    rows: list[dict[str, str]] = []
    for converter in ALL_CONVERTERS:
        for src, dst in sorted(converter.pairs()):
            if (src, dst) in seen:
                continue
            seen.add((src, dst))
            rows.append({"from": src, "to": dst})
    return rows


def targets_for_source(source_ext: str) -> list[str]:
    src = source_ext.lower()
    targets: set[str] = set()
    for converter in ALL_CONVERTERS:
        for s, d in converter.pairs():
            if s == src:
                targets.add(d)
    return sorted(targets)
