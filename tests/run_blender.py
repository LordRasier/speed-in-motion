"""Build editable files in a scratch folder and check each in a separate session."""
import os
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
BLENDER = [os.environ.get("BLENDER_BIN", "blender"), "--background", "--factory-startup",
           "-noaudio", "--python-exit-code", "1"]
STUDIES = {'side': 'Speed-in-Motion.blend', 'combined': 'Combined-2D-3D.blend'}


def main():
    with tempfile.TemporaryDirectory(prefix="animation-check-") as temp:
        folder = Path(temp)
        for study, name in STUDIES.items():
            dest = folder / name
            builder = ROOT / "tools/blender" / study / "build.py"
            verifier = ROOT / "tests/blender" / f"verify_{study}.py"
            build = [*BLENDER, "--python", builder, "--", "--output", dest]
            subprocess.run(build, cwd=folder, check=True)
            pilot = ROOT / "tests/blender/check_pilot.py"
            subprocess.run([*BLENDER, dest, "--python", verifier, "--python", pilot],
                           cwd=folder, check=True)
            if study == next(iter(STUDIES)):
                original = dest.read_bytes()
                repeat = subprocess.run(build, cwd=folder, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
                if repeat.returncode == 0 or b"Choose a new .blend" not in repeat.stdout or dest.read_bytes() != original:
                    raise AssertionError("Expected the builder to protect the existing file")
                print("PASS existing file protected")


if __name__ == "__main__":
    subprocess.run([sys.executable, ROOT / "tests/blender/check_motion.py"], check=True)
    main()
