"""Shared file and typeface handling for standalone Blender builds."""
import argparse
import os
from pathlib import Path
import sys

import bpy


def output_path():
    if not bpy.app.background or bpy.data.filepath or bpy.data.is_dirty:
        raise RuntimeError("Start Blender in the background with --factory-startup and no input file.")
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    path = args.output.expanduser().resolve()
    if path.suffix.lower() != ".blend" or path.exists():
        raise FileExistsError("Choose a new .blend output path")
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


def load_fonts():
    """Convert labels using the original Windows faces where available."""
    fonts, external = [], []
    windows = os.environ.get("WINDIR")
    for name in ("arialbd.ttf", "consolab.ttf"):
        path = Path(windows) / "Fonts" / name if windows else None
        if path and path.is_file() and not os.environ.get("BLENDER_BUILTIN_FONTS"):
            external.append(bpy.data.fonts.load(str(path)))
            fonts.append(external[-1])
        else:
            fonts.append(None)
    return fonts, external
