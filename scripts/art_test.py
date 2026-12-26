"""Make three choices for each picture of the sample book with Cloudflare Workers AI. Does not touch the website."""
import base64, json, os, pathlib, sys, urllib.error, urllib.request

MODEL = "@cf/black-forest-labs/flux-1-schnell"
STYLE = ("Loose hand-drawn ink sketch with soft watercolour washes on warm cream paper, "
         "simple composition, much empty paper around the subject, muted colours, "
         "low wide horizontal composition across the middle, quiet and poetic, faces hidden or turned away, clean blank paper in all corners and along the bottom edge. ")
PICTURES = {
    "cover": "A lone person seen from behind sits on a low garden wall at dawn, looking over an open quiet valley.",
    "c0001": "A weaver's two hands at a simple wooden loom, the coloured threads flowing out of the loom and becoming a small landscape with a path and trees.",
    "c0002": "Two hands holding one brown seed above dark soil, and behind them a large tree drawn in very pale faint lines.",
    "c0002-1": "A person seen from behind holds an old key and stands before a closed wooden door in a stone archway on a hill, warm light under the door.",
    "c0003": "A small garden split by a narrow path, neat bright flowers on the left, tall tangled brown weeds on the right, a small gardener on the path seen from behind.",
    "c0003-1": "A person seen from behind kneels and washes soil from their hands in a clear stream, and fresh green shoots grow on the bank beside them.",
    "c0003-2": "A person seen from behind looks into a still pond, and the reflection in the water stands taller and straighter than the person.",
    "c0003-3": "A man sits alone at a bare wooden table in a dim room, a broken chain lying open on the floor, the door beside him standing open to daylight.",
    "c0003-4": "A field with tall golden corn plants on the left and dark green stinging nettles on the right, a small farmer between them seen from behind.",
    "c0003-5": "A winding dirt path climbs from shadowed low ground up a gentle hill toward soft morning light, one small walker on it.",
    "c0003-6": "A traveller seen from behind reaches a high wall of grey rock, and in the wall a narrow way has been patiently cut through to bright sky.",
    "c0004": "A person standing on a hill in morning sun with arms relaxed, the long shadow behind them bent and old while the person stands upright.",
    "c0004-1": "A simple room with a large window wide open, a white curtain moving in the breeze, sunlight across the wooden floor, a vase with one fresh flower.",
    "c0005": "A small sailing boat drifting with a slack sail on a grey sea, one person seen from behind taking hold of the tiller and looking toward a distant lighthouse.",
    "c0005-1": "A person seen from behind climbs a long straight stone stairway up a green hillside, not looking to either side.",
    "c0006": "A lone climber on a narrow mountain ridge under a very wide pale sky, the small valley far below.",
    "c0006-1": "A person seen from behind walks up a mountain path and has set down a heavy sack and old things on the path behind.",
    "c0007": "A person seated on a hilltop seen from behind, looking at a night sky in which faint lines of a shining city appear among the stars.",
    "c0007-1": "A small acorn in dark earth in the foreground, and above it the pale faint outline of a huge old oak tree.",
    "c0008": "A small rowing boat with one resting rower on flat mirror-like water, oars lifted, a grey storm cloud with rain moving away far on the horizon.",
}
CHOICES = 3

def main():
    account = os.environ.get("CF_ACCOUNT_ID", "").strip()
    token = os.environ.get("CF_API_TOKEN", "").strip()
    if not account or not token:
        sys.exit("Add the secrets CF_ACCOUNT_ID and CF_API_TOKEN, then run the task again.")
    out = pathlib.Path("art-test")
    out.mkdir(exist_ok=True)
    url = f"https://api.cloudflare.com/client/v4/accounts/{account}/ai/run/{MODEL}"
    failed = []
    for name, scene in PICTURES.items():
        for choice in range(1, CHOICES + 1):
            body = json.dumps({"prompt": STYLE + scene, "steps": 8}).encode()
            request = urllib.request.Request(url, body, {
                "Authorization": f"Bearer {token}", "Content-Type": "application/json"})
            label = f"{name}_{choice}"
            for attempt in (1, 2):
                try:
                    with urllib.request.urlopen(request, timeout=120) as response:
                        image = json.load(response)["result"]["image"]
                    (out / f"{label}.jpg").write_bytes(base64.b64decode(image))
                    print("made", label)
                    break
                except urllib.error.HTTPError as error:
                    print(label, "HTTP", error.code, error.read().decode(errors="replace")[:300])
                    if error.code in (401, 403, 429):
                        attempt = 2
                except OSError as error:
                    print(label, error)
                if attempt == 2:
                    failed.append(label)
                    break
    print("missing:", failed or "none")
    if len(failed) == len(PICTURES) * CHOICES:
        sys.exit("No picture was made.")

if __name__ == "__main__":
    main()
