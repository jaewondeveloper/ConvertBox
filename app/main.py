from pathlib import Path

from fastapi import BackgroundTasks, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.config import MAX_UPLOAD_BYTES, STATIC_DIR, UPLOAD_DIR
from app.registry import all_format_pairs, normalize_ext, targets_for_source
from app.services.conversion import run_conversion

app = FastAPI(title="File Converter", version="0.1.0")

if STATIC_DIR.is_dir():
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/")
async def index():
    index_file = STATIC_DIR / "index.html"
    if index_file.is_file():
        return FileResponse(index_file)
    return {"message": "File Converter API — see /api/formats"}


@app.get("/api/formats")
async def list_formats():
    return {"pairs": all_format_pairs()}


@app.get("/api/targets/{source_ext}")
async def list_targets(source_ext: str):
    ext = normalize_ext(f"file.{source_ext}")
    return {"source": ext, "targets": targets_for_source(ext)}


def _remove_file(path: Path) -> None:
    if path.exists():
        path.unlink()


@app.post("/api/convert")
async def convert_file(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    target_format: str = Form(...),
):
    if not file.filename:
        raise HTTPException(400, "파일 이름이 없습니다.")

    data = await file.read()
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(413, f"파일 크기는 {MAX_UPLOAD_BYTES // (1024 * 1024)}MB 이하여야 합니다.")
    if not data:
        raise HTTPException(400, "빈 파일입니다.")

    upload_path = UPLOAD_DIR / file.filename
    upload_path.write_bytes(data)

    try:
        output_path = run_conversion(upload_path, file.filename, target_format)
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(503, str(exc)) from exc
    finally:
        if upload_path.exists():
            upload_path.unlink()

    background_tasks.add_task(_remove_file, output_path)
    stem = Path(file.filename).stem
    download_name = f"{stem}.{target_format.lower().lstrip('.')}"
    return FileResponse(
        path=output_path,
        filename=download_name,
        media_type="application/octet-stream",
    )
