"""Time the spoken paragraphs with the macOS Samantha voice, excluding cues and sources."""

import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory


def main():
    notes = (Path(__file__).resolve().parents[1] / "speaker-notes.md").read_text()
    total = 0
    budget = 0
    print("Slide  Words  Slot (s)  Speech (s)  Remaining (s)")
    with TemporaryDirectory() as work:
        audio = Path(work) / "voice.aiff"
        for number, block in enumerate(notes.split("\n## ")[1:], 1):
            target = int(re.search(r"· (\d+) seconds", block)[1])
            script = block.split("seconds**")[1].split("\n*")[0].strip()
            subprocess.run(
                ["say", "-v", "Samantha", "-r", "133", "-o", str(audio), script],
                check=True,
            )
            info = subprocess.check_output(["afinfo", str(audio)], text=True)
            seconds = float(re.search(r"estimated duration: ([.0-9]+)", info)[1])
            print(
                f"{number:5} {len(script.split()):6} {target:9} {seconds:11.1f} {target - seconds:14.1f}"
            )
            budget += target
            total += seconds
    print(f"Speech {total:.1f} s, visual cues {budget - total:.1f} s, total {budget} s")


if __name__ == "__main__":
    main()
