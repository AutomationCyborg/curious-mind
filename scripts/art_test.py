"""Make three choices for each picture of the sample book with Cloudflare Workers AI. Does not touch the website."""
import base64, json, os, pathlib, sys, urllib.error, urllib.request

MODEL = "@cf/black-forest-labs/flux-1-schnell"
STYLE = ("Loose hand-drawn ink sketch with soft watercolour washes on warm cream paper, "
         "simple composition, much empty paper around the subject, muted colours, "
         "low wide horizontal composition across the middle, quiet and poetic, faces hidden or turned away, clean blank paper in all corners and along the bottom edge. No writing, no signature, no watermark. ")
# Picture list: one entry per place in the book. Edit the file, not this script.
PICTURES = json.loads((pathlib.Path(__file__).resolve().parents[1] / "scripts/prompts_sample.json").read_text(encoding="utf-8"))
CHOICES = 1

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
