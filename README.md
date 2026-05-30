# File Converter

브라우저에서 파일을 업로드하고 다른 형식으로 변환해 다운로드하는 웹 서비스입니다.

## 지원 범위 (MVP)

| 카테고리 | 형식 | 비고 |
|---------|------|------|
| 이미지 | PNG, JPG, WebP, GIF, BMP, TIFF, ICO | Pillow |
| 데이터 | CSV, TSV, JSON, XLSX, Parquet | pandas |
| PDF | 이미지→PDF, PDF→TXT | img2pdf, pypdf |
| 미디어 | MP3, MP4, WAV, WebM, MKV 등 | **FFmpeg** 필요 |

Word/PPT/HWP 등 **오피스 문서**는 LibreOffice 등 별도 엔진이 필요해 아직 포함하지 않았습니다. 변환기를 `app/converters/`에 추가하는 방식으로 확장할 수 있습니다.

## 웹 (서버 없음)

**`static\index.html`** 을 더블클릭하거나, 프로젝트 루트의 **`ConvertBox.bat`** 을 실행합니다.

```cmd
%USERPROFILE%\file-converter\ConvertBox.bat
```

별도 서버·설치 없이 브라우저에서 바로 열립니다. (PDF 변환 시 인터넷으로 jsPDF/pdf.js CDN 로드)

`open-local.cmd` 는 ES 모듈 테스트용으로만 필요할 때 사용하면 됩니다.

- **브라우저**: 이미지, CSV/JSON/TSV, 이미지→PDF, PDF→TXT
- **CLI** (`convertbox.cmd`): FFmpeg 미디어, Excel, 전체 형식

PDF 변환 시 최초 1회 CDN(jsPDF/pdf.js) 로드가 필요할 수 있습니다.

## 웹 (선택 · FastAPI 서버)

서버 API가 필요할 때만 실행합니다.

```powershell
cd $HOME\file-converter
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

http://127.0.0.1:8000 — 현재 기본 UI는 로컬(서버 없음) 모드입니다.

## CLI (CMD / PowerShell)

웹과 동일한 변환 엔진을 터미널에서 사용합니다.

```cmd
cd %USERPROFILE%\file-converter
convertbox.cmd convert C:\path\photo.png -t webp
convertbox.cmd convert photo.png -t pdf -o C:\out\result.pdf
convertbox.cmd targets png
convertbox.cmd formats
```

가상환경이 활성화된 경우:

```powershell
python -m app.cli convert .\sample.png -t webp
python -m app.cli --help
```

| 명령 | 설명 |
|------|------|
| `convert <파일> -t <형식>` | 파일 변환 (`-o`로 출력 경로 지정) |
| `targets <확장자>` | 해당 형식에서 변환 가능한 대상 목록 |
| `formats` | 지원하는 모든 변환 쌍 출력 |

### FFmpeg (오디오/비디오)

[FFmpeg](https://ffmpeg.org/download.html) 설치 후 `ffmpeg`가 PATH에 있어야 합니다.

```powershell
ffmpeg -version
```

## API

- `GET /api/formats` — 지원하는 (from → to) 목록
- `GET /api/targets/{ext}` — 특정 확장자에서 변환 가능한 대상
- `POST /api/convert` — `multipart/form-data`: `file`, `target_format`

## 새 변환기 추가

1. `app/converters/base.py`를 상속하는 클래스 작성
2. `pairs()`와 `convert()` 구현
3. `app/converters/__init__.py`의 `ALL_CONVERTERS`에 등록

## 다음 단계 아이디어

- Docker + LibreOffice로 DOCX/PPTX/PDF 변환
- Celery + Redis로 대용량 비동기 작업
- 사용자 인증, 변환 이력, 요금제
