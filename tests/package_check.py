import os
from pathlib import Path
import hashlib,json,zipfile

def extract(directory):
    store=os.getenv("STORE")=="1"
    output=Path("release" if store else "dist")
    path=Path("LockMarks-E30-store.zip" if store else "LockMarks-E30-owner.zip")
    print(path,hashlib.sha256(path.read_bytes()).hexdigest(),flush=True)
    with zipfile.ZipFile(path) as z:
        files={'manifest.json','page.html','popup.html','style.css','icon.png','ui.js','worker.js','scanner.js','THIRD-PARTY.txt'}
        assert sorted(z.namelist())==sorted(files)==sorted(x.name for x in output.iterdir())
        manifest=json.loads(z.read('manifest.json'))
        assert manifest['version']=='1.4.0' and manifest['manifest_version']==3
        assert set(manifest['permissions'])=={'bookmarks','contextMenus','activeTab','storage'}
        assert manifest.get("optional_host_permissions")==["https://*/*","http://*/*"] and "host_permissions" not in manifest
        assert manifest["content_security_policy"]["extension_pages"]=="script-src 'self' 'wasm-unsafe-eval'; object-src 'none'; connect-src https: http:; img-src 'self' blob:; base-uri 'none'"
        assert z.testzip() is None
        assert z.read('icon.png').startswith(b'\x89PNG\r\n\x1a\n')
        assert (b'Developer only' in z.read('ui.js')) == (not store)
        assert manifest['action']['default_popup'] == 'popup.html'
        assert manifest['background']['service_worker'] == 'worker.js'
        z.extractall(directory)
        for name in files:
            assert (Path(directory)/name).read_bytes()==(output/name).read_bytes()

if __name__=="__main__":
    from tempfile import TemporaryDirectory
    with TemporaryDirectory() as directory:
        extract(directory)
