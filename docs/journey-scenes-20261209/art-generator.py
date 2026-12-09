from concurrent.futures import ThreadPoolExecutor
import subprocess,json
from pathlib import Path
root=Path('/home/openclaw/.openclaw/workspace/projects/dydd-sandbox2')
scenes={
'field-kit':'Camera INSIDE the rustic DESIGN Field Kit hut near ranger station 600ft terrace, handcrafted back wall with the acronym DESIGN carved vertically as Identity, Expertise, Story, Desire, Gifts, Niche. Rich real timber joinery, small stump table, open doorway glimpses tropical jungle. No report page. No people. Natural indoor light. The carving is new craft in wood, not a pasted graphic.',
'expertise':'Camera on a smooth walkable jungle trail just after crossing the reference bridge, looking back obliquely so that the exact same timber bridge is visible behind through foliage, with the small ranger station farther behind on its 600ft terrace. Jungle path ground foreground; bridge deck250ft river100ft. Real coherent slopes not floating structures.',
'story':'Camera at first high point on jungle hiking trail approx1500ft, facing two distinct mountainous peaks beyond the valley: nearer Journey peak3200ft left, Expedition peak4400ft farther behind. Same jagged warm stone ridges, green tropical valley. A grounded trail edge and real rock foreground give first-person hiking scale. No bridge in foreground.',
'desire':'Camera rounding a winding mountain hiking trail corner approx2200ft. Nearer Journey peak3200ft massive sheer natural stone face looms close ahead to left; taller Expedition4400ft far behind. A clear safe walking trail curves around rock at foreground, tropical foliage below, valley far below. Coherent same world.',
'gifts':'Camera at base of the final hard ascent of the Journey peak approx2700ft. On realistic rock foreground are neatly laid-out climbing rope, helmet, harness, carabiners and hiking pack ready to use. Steep Journey summit3200ft above ahead. Jungle valley falls far below behind. No human hands or people. Photoreal physically credible equipment.',
'niche':'Camera at the pinnacle of Journey summit3200ft LOOKING BACK DOWN across the jungle valley travelled. Rough summit rock foreground, river100ft winds far below, timber bridge250ft tiny but recognizable over river, ranger station600ft clearly much lower in distant valley terrace. Expedition peak4400ft to side beyond valley. Emphasize true elevation depth and coherent landscape, not aerial map.'}
def run(pair):
 name,detail=pair
 prompt='Create ONE photoreal cinematic landscape first-person arrival scene in EXACTLY the same tropical mountain world as the reference photo. Preserve its real natural lighting, warm stone terrain, timber architecture and lush foliage style. This is a different camera location, not an edited bridge photo. Geography: station600ft, bridge250ft, river100ft, Journey summit3200ft, Expedition summit4400ft. No interface, no map graphics, no people. '+detail
 cmd=['openclaw','infer','image','edit','--file',str(root/'public/brand/journey-scenes/identity.webp'),'--model','openai/gpt-image-2','--size','1536x1024','--output',str(root/f'public/brand/journey-scenes/{name}.webp'),'--output-format','webp','--prompt',prompt,'--json']
 result=subprocess.run(cmd,cwd=root,capture_output=True,text=True)
 (root/f'public/brand/journey-scenes/{name}.generation.json').write_text(result.stdout)
 print(name,result.returncode,result.stdout[-250:],result.stderr[-200:],flush=True)
with ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(run,scenes.items()))
