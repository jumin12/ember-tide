"""Bundle the approved combat skill illustrations for the standalone game."""

import base64

from PIL import Image


SKILL_ART = (
    'bulwark', 'dawnEdge', 'holdTheLine', 'intercept', 'ironHowl', 'mercifulHand',
    'oathSweep', 'radiantPride', 'riposte', 'shieldbreaker', 'wolfAscendant',
)


def combat_skill_art(root):
    directory = root / 'elyndor/assets/combat-skill-icons'
    artwork = {}
    for skill in SKILL_ART:
        source = directory / f'{skill}.webp'
        with Image.open(source) as image:
            if image.format != 'WEBP':
                raise ValueError(f'Expected WebP art for {skill}')
            image.verify()
        artwork[skill] = 'data:image/webp;base64,' + base64.b64encode(source.read_bytes()).decode('ascii')
    return artwork
