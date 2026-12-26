"""Make four test pictures with Cloudflare Workers AI. Does not touch the website."""
import base64, json, os, pathlib, sys, urllib.error, urllib.request

MODEL = "@cf/black-forest-labs/flux-1-schnell"
STYLE = ("Loose hand-drawn ink sketch with soft watercolour washes on warm cream paper, "
         "simple composition, much empty paper around the subject, muted colours, "
         "quiet and poetic, faces hidden or turned away, no text, no lettering, no frame. ")
PICTURES = {
    "1-seed": "Two weathered hands gently place one small seed into dark soil. Above them, "
              "very faint pale lines suggest the great tree that the seed will become.",
    "2-garden": "A gardener seen from behind, standing in a small garden. One half is tended "
                "and in bloom, the other half is wild with tangled weeds.",
    "3-plough": "A lone person seen from behind takes firm hold of the handles of a plough "
                "at the edge of a wide unploughed field at dawn.",
    "4-calm": "A lone rower rests the oars in a small boat on perfectly still water, while a "
              "dark storm moves away far behind.",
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
