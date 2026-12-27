"""Build the standalone skill from an explicit list of runtime resources."""
import argparse
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills/speed-in-motion"


def package(destination):
    paths = [SKILL / name for name in ("SKILL.md", "LICENSE", "agents/openai.yaml")]
    paths.extend(sorted((SKILL / "references").glob("*.md")))
    contents = [(p.relative_to(SKILL.parent).as_posix(), p.read_bytes()) for p in paths]
    destination.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(destination, mode="w") as archive:
        for name, data in contents:
            entry = ZipInfo(name)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            entry.compress_type = ZIP_DEFLATED
            archive.writestr(entry, data)
    print(f"Packaged {len(contents)} files in {destination}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, nargs="?", default=ROOT / "dist/speed-in-motion.zip")
    package(parser.parse_args().destination)
