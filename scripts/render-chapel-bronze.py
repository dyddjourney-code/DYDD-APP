"""Source-faithful bronze trim; no lighting, geometry replacement or scene repaint."""
from PIL import Image, ImageEnhance, ImageFilter, ImageChops
from pathlib import Path
src=Image.open('public/brand/chapel/marker.png').convert('RGBA')
# Warm, lighter wood keeps the original grain, lettering and fasteners.
rgb=ImageEnhance.Brightness(src.convert('RGB')).enhance(1.32)
rgb=ImageEnhance.Color(rgb).enhance(.85)
rgb=Image.blend(rgb,Image.new('RGB',src.size,(191,142,73)),.12)
# A slightly lighter plaque and raised lettering remain part of the same prop.
plaque=rgb.crop((0,1075,775,1366))
rgb.paste(ImageEnhance.Brightness(plaque).enhance(1.12),(0,1075))
core=rgb.convert('RGBA');core.putalpha(src.getchannel('A'))
canvas=Image.new('RGBA',(815,1406));canvas.alpha_composite(core,(20,20))
a=canvas.getchannel('A')
# Solid, narrow bronze inlay around the silhouette, NOT a glow.
edge=a.filter(ImageFilter.MaxFilter(53))
rim=Image.new('RGBA',canvas.size,(231,188,115));rim.putalpha(edge)
rim.alpha_composite(canvas)
rim.save('public/brand/chapel/marker-bronze.png',optimize=True)
