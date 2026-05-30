from pathlib import Path

import img2pdf
from pypdf import PdfReader

from app.converters.base import BaseConverter

_IMAGE_FOR_PDF = {"png", "jpg", "jpeg", "webp", "bmp", "tiff", "tif"}


class PdfConverter(BaseConverter):
    def pairs(self) -> set[tuple[str, str]]:
        pairs: set[tuple[str, str]] = set()
        for img in _IMAGE_FOR_PDF:
            pairs.add((img, "pdf"))
        pairs.add(("pdf", "txt"))
        return pairs

    def convert(self, source: Path, target: Path, source_ext: str, target_ext: str) -> None:
        src = source_ext.lower()
        dst = target_ext.lower()

        if dst == "pdf" and src in _IMAGE_FOR_PDF:
            with open(target, "wb") as out:
                out.write(img2pdf.convert(str(source)))
            return

        if src == "pdf" and dst == "txt":
            reader = PdfReader(str(source))
            text_parts = []
            for page in reader.pages:
                text_parts.append(page.extract_text() or "")
            target.write_text("\n\n".join(text_parts), encoding="utf-8")
            return

        raise ValueError(f"Unsupported PDF conversion: {src} -> {dst}")
