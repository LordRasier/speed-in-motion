"""Decode and verify the publication media without a browser or an external service."""
from pathlib import Path
from fractions import Fraction
import json
import subprocess

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "media"


def stream(path):
    values = subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries',
        'stream=codec_name,r_frame_rate,nb_frames,width,height,duration',
        '-of', 'json', path
    ])
    video, = json.loads(values)['streams']
    return video


def check(video, preview, size, seconds):
    meta = stream(video)
    assert meta['codec_name'] == 'h264' and Fraction(meta['r_frame_rate']) == 60, video
    assert (meta['width'], meta['height']) == size, video
    assert int(meta['nb_frames']) == seconds * 60, video
    assert abs(float(meta['duration']) - seconds) < .001, video
    gif = stream(preview)
    assert gif['codec_name'] == 'gif', preview
    assert int(gif['nb_frames']) == seconds * (15 if seconds == 9 else 20), preview
    assert abs(float(gif['duration']) - seconds) < .04, preview
    for path in (video, preview):
        subprocess.run(['ffmpeg','-v','error','-xerror','-threads','3','-i',path,
                        '-f','null','-'], check=True)
    print('PASS', video.name, meta['nb_frames'], 'frames', preview.name, flush=True)


if __name__ == '__main__':
    check(MEDIA/'Switchback.mp4', MEDIA/'switchback-preview.gif', (1600, 900), 9)
    clips = sorted((MEDIA/'clips').glob('*.mp4'))
    assert len(clips) == 22
    for path in clips:
        pair = path.stem.startswith(('combined-', '01B-'))
        folder = MEDIA if pair else MEDIA/'gallery'
        name = path.stem.removeprefix('01B-')+'.gif'
        check(path, folder/name, (1728, 534) if pair else (768, 480), 4)
    print('PASS 23 complete MP4 and GIF decodes, 5,820 encoded video frames')
