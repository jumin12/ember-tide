"""Bake seamless albedo and normal/roughness maps for Valenne's four stones."""

from pathlib import Path

import numpy as np
from PIL import Image


SIZE = 1024
OUTPUT = Path(__file__).resolve().parents[1] / 'assets/traversal-river-stone'
U, V = np.meshgrid(*(np.arange(SIZE, dtype=np.float32) / SIZE,) * 2)


def mix(a, b, t):
    return a + (b - a) * t


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(rng, width, height=None):
    height = height or width
    grid = rng.random((height, width), dtype=np.float32)
    x, y = U * width, V * height
    i, j = x.astype(np.int32), y.astype(np.int32)
    dx, dy = smooth(0, 1, x-i), smooth(0, 1, y-j)
    right, down = (i+1) % width, (j+1) % height
    return mix(mix(grid[j, i], grid[j, right], dx), mix(grid[down, i], grid[down, right], dx), dy)


def grains(rng, frequency, distortion=.12):
    sites = rng.random((frequency, frequency, 3), dtype=np.float32)
    x = np.mod(U * frequency + (noise(rng, frequency*2) - .5) * distortion, frequency)
    y = np.mod(V * frequency + (noise(rng, frequency*2) - .5) * distortion, frequency)
    i, j = x.astype(np.int32), y.astype(np.int32)
    near = np.full_like(U, np.inf)
    next_near = near.copy()
    mineral = np.zeros_like(U)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            site = sites[(j+dy) % frequency, (i+dx) % frequency]
            distance = (x-i-dx-site[..., 0])**2 + (y-j-dy-site[..., 1])**2
            wins = distance < near
            mineral = np.where(wins, site[..., 2], mineral)
            next_near = np.where(wins, near, np.minimum(distance, next_near))
            near = np.minimum(near, distance)
    return mineral, np.sqrt(near), np.sqrt(next_near) - np.sqrt(near)


def color(a, b, t):
    return mix(np.asarray(a, np.float32), np.asarray(b, np.float32), t[..., None])


def bake(kind, seed):
    rng = np.random.default_rng(seed)
    patch = noise(rng, 6) * .62 + noise(rng, 15) * .38
    flaw = noise(rng, 47)
    grit = noise(rng, 139)
    fine = noise(rng, 284)

    if kind == 'granite':
        crystal, _, gap = grains(rng, 36, .45)
        chips, _, microgap = grains(rng, 72, .32)
        joint = (1 - smooth(.017, .16, gap + flaw * .11)) * smooth(.3, .72, patch)
        feldspar = .38 * crystal + .27 * chips + .20 * patch + .15 * flaw
        albedo = color([66, 63, 61], [167, 151, 134], feldspar)
        quartz = smooth(.72, .96, crystal) * smooth(.42, .78, flaw)
        mica = (1 - smooth(.05, .30, chips)) * smooth(.54, .82, grit) * .30
        albedo += quartz[..., None] * [41, 41, 39]
        albedo *= (1 - .23 * joint - mica)[..., None]
        height = .28 * feldspar - .19 * joint - .046*(1-smooth(.01,.12,microgap)) + .26 * flaw + .13 * grit
    elif kind == 'slate':
        ribbon = V * 10 + U * 2 + (noise(rng, 6, 12) - .5) * .66 + (noise(rng, 17, 12) - .5) * .23
        section = np.mod(ribbon, 1.)
        bedding = smooth(.21, .80, noise(rng, 7, 8) * .58 + noise(rng, 19, 8)*.42)
        seam = smooth(.79, .89, section) * (1 - smooth(.95, .999, section)) * bedding
        ledge = (1 - smooth(.04, .26, section)) * bedding
        block, _, gap = grains(rng, 16, .27)
        fault = (1 - smooth(.02, .13, gap)) * smooth(.4, .77, block)
        albedo = color([45, 55, 60], [102, 110, 111], smooth(.24, .74, patch))
        albedo += ledge[..., None] * [30, 29, 28]
        albedo *= (1 - .49 * seam - .24 * fault)[..., None]
        height = .45 * ledge - .36 * seam - .21 * fault + .30 * flaw + .10 * grit
    elif kind == 'limestone':
        cavity, distance, _ = grains(rng, 27, .42)
        pockets = smooth(.47, .77, noise(rng, 12, 8))
        radius = mix(.18, .59, pockets*flaw)
        pit = (1 - smooth(.015, radius, distance)) * smooth(.17, .82, cavity) * (.44 + pockets*.56)
        seam = np.sin((V * 7 + U + (noise(rng, 4, 8) - .5) * .72) * np.pi * 2)
        band = smooth(.76, .98, seam) * smooth(.39, .73, patch)
        albedo = color([106, 97, 80], [184, 172, 146], smooth(.20, .80, patch))
        albedo *= (1 - .62 * pit - .17 * pockets - .18 * band)[..., None]
        height = .27 * flaw - .53 * pit - .14 * pockets - .22 * band + .14 * grit
    else:
        stone, _, gap = grains(rng, 17, .43)
        crack = (1 - smooth(.016, .15, gap)) * smooth(.25,.82,patch*.44+stone*.56)
        moss_growth = noise(rng, 5) * .55 + noise(rng, 12) * .30 + flaw * .15
        moss = smooth(.37, .64, moss_growth)
        exposed = color([55, 57, 52], [118, 119, 105], smooth(.22, .80, patch))
        growth = color([53, 61, 28], [120, 131, 66], smooth(.22, .80, grit * .58 + patch * .42))
        albedo = mix(exposed, growth, moss[..., None])
        albedo *= (1 - .37 * crack * (1 - .69*moss))[..., None]
        height = .33 * flaw + .23 * moss - .38 * crack + grit * (.10 + .38*moss)

    albedo *= (.79 + .30 * flaw + .15 * grit + .07 * fine)[..., None]
    height += fine * .044
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 24
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 24
    depth = np.ones_like(dx)
    lengths = np.sqrt(dx*dx + dy*dy + depth)
    normal = np.stack((-dx / lengths, dy / lengths, depth / lengths), axis=-1)
    roughness = (.95 + grit * .049) * 255
    packed = np.dstack(((normal * .5 + .5) * 255, roughness))
    Image.fromarray(np.clip(albedo, 0, 255).astype(np.uint8)).save(OUTPUT / f'{kind}.webp', quality=89, method=6)
    Image.fromarray(np.clip(packed, 0, 255).astype(np.uint8)).save(OUTPUT / f'{kind}-normal.webp', quality=94, method=5, exact=True)


if __name__ == '__main__':
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, seed in [('granite', 84271), ('slate', 30163), ('limestone', 11423), ('moss', 77369)]:
        bake(name, seed)
