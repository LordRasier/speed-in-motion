"""Generate looping README previews from final 60 fps masters using local FFmpeg."""
import argparse
from pathlib import Path
import subprocess

MEDIA = Path(__file__).resolve().parents[1] / 'media'


def preview(source, target, width, rate, *, cover=False):
    # Keep the large cover crisp without adding dither noise to moving scenery.
    palette = 'reserve_transparent=1:max_colors=112' if cover else 'reserve_transparent=0'
    dither = 'none' if cover else 'bayer:bayer_scale=4'
    filters = (
        f'fps={rate},scale={width}:-1:flags=lanczos,split[a][b];'
        f'[a]palettegen=stats_mode=full:{palette}[p];'
        f'[b][p]paletteuse=dither={dither}:diff_mode=rectangle'
    )
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-threads', '3', '-i', source,
                    '-filter_complex_threads', '2', '-filter_complex', filters,
                    '-loop', '0', target], check=True)
    print(target.name, target.stat().st_size, flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('group', choices=('run','pairs','single','all'), default='all', nargs='?')
    group = parser.parse_args().group
    if group in ('run','all'):
        preview(MEDIA/'Switchback.mp4', MEDIA/'switchback-preview.gif', 784, 15, cover=True)
    if group in ('pairs','all'):
        for name in ('combined-2d','combined-3d','01B-impact-absorption'):
            preview(MEDIA/'clips'/(name+'.mp4'), MEDIA/(name.removeprefix('01B-')+'.gif'), 880, 20)
    if group in ('single','all'):
        paths = sorted(p for p in (MEDIA/'clips').glob('*.mp4') if p.stem[:2].isdigit() and p.stem[2]=='-')
        if len(paths) != 19:
            raise ValueError('Render all 19 studies before generating the gallery.')
        for source in paths:
            preview(source, MEDIA/'gallery'/(source.stem+'.gif'), 420, 20)


if __name__ == '__main__':
    main()
