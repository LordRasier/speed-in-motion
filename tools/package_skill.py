"""Build the standalone skill from an explicit list of runtime resources."""
import argparse
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills/speed-in-motion"


MANIFEST = (
    "SKILL.md", "LICENSE", "agents/openai.yaml",
    "references/body.md", "references/camera.md", "references/chase.md",
    "references/combined.md", "references/dash.md", "references/effects.md",
    "references/execution.md", "references/impact.md", "references/side.md",
    "references/study.md", "references/world.md",
)


def package(destination):
    actual = {p.relative_to(SKILL).as_posix() for p in SKILL.rglob("*") if p.is_file()}
    if actual != set(MANIFEST):
        missing = sorted(set(MANIFEST) - actual)
        extra = sorted(actual - set(MANIFEST))
        raise SystemExit(f"Check skill manifest. Missing {missing}, unexpected {extra}")
    paths = [SKILL / name for name in MANIFEST]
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
