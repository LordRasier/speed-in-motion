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
FEATURES = {"media/impact-absorption.gif", "media/combined-2d.gif", "media/combined-3d.gif",
            "media/switchback-preview.gif"}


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
        for doc in [ROOT / "README.md", ROOT / "tests/README.md", ROOT / "demo/README.md",
                    ROOT / "film/README.md", ROOT / "AGENTS.md", ROOT / "CHANGELOG.md", *SKILL.rglob("*.md")]:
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

    def test_readme_opening(self):
        guide = read(ROOT / "README.md")
        opening = guide.split("\n## ", 1)[0]
        self.assertIn("[1.0.0](CHANGELOG.md)", opening)
        self.assertIn("](#install)", opening)
        self.assertIn("](#interactive-demo)", opening)
        self.assertIn("](media/switchback-preview.gif)](media/Switchback.mp4)", opening)
        preview = (ROOT / "media/switchback-preview.gif").read_bytes()
        self.assertGreaterEqual(int.from_bytes(preview[6:8], "little"), 760)
        self.assertLess(len(preview), 10_000_000)

    def test_film_links(self):
        readme = read(ROOT / "README.md")
        self.assertIn("](media/Switchback.mp4)", readme)
        self.assertIn("](media/player-reference.png)", readme)
        clips = set(re.findall(r"\]\((media/clips/[^)]+\.mp4)\)", readme))
        self.assertEqual(len(clips), COUNT+3)
        self.assertEqual(clips, {p.relative_to(ROOT).as_posix() for p in (ROOT / "media/clips").glob("*.mp4")})
        for path in clips | {"media/Switchback.mp4"}:
            with (ROOT / path).open("rb") as fp:
                self.assertEqual(fp.read(8)[4:8], b"ftyp", path)
        self.assertIn("film/player.json", read(ROOT / "AGENTS.md"))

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

    def test_stable_version(self):
        self.assertRegex(read(SKILL / "SKILL.md"), r'(?m)^  version: "1\.0\.0"$')
        self.assertIn("1.0.0", read(ROOT / "README.md"))

    def test_manifest_guards(self):
        import shutil
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            tools = root / "tools"
            tools.mkdir()
            script = tools / "package_skill.py"
            shutil.copyfile(ROOT / "tools" / script.name, script)
            runtime = root / "skills" / SKILL.name
            shutil.copytree(SKILL, runtime)
            unexpected = runtime / "references" / "draft.md"
            unexpected.write_text("Private draft", encoding="utf-8")
            dest = root / "skill.zip"
            for issue in ("extra", "missing"):
                with self.subTest(issue=issue):
                    if issue == "missing":
                        unexpected.unlink()
                        (runtime / "references" / "body.md").unlink()
                    run = subprocess.run([sys.executable, script, dest], capture_output=True)
                    self.assertNotEqual(run.returncode, 0)
                    self.assertFalse(dest.exists())

    def test_standalone_archive(self):
        expected = {p.relative_to(SKILL.parent).as_posix(): p for p in SKILL.rglob("*") if p.is_file()}
        self.assertEqual(set(expected), {
            "speed-in-motion/" + name for name in (
                "SKILL.md", "LICENSE", "agents/openai.yaml",
                "references/body.md", "references/camera.md", "references/chase.md",
                "references/combined.md", "references/dash.md", "references/effects.md",
                "references/execution.md", "references/impact.md", "references/side.md",
                "references/study.md", "references/world.md",
            )
        })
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
