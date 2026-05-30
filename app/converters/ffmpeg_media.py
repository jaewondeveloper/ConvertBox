import shutil
import subprocess
from pathlib import Path

from app.converters.base import BaseConverter

_AUDIO = {"mp3", "wav", "flac", "aac", "ogg", "m4a", "wma"}
_VIDEO = {"mp4", "webm", "mkv", "avi", "mov", "wmv", "flv"}
_MEDIA = _AUDIO | _VIDEO


def _media_pairs() -> set[tuple[str, str]]:
    pairs: set[tuple[str, str]] = set()
    for src in _MEDIA:
        for dst in _MEDIA:
            if src != dst:
                pairs.add((src, dst))
    return pairs


class FFmpegMediaConverter(BaseConverter):
    def pairs(self) -> set[tuple[str, str]]:
        return _media_pairs()

    def convert(self, source: Path, target: Path, source_ext: str, target_ext: str) -> None:
        ffmpeg = shutil.which("ffmpeg")
        if not ffmpeg:
            raise RuntimeError(
                "FFmpeg가 설치되어 있지 않습니다. "
                "https://ffmpeg.org/download.html 에서 설치한 뒤 PATH에 추가해 주세요."
            )

        cmd = [ffmpeg, "-y", "-i", str(source)]
        if target_ext.lower() in _AUDIO:
            cmd.append("-vn")
        cmd.append(str(target))

        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            creationflags=subprocess.CREATE_NO_WINDOW if hasattr(subprocess, "CREATE_NO_WINDOW") else 0,
        )
        if result.returncode != 0:
            raise RuntimeError(result.stderr.strip() or "FFmpeg conversion failed")
