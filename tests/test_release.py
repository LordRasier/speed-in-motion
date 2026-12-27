"""Check the public guide, the offline lab and the standalone skill archive."""
import io
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills/speed-in-motion"
COUNT = 19
FEATURES = {"media/impact-absorption.gif", "media/combined-2d.gif", "media/combined-3d.gif"}


def read(path):
    return path.read_text(encoding="utf-8")


class ReleaseTests(unittest.TestCase):
    def test_guides_and_recipes(self):
        guide = read(ROOT / "README.md")
        self.assertIn(f"~/.codex/skills/{SKILL.name}/SKILL.md", guide)
        self.assertIn("(demo/index.html)", guide)
        self.assertIn("(tests/README.md)", guide)
        self.assertIn("(demo/README.md)", guide)
        links = re.findall(r"references/[\w-]+\.md#(\d\d)-", guide)
        self.assertEqual(set(map(int, links)), set(range(1, COUNT + 1)))
        for doc in [ROOT / "README.md", ROOT / "tests/README.md", ROOT / "demo/README.md", *SKILL.rglob("*.md")]:
            for link in re.findall(r"\]\(([^)]+)\)", read(doc)):
                if link.startswith(("https://", "http://")):
                    continue
                path, _, anchor = link.partition("#")
                target = (doc.parent / path).resolve() if path else doc
                base = SKILL if doc.is_relative_to(SKILL) else ROOT
                self.assertTrue(target.is_relative_to(base) and target.exists(), (doc, link))
                if anchor:
                    headings = re.findall(r"^#+ (.+)$", read(target), re.M)
                    slugs = [re.sub(r"[^\w -]", "", h.lower()).replace(" ", "-") for h in headings]
                    self.assertIn(anchor, slugs, link)

    def test_animated_gallery(self):
        images = re.findall(r"!\[([^]]+)\]\((media/[^)]+\.gif)\)", read(ROOT / "README.md"))
        paths = {p for _, p in images}
        self.assertEqual(len(paths), COUNT + len(FEATURES))
        self.assertEqual(len(paths), len(images))
        self.assertTrue(FEATURES <= paths)
        ids = sorted(int(Path(p).name[:2]) for p in paths - FEATURES)
        self.assertEqual(ids, list(range(1, COUNT + 1)))
        for description, path in images:
            self.assertGreater(len(description.strip()), 15)
            data = (ROOT / path).read_bytes()
            self.assertTrue(data.startswith(b"GIF89a") and b"NETSCAPE2.0" in data, path)
            self.assertGreater(data.count(b"\x21\xf9\x04"), 1, path)

    def test_visual_boundary(self):
        body = read(SKILL / "references/body.md")
        self.assertIn("01B Impact Absorption", body)
        self.assertIn("movement-physics", body)
        self.assertIn("04 Lateral Drift", body)
        skid = body.split("## 08 Momentum & skidding")[1]
        self.assertNotIn("b*dt", skid)
        self.assertIn("stopping distance", skid)
        self.assertIn("01B", read(SKILL / "SKILL.md"))
        self.assertTrue((ROOT / "tools/blender/impact/build.py").is_file())

    def test_offline_demo(self):
        html = read(ROOT / "demo/index.html")
        self.assertIn("Slipstream", html)
        self.assertTrue("Three.js" in html and "Permission is hereby granted" in html)
        self.assertFalse("/*BUNDLE*/" in html)
        self.assertIsNone(re.search(r"<script\b[^>]*\bsrc\s*=", html, re.I))

    def test_blender_sources(self):
        self.assertTrue((ROOT / "tests/run_blender.py").is_file())
        for study in ("side", "combined"):
            builder = ROOT / "tools/blender" / study / "build.py"
            self.assertTrue(builder.is_file(), study)
            self.assertTrue((ROOT / f"tests/blender/verify_{study}.py").is_file())
            self.assertNotIn("C:/Windows", read(builder))

    def test_standalone_archive(self):
        expected = {p.relative_to(SKILL.parent).as_posix(): p for p in SKILL.rglob("*") if p.is_file()}
        self.assertEqual(len(expected), 10)
        self.assertTrue(all(p.suffix in {".md", ".yaml"} or p.name == "LICENSE" for p in expected.values()))
        with tempfile.TemporaryDirectory() as work:
            target = Path(work) / "install.zip"

            def package():
                subprocess.run([sys.executable, ROOT / "tools/package_skill.py", target], check=True)
                return target.read_bytes()

            first = package()
            self.assertTrue(first == package(), "Repeated packages differ")
            with ZipFile(io.BytesIO(first)) as archive:
                self.assertEqual(sorted(archive.namelist()), sorted(expected))
                for name, path in expected.items():
                    self.assertTrue(archive.read(name) == path.read_bytes(), name)


if __name__ == "__main__":
    unittest.main()
