from app.converters.base import BaseConverter
from app.converters.data import DataConverter
from app.converters.ffmpeg_media import FFmpegMediaConverter
from app.converters.image import ImageConverter
from app.converters.pdf_tools import PdfConverter

ALL_CONVERTERS: list[BaseConverter] = [
    ImageConverter(),
    DataConverter(),
    PdfConverter(),
    FFmpegMediaConverter(),
]
