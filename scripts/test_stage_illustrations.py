import hashlib,json,pathlib,tempfile,unittest
from stage_illustrations import stage
from PIL import Image
class TestArtwork(unittest.TestCase):
    def test_only_approved_referenced_art(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=pathlib.Path(tmp);out=root/"_site"
            (root/"illustrations").mkdir();(out/"native-books").mkdir(parents=True)
            (out/"native-books/manifest.json").write_text('{"books":[]}')
            p=root/"illustrations/cover.png";Image.new("RGB",(1,1),"white").save(p)
            (root/"illustrations/draft.png").write_bytes(b"not for publication")
            a=dict(src="illustrations/cover.png",alt="Original fixture",rightsEvidence="Synthetic",reviewEvidence="Fixture",publicDistribution=True,approved=True,width=1,height=1,sha256=hashlib.sha256(p.read_bytes()).hexdigest())
            m=dict(version=1,header=None,covers={"1":a},books={})
            f=root/"illustrations/manifest.json"
            def write():f.write_text(json.dumps(m))
            write();stage(root,out)
            self.assertTrue((out/"illustrations/cover.png").exists())
            self.assertFalse((out/"illustrations/draft.png").exists())
            for k,v in [("approved",False),("src","illustrations/../draft.png"),("sha256","wrong"),("alt",""),("width",2)]:
                old=a[k];a[k]=v;write()
                with self.assertRaises(ValueError):stage(root,out)
                a[k]=old
            write();p.unlink()
            with self.assertRaises(ValueError):stage(root,out)
if __name__=="__main__":unittest.main()
