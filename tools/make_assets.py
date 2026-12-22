"""Writes the music loop from scratch.

Run: python3 tools/make_assets.py   (needs numpy, ffmpeg)
"""
import subprocess, wave
from pathlib import Path
import numpy as np

OUT = Path(__file__).resolve().parent.parent / "site"
rng = np.random.default_rng(27)


def music():
    """A slow plucked waltz in G, 16 bars, written for this site."""
    sr, beat, bars = 44100, 0.62, 16
    n = int(sr * beat * 3 * bars)
    buf = np.zeros(n + sr * 5)

    def pluck(f, t, gain, dur=3.2):
        m = int(sr * dur)
        s = np.arange(m) / sr
        tone = sum(np.sin(2 * np.pi * f * k * s * (1 + 0.0002 * k * k)) * a * np.exp(-s * d)
                   for k, a, d in ((1, 1, 1.7), (2, .42, 2.8), (3, .2, 4.2), (4, .1, 6), (5, .05, 8)))
        i = int(sr * t)
        buf[i:i + m] += gain * tone * np.minimum(1, s / 0.006) * np.minimum(1, (dur - s) / 0.2)

    hz = lambda midi: 440 * 2 ** ((midi - 69) / 12)
    chords = [(43, 59, 62), (40, 55, 59), (48, 60, 64), (50, 57, 62)] * 2 + \
             [(48, 60, 64), (47, 59, 62), (45, 57, 60), (50, 57, 62)] + \
             [(43, 59, 62), (48, 60, 64), (50, 57, 60), (43, 55, 59)]
    tune = [(74, 2), (71, 1), (67, 3), (72, 1), (71, 1), (67, 1), (69, 3),
            (74, 2), (76, 1), (79, 3), (76, 1), (74, 1), (72, 1), (74, 3),
            (76, 2), (72, 1), (74, 2), (71, 1), (72, 1), (71, 1), (69, 1), (66, 3),
            (67, 2), (71, 1), (76, 2), (72, 1), (69, 1), (71, 1), (66, 1), (67, 3)]
    for i, (bass, lo, hi) in enumerate(chords):
        t = i * 3 * beat
        pluck(hz(bass), t, .30)
        pluck(hz(lo), t + beat, .13); pluck(hz(hi), t + beat + .02, .13)
        pluck(hz(lo), t + 2 * beat, .10); pluck(hz(hi), t + 2 * beat + .02, .10)
    t = 0
    for note, length in tune:
        pluck(hz(note), t + rng.uniform(0, .012), .27)
        t += length * beat
    assert abs(t - bars * 3 * beat) < 1e-6
    wet = np.zeros_like(buf)
    for d, g in ((.043, .3), (.071, .25), (.113, .2), (.181, .15), (.29, .1), (.41, .07)):
        k = int(sr * d)
        wet[k:] += g * buf[:-k]
    buf += wet
    loop = buf[:n]
    loop[:len(buf) - n] += buf[n:]          # the tail rings over the loop point
    loop = loop / np.abs(loop).max() * .7
    p = Path("/tmp/loop.wav")
    with wave.open(str(p), "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr)
        f.writeframes((loop * 32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", p, "-b:a", "96k",
                    OUT / "audio/music.mp3"], check=True)


music()
