"""Make three choices for each picture of the sample book with Cloudflare Workers AI. Does not touch the website."""
import base64, json, os, pathlib, sys, urllib.error, urllib.request

MODEL = "@cf/black-forest-labs/flux-1-schnell"
STYLE = ("Loose hand-drawn ink sketch with soft watercolour washes on warm cream paper, "
         "simple composition, much empty paper around the subject, muted colours, "
         "low wide horizontal composition across the middle, quiet and poetic, faces hidden or turned away, clean blank paper in all corners and along the bottom edge. ")
# Book 25: The Canterville Ghost
PICTURES = {
    "cover": "A young girl with a candle and a gentle thin old ghost with long grey hair, ragged antique clothes and rusty chains seen from behind, side by side, looking at a blossoming almond tree under the moon.",
    "c0001": "a huge old English manor house among dark pine trees at dusk, one lit window, a single rook flying.",
    "c0001-1": "An open horse carriage seen from behind with a family and many trunks, driving up a long wooded lane toward an old manor under gathering storm clouds.",
    "c0001-2": "A boy kneeling on a library floor scrubbing hard at a dark red stain with a bottle of cleaner beside him, an old housekeeper in black throwing up her hands.",
    "c0002": "A long moonlit corridor where a gentle thin old ghost with long grey hair, ragged antique clothes and rusty chains stands holding his chains, pale and see-through.",
    "c0002-1": "A practical man in a dressing gown and slippers, seen from behind, politely holding out a small bottle of oil to a surprised thin ghost in heavy chains in a dark corridor.",
    "c0003": "An old empty suit of armour fallen apart on a stone hall floor, and a thin ghost on a high-backed chair rubbing his sore knees.",
    "c0003-1": "a gentle thin old ghost with long grey hair, ragged antique clothes and rusty chains sitting at a small desk in a tower room by candlelight, proudly planning, with old costumes hanging on the wall.",
    "c0003-2": "A thin ghost in the dark recoiling in fright from a tall fake ghost made of a white sheet, a broom and a hollow turnip lantern.",
    "c0003-3": "A tired thin ghost stands by a window at cold dawn, a small cockerel outside silent on a fence.",
    "c0004": "a gentle thin old ghost with long grey hair, ragged antique clothes and rusty chains lying weak in an old four-poster bed with medicine bottles, curtains half drawn.",
    "c0004-1": "A heavy water jug tipping from the top of a half-open bedroom door onto a startled thin ghost holding a candle.",
    "c0004-2": "A thin ghost fleeing up a narrow stone staircase while two small boys peek from a dark corner below.",
    "c0005": "A young girl in a simple long dress stands quietly in a doorway, and a sad thin ghost sits at a window looking out at falling autumn leaves.",
    "c0005-1": "A young girl offers a sandwich to a sad thin ghost sitting on a window seat in an old panelled room.",
    "c0005-2": "A moonlit quiet garden with soft long grass, a great yew tree and white flowers, a place of deep rest, a nightingale on a branch.",
    "c0005-3": "A thin ghost leads a young girl by the hand through a secret opening in a wood-panelled wall, a faint light ahead, both seen from behind.",
    "c0006": "A boy on a pony and a man on horseback searching a wide misty meadow at evening, calling out, seen from far away.",
    "c0006-1": "An old railway station platform at night with one lantern, a worried father asking a station master.",
    "c0006-2": "A young girl steps out of a secret panel onto a stair landing at midnight holding a small old jewel casket, pale with light, her family below with candles.",
    "c0007": "A night funeral procession with a black hearse, black horses and servants carrying lighted torches along a dark avenue of trees.",
    "c0007-1": "An open old casket of ruby necklaces and jewels on a wooden library table beside a candle.",
    "c0007-2": "A young bride and groom seen from behind in a quiet churchyard under pine trees, laying roses on an old grave, an almond tree in blossom.",
}
CHOICES = 2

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
            body = json.dumps({"prompt": STYLE + scene, "steps": 4}).encode()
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
