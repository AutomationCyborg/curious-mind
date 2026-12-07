import tempfile, pathlib, unittest, json, subprocess, shutil, sys
from native_book import prepare, read, norm
class TestNative(unittest.TestCase):
    def test_rights_and_two_extractors(self):
        import fitz
        with tempfile.TemporaryDirectory() as tmp:
            root=pathlib.Path(tmp); src=root/"fixture.pdf"
            doc=fitz.open()
            for line in ("Chapter 1\n\nThis is an original test passage.","Chapter 2\n\nThis is the second original test passage."):
                p=doc.new_page();p.insert_text((72,72),line,fontsize=12)
            doc.save(src);doc.close()
            meta={"id":99999,"title":"Synthetic fixture","author":"Test","rights":{"status":"owner-authorised","evidence":"Original synthetic test fixture"}}
            with self.assertRaises(ValueError):prepare(src,{**meta,"rights":{}},root/"private")
            work,ok=prepare(src,meta,root/"private");self.assertTrue(ok)
            book=read(work/"book.json");self.assertEqual(book["status"],"draft");self.assertEqual(len(book["chapters"]),2)
            self.assertEqual(book["validation"]["pageCoverage"],2)
            self.assertTrue((work/"original.pdf").exists())
            self.assertEqual(prepare(src,meta,root/"private")[0],work)
            self.assertEqual(len(list((work/"pages").glob("*.json"))),2)
    def test_blank_page_blocks(self):
        import fitz
        with tempfile.TemporaryDirectory() as tmp:
            root=pathlib.Path(tmp);src=root/"blank.pdf";doc=fitz.open();doc.new_page();doc.save(src);doc.close()
            work,ok=prepare(src,{"id":99998,"title":"Blank","author":"Test","rights":{"status":"owner-authorised","evidence":"Test"}},root/"private")
            self.assertFalse(ok);self.assertEqual(read(work/"job.json")["state"],"correction required");self.assertFalse((work/"book.json").exists())
if __name__=="__main__":unittest.main()
