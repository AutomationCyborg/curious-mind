"""Make four test pictures with Cloudflare Workers AI. Does not touch the website."""
import base64, json, os, pathlib, sys, urllib.error, urllib.request

MODEL = "@cf/black-forest-labs/flux-1-schnell"
STYLE = ("Loose hand-drawn ink sketch with soft watercolour washes on warm cream paper, "
         "simple composition, much empty paper around the subject, muted colours, "
         "quiet and poetic, faces hidden or turned away, clean blank paper in all corners and along the bottom edge. ")
PICTURES = {
    "1-seed": "Close view of two hands holding one brown oval seed above dark soil, no plant yet. "
              "In the sky behind, a large tree drawn in very pale faint pencil lines, like a dream.",
    "2-garden": "Wide view of a small garden split down the middle by a narrow path. Left side: neat "
                "rows of bright flowers. Right side: a tall messy tangle of brown thorny weeds. "
                "A small gardener stands on the path, seen from behind.",
    "3-helm": "A lone person seen from behind stands on the deck of a small sailing boat, both hands "
              "firmly on a round wooden ship's steering wheel, looking at the open sea at dawn.",
    "4-calm": "A small rowing boat with one resting rower on flat mirror-like water, oars lifted and "
              "still. Far behind on the horizon, a large dark grey storm cloud with falling rain "
              "drifts away, and soft light opens above the boat.",
}

def main():
    account = os.environ.get("CF_ACCOUNT_ID", "").strip()
    token = os.environ.get("CF_API_TOKEN", "").strip()
    if not account or not token:
        sys.exit("Add the secrets CF_ACCOUNT_ID and CF_API_TOKEN, then run the task again.")
    out = pathlib.Path("art-test")
    out.mkdir(exist_ok=True)
    url = f"https://api.cloudflare.com/client/v4/accounts/{account}/ai/run/{MODEL}"
    for name, scene in PICTURES.items():
        body = json.dumps({"prompt": STYLE + scene, "steps": 8}).encode()
        request = urllib.request.Request(url, body, {
            "Authorization": f"Bearer {token}", "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(request, timeout=120) as response:
                image = json.load(response)["result"]["image"]
        except urllib.error.HTTPError as error:
            sys.exit(f"Cloudflare refused picture {name}: HTTP {error.code} "
                     f"{error.read().decode(errors='replace')[:500]}")
        (out / f"{name}.jpg").write_bytes(base64.b64decode(image))
        print("made", name)

if __name__ == "__main__":
    main()
