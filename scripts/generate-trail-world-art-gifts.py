#!/usr/bin/env python3
"""Reproduce only the three authorized Gifts scene recompositions.
Run from repository root. Existing approved originals are never overwritten.
"""
from pathlib import Path
import argparse, hashlib, json, subprocess
from PIL import Image, ImageFilter
ROOT=Path(__file__).resolve().parents[1]
PROMPTS={
2:'Recompose into a crisp photorealistic immersive timber DESIGN Field Kit hut interior in this same lush jungle world. A large cut tree stump table dominates lower foreground with a closed elegant dark green Spiritual Gifts field report on it, unlettered cover for later typography. Back wall has natural artisan carved wood acronym DESIGN and smaller carved Identity Expertise Story Desire Gifts Niche. Open hut windows reveal nearby jungle. No people. Natural realistic lighting rich sharp timber details. Keep landscape 16:9 composition.',
5:'Recompose this scene at actual Camp Circles near a jungle river. Crisp photorealistic cinematic forest at sunset, seated eye level at intimate small campfire foreground, two rustic log benches across the fire in middle ground; beyond them a broad gently flowing river and a timber footbridge clearly visible behind. Jungle banks rise only slightly. Foreground journal stays near viewer lower left, no writing necessary. Thin natural smoke and tiny sparks. No people. Retain warm green forest palette and no cartoon illustration. Landscape 16:9.',
6:'Keep this river-overlook perspective but lower the camera to a low rocky river bank just ten feet above water, not a mountain overlook. River is close and broad, distant small timber bridge behind, lush jungle banks and distant mountains. Very crisp photorealistic forest photography style, natural warm daylight, realistic rocks foliage and water, no cartoon appearance. A small closed leather next-step field notebook on foreground rock, no text needed. No people. Landscape 16:9.'}
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def record():
 src=ROOT/'public/brand/spiritual-gifts-mobile/scene-3.webp';sharp=ROOT/'public/brand/trail-world/gifts-3.webp'
 data={'date':'2026-12-09','medium':'AI-generated source-faithful recompositions, not photography','provider':'openai','imageModel':'gpt-image-2','transport':'local CLI, synchronous image edit','requestedResolution':'2K','resolutionHintIgnored':True,'actualDimensions':[1672,941],'encoding':'Pillow WebP quality=94 method=6','assets':[],'preserved':[]}
 for n,prompt in PROMPTS.items():
  source=ROOT/f'public/brand/spiritual-gifts-mobile/scene-{n}.webp';out=ROOT/f'public/brand/trail-world/gifts-{n}.webp'
  if out.exists():data['assets'].append({'source':str(source.relative_to(ROOT)),'sourceSha256':digest(source),'output':str(out.relative_to(ROOT)),'sha256':digest(out),'prompt':prompt,'dimensions':list(Image.open(out).size)})
 for folder,nums in [('fruitful-life-360',[2,3,4,5]),('spiritual-gifts-mobile',[3,4])]:
  for n in nums:
   p=ROOT/f'public/brand/{folder}/scene-{n}.webp';data['preserved'].append({'path':str(p.relative_to(ROOT)),'sha256':digest(p)})
 if sharp.exists():data['enhancement']={'source':str(src.relative_to(ROOT)),'output':str(sharp.relative_to(ROOT)),'sourceSha256':digest(src),'sha256':digest(sharp),'method':'Pillow UnsharpMask radius=1.05 percent=115 threshold=3; native resolution; WebP quality96 method6'}
 dest=ROOT/'docs/artwork/trail-world-gifts-fruitful-provenance.json';dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(json.dumps(data,indent=2)+'\n')
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--scene',type=int,choices=PROMPTS);parser.add_argument('--record-only',action='store_true');args=parser.parse_args()
 if not args.record_only:
  for n in ([args.scene] if args.scene else PROMPTS):
   out=ROOT/f'public/brand/trail-world/gifts-{n}.webp';out.parent.mkdir(parents=True,exist_ok=True)
   subprocess.run(['openclaw','capability','image','edit','--file',str(ROOT/f'public/brand/spiritual-gifts-mobile/scene-{n}.webp'),'--prompt',PROMPTS[n],'--output',str(out),'--output-format','webp','--resolution','2K','--timeout-ms','240000'],check=True,cwd=ROOT)
   Image.open(out).save(out,'WEBP',quality=94,method=6)
 if not args.record_only:
  Image.open(ROOT/'public/brand/spiritual-gifts-mobile/scene-3.webp').filter(ImageFilter.UnsharpMask(radius=1.05,percent=115,threshold=3)).save(ROOT/'public/brand/trail-world/gifts-3.webp','WEBP',quality=96,method=6)
 record()
