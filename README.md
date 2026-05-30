# ConvertBox 

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)
[![Copyright](https://img.shields.io/badge/Copyright-%C2%A9%202026%20jaewondeveloper-2563eb?style=flat-square)](https://github.com/jaewondeveloper)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/downloads/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES5%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](static/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](static/index.html)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)](static/style.css)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115%2B-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Pillow](https://img.shields.io/badge/Pillow-11.0%2B-324192?style=flat-square)](https://python-pillow.org/)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20Web-lightgrey?style=flat-square&logo=windows)](https://github.com/jaewondeveloper/ConvertBox)

브라우저·CLI에서 파일 형식을 변환하는 도구입니다. 웹 UI는 **서버 없이** `index.html`만 열어도 동작합니다.

**Repository:** https://github.com/jaewondeveloper/ConvertBox

## License

이 프로젝트는 [MIT License](LICENSE) 하에 배포됩니다.  
Copyright © 2026 [jaewondeveloper](https://github.com/jaewondeveloper)

## 지원 범위

| 카테고리 | 형식 | 비고 |
|---------|------|------|
| 이미지 | PNG, JPG, WebP, GIF, BMP, TIFF, ICO | Pillow |
| 데이터 | CSV, TSV, JSON, XLSX, Parquet | pandas |
| PDF | 이미지→PDF, PDF→TXT | img2pdf, pypdf |
| 미디어 | MP3, MP4, WAV, WebM, MKV 등 | **FFmpeg** 필요 |

Word/PPT/HWP 등 오피스 문서는 LibreOffice 등 별도 엔진이 필요해 아직 포함하지 않습니다.

## 웹 (서버 없음)

`static\index.html` 더블클릭 또는 `ConvertBox.bat` 실행.

```cmd
git clone https://github.com/jaewondeveloper/ConvertBox.git
cd ConvertBox
ConvertBox.bat
```

- 파일은 PC에서만 처리되며 업로드되지 않습니다.
- PDF 변환 시 jsPDF / pdf.js CDN 로드가 필요할 수 있습니다.

| 환경 | 지원 |
|------|------|
| **브라우저** | 이미지, CSV/JSON/TSV, 이미지→PDF, PDF→TXT |
| **CLI** | FFmpeg 미디어, Excel, 전체 형식 |

## CLI (CMD)

```cmd
git clone https://github.com/jaewondeveloper/ConvertBox.git
cd ConvertBox
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt

convertbox.cmd convert photo.png -t webp
convertbox.cmd convert photo.png -t pdf -o result.pdf
convertbox.cmd targets png
convertbox.cmd formats
```

| 명령 | 설명 |
|------|------|
| `convert <파일> -t <형식>` | 파일 변환 (`-o` 출력 경로) |
| `targets <확장자>` | 변환 가능한 대상 목록 |
| `formats` | 지원 변환 쌍 전체 |

### FFmpeg (오디오/비디오)

[FFmpeg](https://ffmpeg.org/download.html) 설치 후 `ffmpeg`가 PATH에 있어야 합니다.

## 웹 API (선택)

```powershell
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- `GET /api/formats` — 지원 (from → to) 목록
- `GET /api/targets/{ext}` — 변환 가능 대상
- `POST /api/convert` — `file`, `target_format`

## 새 변환기 추가

1. `app/converters/base.py` 상속
2. `pairs()`, `convert()` 구현
3. `app/converters/__init__.py`의 `ALL_CONVERTERS`에 등록
