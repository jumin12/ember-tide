"""Pack registered, full-body Bren cels and their authored motion tracks."""
from pathlib import Path
import json
import math

from PIL import Image


DIRECTIONS = ('south', 'southwest', 'west', 'northwest', 'north', 'northeast', 'east', 'southeast')
CELL_W, CELL_H = 272, 232
FLOOR = CELL_H - 9
COLUMNS = 14

# Whole-pose holds from anticipation to contact to recovery. Contact indices are
# consumed by the existing combat clock. Coordinates in poses.json follow the
# weapon and open palm drawn in the same cel.
CLIPS = {
    'battleIdle': 'ready ready ready ready low low low low low ready ready ready',
    'comboSlash': 'ready ready low low ready aim aim aim thrust thrust low ready',
    'comboOverhead': 'ready ready ready chamber chamber high high high dawnDescend dawnDescend dawnContact dawnRecover low ready',
    'dawnEdge': 'ready ready chamber dawnChamber dawnChamber dawnChamber high dawnDescend dawnContact dawnContact dawnRecover dawnRecover low ready',
    'riposte': 'low parry parry counterWind counterWind counterCut counterCut counterSettle parry ready',
    'comboUppercut': 'ready ready low coil coil coil upper upper highFinish highFinish ready',
    'comboFinalImpact': 'coil coil upper upper upper highFinish highFinish highFinish upper upper counterSettle low low ready ready',
    'oathLowSweep': 'ready low oathWind oathWind oathTurn oathContact oathFollow oathFollow ready',
    'guard': 'ready ready aim guard guard guard guard guard guard aim ready ready',
    'shieldSlam': 'ready guard guard shieldHit bash bash shieldHit guard ready',
    'bulwarkBrace': 'ready aim guard guard low ready',
    'lineBrace': 'low aim guard partyBrace partyBrace guard low',
    'radiantCover': 'low interceptReady interceptHold interceptHold interceptHold interceptReady low',
    'radiantCleanse': 'partyBrace interceptHold interceptHold interceptHold interceptHold partyBrace low ready',
    'interceptRush': 'interceptLead interceptPass interceptLead',
    'interceptBrace': 'ready interceptReady interceptReady interceptHold interceptHold interceptHold interceptReady ready',
    'mercifulPalm': 'palmNear palmNear palm palm palm palmNear palmNear',
    'cast': 'palmNear palmNear palm palm palm palm palmNear palmNear',
    'recoil': 'ready low recoil recoil recoil low low ready',
    'injured': 'kneel kneel kneel kneel kneel kneel kneel kneel',
    'victory': 'ready low upper cheer cheer cheer cheer cheer',
    'work_gate': 'push push push push push push push push',
}

CLIP_PEAKS = {
    'attack': 8, 'cast': 4, 'comboSlash': 8, 'comboOverhead': 10,
    'comboUppercut': 7, 'dawnEdge': 8, 'riposte': 5, 'oathLowSweep': 5, 'shieldSlam': 4,
    'bulwarkBrace': 2, 'lineBrace': 3, 'radiantCover': 2, 'radiantCleanse': 2, 'interceptBrace': 3, 'mercifulPalm': 2, 'guard': 4,
    'attackPair': 22, 'attackChain': 33, 'drivingSlash': 8, 'comboFinalImpact': 5,
}


class CelAtlas:
    def __init__(self, sheet, source):
        self.sheet = sheet
        self.source = source
        self.frames = []
        self.indices = {}
        self.weapons = {}
        self.palms = {}
        self.shields = {}
        self.bounds = {}

    def add(self, name, height=1, lift=0, slide=0):
        key = name, height, lift, slide
        if key in self.indices:
            return self.indices[key]
        source = self.source[name]
        x, y = source['cell']
        image = self.sheet.crop((x, y, x + CELL_W, y + CELL_H))
        bounds = image.getchannel('A').getbbox()
        left, top, right, bottom = bounds
        cel = image.crop(bounds)
        if height != 1:
            cel = cel.resize((cel.width, round(cel.height * height)), Image.Resampling.LANCZOS)
        cel_top = FLOOR - lift - round((FLOOR - top) * height)
        cel_left = left + slide
        if min(cel_left, cel_top, CELL_W - cel_left - cel.width, CELL_H - cel_top - cel.height) < 8:
            raise ValueError(f'Bren pose crosses the atlas gutter: {name}')
        index = len(self.frames)
        self.frames.append((cel, (cel_left, cel_top)))
        self.indices[key] = index
        self.bounds[index] = [cel_left-CELL_W/2, FLOOR-(cel_top+cel.height),
                              cel_left+cel.width-CELL_W/2, FLOOR-cel_top]
        if 'weapon' in source:
            tx, ty, gx, gy = source['weapon']
            self.weapons[index] = [round(tx + slide, 1), round(ty * height + lift, 1),
                                   round(gx + slide, 1), round(gy * height + lift, 1)]
            for dx, dy in zip(self.weapons[index][::2], self.weapons[index][1::2]):
                px, py = round(CELL_W/2+dx-cel_left), round(FLOOR-dy-cel_top)
                if not cel.getchannel('A').crop((px-4, py-4, px+5, py+5)).getbbox():
                    raise ValueError(f'Blade mark no longer reaches its painted sprite: {name}')
        if 'palm' in source:
            px, py = source['palm']
            self.palms[index] = [round(px + slide, 1), round(py * height + lift, 1)]
        if 'shield' in source:
            sx, sy = source['shield']
            self.shields[index] = [round(sx + slide, 1), round(sy * height + lift, 1)]
        return index

    def pack(self):
        rows = math.ceil(len(self.frames) / COLUMNS)
        image = Image.new('RGBA', (CELL_W * COLUMNS, CELL_H * rows))
        for index, (cel, (left, top)) in enumerate(self.frames):
            image.paste(cel, (index % COLUMNS * CELL_W + left, index // COLUMNS * CELL_H + top))
        return image, rows


def read_pose_source(root):
    path = root / 'elyndor/assets/source/bren-solid'
    metadata = json.loads((path / 'poses.json').read_text(encoding='utf-8'))
    with Image.open(path / 'poses.webp') as sheet:
        return CelAtlas(sheet.convert('RGBA'), metadata)


def add_travel(clips, atlas):
    walk = ((0, .99), (1, 1), (1, 1.014), (2, .99), (3, 1), (3, 1.014))
    sprint = ((0, 1, 2), (0, .985, 0), (1, .975, 0), (1, .988, 0), (1, 1, 1), (1, 1, 3),
              (2, 1, 2), (2, .985, 0), (3, .975, 0), (3, .988, 0), (3, 1, 1), (3, 1, 3))
    for direction in DIRECTIONS:
        clips['idle_' + direction] = [atlas.add(direction + '-idle')]
        clips[direction] = [atlas.add(f'{direction}-walk-{key}', height=height) for key, height in walk]
        clips['run_' + direction] = [atlas.add(f'{direction}-sprint-{key}', height=height, lift=lift)
                                      for key, height, lift in sprint]


def add_combat(clips, atlas):
    cycles = {'battleIdle', 'injured', 'work_gate', 'interceptRush'}
    for clip, names in CLIPS.items():
        names = names.split()
        poses = []
        for step, name in enumerate(names):
            if clip in cycles:
                # Preserve the silhouette around the planted foot through holds.
                height = 1 + .017 * math.sin(step * math.tau / len(names))
            elif (step and names[step - 1] == name) or (step + 1 < len(names) and names[step + 1] == name):
                height = 1 + .012 * math.sin(step * 1.27)
            else:
                height = 1
            poses.append(atlas.add(name, height=round(height, 3)))
        clips[clip] = poses
    for action in ('battleIdle', 'attack', 'cast', 'recoil'):
        clips[action + '_west'] = clips['comboSlash' if action == 'attack' else action]
    clips['attack'] = clips['comboSlash']
    clips['drivingSlash'] = clips['oathLowSweep'][:6] + clips['oathLowSweep'][4:]
    clips['drivingSlash'] += clips['battleIdle'][:3]
    clips['attackPair'] = clips['comboSlash'] + clips['comboOverhead']
    clips['attackChain'] = clips['attackPair'] + clips['comboUppercut']
    clips['enemyIdle'] = clips['battleIdle']
    clips['retreat'] = clips['run_west']


def apply_bren_art(root: Path, sprites, encode):
    atlas = read_pose_source(root)
    clips = {}
    add_travel(clips, atlas)
    add_combat(clips, atlas)
    image, rows = atlas.pack()
    record = dict(w=CELL_W, h=CELL_H, gutter=CELL_H-FLOOR, unit=114, cols=COLUMNS, rows=rows,
                  frames=clips, impactFrame=CLIP_PEAKS, weaponFrames=atlas.weapons,
                  palmFrames=atlas.palms, shieldFrames=atlas.shields, poseBounds=atlas.bounds,
                  spriteSource='ImageGen whole-body cels')
    for key in ('bren', 'brenAscended'):
        asset = sprites[key]
        for obsolete in ('pixelLab', 'sourceCharacterId', 'sourceAnimationStateIds', 'sourceClipAliases'):
            asset.pop(obsolete, None)
        if set(asset['frames']) - clips.keys():
            raise ValueError('Missing Bren clip: ' + ', '.join(sorted(set(asset['frames']) - clips.keys())))
        art = image
        if key == 'brenAscended':
            # Warm the complete sprite for Ascend while keeping its integrated artwork.
            art = image.convert('RGB').point([min(255, round(i * factor + offset))
                                             for factor, offset in ((1.15, 5), (1.08, 3), (.98, 0))
                                             for i in range(256)])
            art.putalpha(image.getchannel('A'))
        asset.update(record, url=encode(art))
