"""Draws the linen, the four striped fabrics and the music loop from scratch.

Run: python3 tools/make_assets.py   (needs numpy, Pillow, ffmpeg)
"""
import subprocess, wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "site"
rng = np.random.default_rng(27)


def smooth_wrap(a, n, axis):
    """Moving average that wraps, so tiles stay seamless."""
    out = np.zeros_like(a)
    for i in range(n):
        out += np.roll(a, i - n // 2, axis)
    return out / n


def unit(a):
    return (a - a.mean()) / a.std()


def weave(h, w, slub=60):
    """Threads both ways, each with its own thickness and slow drift."""
    noise = lambda: rng.normal(size=(h, w)).astype(np.float32)
    warp = unit(smooth_wrap(noise(), slub, 0))
    weft = unit(smooth_wrap(noise(), slub, 1))
    broad = unit(smooth_wrap(smooth_wrap(noise(), slub * 2, 0), 5, 1)) + unit(
        smooth_wrap(smooth_wrap(noise(), slub * 2, 1), 5, 0))
    return warp, weft, broad, unit(noise())


def linen():
    n = 520
    warp, weft, broad, grain = weave(n, n, 34)
    v = 208 + 10 * warp + 10 * weft + 6 * broad + 7 * grain
    im = Image.fromarray(np.clip(v, 0, 255).astype(np.uint8))
    im.save(OUT / "img/linen.jpg", quality=84)


def stripes(name, a, b, count, share=0.5):
    w, h = 900, 1600
    warp, weft, broad, grain = weave(h, w, 40)
    x = np.arange(w) * count / w % 1
    edge = np.clip((share / 2 - np.abs(x - 0.5)) * w / count / 2 + 0.5, 0, 1)[None, :, None]
    base = np.array(a) * edge + np.array(b) * (1 - edge)
    tex = (2.6 * warp + 1.7 * weft + 0.8 * broad + 3 * grain)[..., None]
    im = Image.fromarray(np.clip(base + tex, 0, 255).astype(np.uint8))
    im.filter(ImageFilter.GaussianBlur(0.6)).resize((600, 1067), Image.LANCZOS).save(
        OUT / f"img/fabric-{name}.jpg", quality=80)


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


linen()
stripes("butter", (242, 211, 107), (250, 240, 186), 11)
stripes("green", (58, 84, 60), (80, 116, 88), 16)
stripes("blue", (172, 201, 236), (243, 246, 246), 12)
stripes("rose", (209, 143, 145), (229, 175, 175), 13)
music()
