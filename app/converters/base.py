from abc import ABC, abstractmethod
from pathlib import Path


class BaseConverter(ABC):
    """One converter handles a family of formats (image, media, etc.)."""

    @abstractmethod
    def pairs(self) -> set[tuple[str, str]]:
        """Supported (source_ext, target_ext) without leading dot, lowercase."""

    @abstractmethod
    def convert(self, source: Path, target: Path, source_ext: str, target_ext: str) -> None:
        ...

    def supports(self, source_ext: str, target_ext: str) -> bool:
        return (source_ext.lower(), target_ext.lower()) in self.pairs()
