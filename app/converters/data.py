from pathlib import Path

import pandas as pd

from app.converters.base import BaseConverter

_DATA_EXTS = {"csv", "json", "xlsx", "tsv", "parquet"}


def _data_pairs() -> set[tuple[str, str]]:
    pairs: set[tuple[str, str]] = set()
    for src in _DATA_EXTS:
        for dst in _DATA_EXTS:
            if src != dst:
                pairs.add((src, dst))
    return pairs


class DataConverter(BaseConverter):
    def pairs(self) -> set[tuple[str, str]]:
        return _data_pairs()

    def convert(self, source: Path, target: Path, source_ext: str, target_ext: str) -> None:
        df = _read(source, source_ext)
        _write(df, target, target_ext)


def _read(path: Path, ext: str) -> pd.DataFrame:
    ext = ext.lower()
    if ext == "csv":
        return pd.read_csv(path)
    if ext == "tsv":
        return pd.read_csv(path, sep="\t")
    if ext == "json":
        return pd.read_json(path)
    if ext == "xlsx":
        return pd.read_excel(path)
    if ext == "parquet":
        return pd.read_parquet(path)
    raise ValueError(f"Unsupported data input: {ext}")


def _write(df: pd.DataFrame, path: Path, ext: str) -> None:
    ext = ext.lower()
    if ext == "csv":
        df.to_csv(path, index=False)
    elif ext == "tsv":
        df.to_csv(path, sep="\t", index=False)
    elif ext == "json":
        df.to_json(path, orient="records", force_ascii=False, indent=2)
    elif ext == "xlsx":
        df.to_excel(path, index=False)
    elif ext == "parquet":
        df.to_parquet(path, index=False)
    else:
        raise ValueError(f"Unsupported data output: {ext}")
