import pathlib,zipfile,hashlib,json
r=pathlib.Path(__file__).resolve().parents[1];source=r/'home-labs/segmentation';names=['README.md','Dockerfile','compose.yml','compose.fixed.yml','server.py','verify.py','test_journey.py'];target=r/'public/downloads/cyberspace-segmentation.zip';target.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED) as z:
 for name in names:
  info=zipfile.ZipInfo('cyberspace-segmentation/'+name,(2026,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o100644<<16;z.writestr(info,(source/name).read_bytes())
(target.parent/'segmentation-manifest.json').write_text(json.dumps({'lab':'network-segmentation','sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'files':{n:hashlib.sha256((source/n).read_bytes()).hexdigest() for n in names}},indent=2)+'\n')
