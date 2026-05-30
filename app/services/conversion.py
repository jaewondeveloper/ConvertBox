import uuid
from pathlib import Path

from app.config import OUTPUT_DIR
from app.registry import find_converter, normalize_ext


def convert_file(
    source_path: Path,
    target_ext: str,
    output_path: Path | None = None,
) -> Path:
    source_path = Path(source_path)
    if not source_path.is_file():
        raise ValueError(f"파일을 찾을 수 없습니다: {source_path}")

    source_ext = normalize_ext(source_path.name)
    target_ext = target_ext.lower().lstrip(".")

    if source_ext == target_ext:
        raise ValueError("원본과 같은 형식으로는 변환할 수 없습니다.")

    converter = find_converter(source_ext, target_ext)
    if converter is None:
        raise ValueError(f"{source_ext} → {target_ext} 변환은 아직 지원하지 않습니다.")

    if output_path is None:
        output_path = source_path.with_name(f"{source_path.stem}.{target_ext}")
    else:
        output_path = Path(output_path)
        if output_path.is_dir():
            output_path = output_path / f"{source_path.stem}.{target_ext}"

    output_path.parent.mkdir(parents=True, exist_ok=True)
    converter.convert(source_path, output_path, source_ext, target_ext)
    return output_path


def run_conversion(upload_path: Path, original_name: str, target_ext: str) -> Path:
    job_id = uuid.uuid4().hex[:12]
    target_ext = target_ext.lower().lstrip(".")
    output_path = OUTPUT_DIR / f"{job_id}.{target_ext}"
    return convert_file(upload_path, target_ext, output_path)
