"""Source-faithful scene derivatives for the Sandbox2 Spiritual Gifts prototype.
Run from the repository root. Does not mutate the approved source artwork.
"""
from pathlib import Path
from PIL import Image

source = Image.open('public/brand/adventure/realistic-ranger-traced-connectors-20261202.webp')
width, height = source.size
output = Path('public/brand/spiritual-gifts-expedition')
output.mkdir(exist_ok=True)
for name, box in [
    ('gifts-trail', (.60, .57, .82, .81)),
    ('practice-clearing', (.48, .69, .71, .90)),
    ('river-outlook', (.25, .62, .53, .88)),
]:
    bounds = tuple(round(value * (width if index % 2 == 0 else height)) for index, value in enumerate(box))
    source.crop(bounds).save(output / (name + '.webp'), quality=94)
