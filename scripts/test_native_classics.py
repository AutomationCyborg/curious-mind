import unittest
from stage_native_classics import build, ROMAN
class TestClassic(unittest.TestCase):
    def fixture(self):
        return ("Title: The Canterville Ghost\nAuthor: Oscar Wilde\nRelease: [eBook #14522]\n*** START OF THE PROJECT GUTENBERG EBOOK THE CANTERVILLE GHOST ***\nOriginal edition note\n\n"+"\n\n".join(r+"\n\n"+("word "*1600).strip() for r in ROMAN)+"\n*** END OF THE PROJECT GUTENBERG EBOOK THE CANTERVILLE GHOST ***").encode()
    def test_reflow(self):
        b=build(self.fixture());self.assertEqual(len(b["chapters"]),7);self.assertEqual(b["wordCount"],11200)
    def test_invalid_source(self):
        for bad in (self.fixture().replace(b"#14522",b"#99999"),self.fixture().replace(b"\nVII\n",b"\nVIII\n"),self.fixture().replace(b"*** END",b"*** WRONG")):
            with self.assertRaises(ValueError):build(bad)
if __name__=="__main__":unittest.main()
