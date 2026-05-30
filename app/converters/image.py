from pathlib import Path

from PIL import Image

from app.converters.base import BaseConverter

_IMAGE_EXTS = {"png", "jpg", "jpeg", "webp", "gif", "bmp", "tiff", "tif", "ico"}


def _image_pairs() -> set[tuple[str, str]]:
    pairs: set[tuple[str, str]] = set()
    for src in _IMAGE_EXTS:
        for dst in _IMAGE_EXTS:
            if src != dst:
                pairs.add((src, dst))
    return pairs


class ImageConverter(BaseConverter):
    def pairs(self) -> set[tuple[str, str]]:
        return _image_pairs()

    def convert(self, source: Path, target: Path, source_ext: str, target_ext: str) -> None:
        ext = target_ext.lower()
        with Image.open(source) as img:
            if ext in {"jpg", "jpeg"} and img.mode in ("RGBA", "P"):
                img = img.convert("RGB")
            elif ext == "ico":
                img = img.convert("RGBA")
            save_kwargs: dict = {}
            if ext in {"jpg", "jpeg"}:
                save_kwargs["quality"] = 92
            elif ext == "webp":
                save_kwargs["quality"] = 90
            img.save(target, _pil_format(ext), **save_kwargs)


def _pil_format(ext: str) -> str:
    mapping = {
        "jpg": "JPEG",
        "jpeg": "JPEG",
        "png": "PNG",
        "webp": "WEBP",
        "gif": "GIF",
        "bmp": "BMP",
        "tiff": "TIFF",
        "tif": "TIFF",
        "ico": "ICO",
    }
    return mapping.get(ext, ext.upper())
