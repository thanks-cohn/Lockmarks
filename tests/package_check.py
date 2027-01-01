from pathlib import Path
import hashlib,json,zipfile

def extract(directory):
    path=Path("LockMarks-dev-1.1.zip")
    print(path,hashlib.sha256(path.read_bytes()).hexdigest(),flush=True)
    with zipfile.ZipFile(path) as z:
        files={'manifest.json','page.html','popup.html','style.css','icon.png','ui.js','worker.js','THIRD-PARTY.txt'}
        assert sorted(z.namelist())==sorted(files)==sorted(x.name for x in Path('dist').iterdir())
        manifest=json.loads(z.read('manifest.json'))
        assert manifest['version']=='1.1.0' and manifest['manifest_version']==3
        assert set(manifest['permissions'])=={'bookmarks','contextMenus','activeTab','storage'}
        z.extractall(directory)
        for name in files:
            assert (Path(directory)/name).read_bytes()==(Path('dist')/name).read_bytes()
