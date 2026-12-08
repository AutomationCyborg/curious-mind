"""Private batch import of locally downloaded PDFs. No upload or auto-publication."""
import argparse,json,pathlib,sys
from native_book import prepare,read,write,sha,now
def run(inventory,workspace):
    base=inventory.parent.resolve();workspace=workspace.resolve()
    repo=pathlib.Path(__file__).resolve().parents[1]
    if workspace==repo or repo in workspace.parents:raise ValueError("Private workspace must be outside repo")
    jobs=read(inventory)
    if not isinstance(jobs,list) or len({j["metadata"]["id"] for j in jobs})!=len(jobs):raise ValueError("Inventory must have unique book IDs")
    results=[]
    for job in jobs:
        meta=job["metadata"];row={"id":meta["id"],"title":meta.get("title"),"at":now()}
        try:
            source=(base/job["pdf"]).resolve()
            if not source.is_file():raise ValueError("PDF unavailable")
            work,ok=prepare(source,meta,workspace)
            row.update(state="draft structured" if ok else "correction required",sourceSha=sha(source.read_bytes()),workspace=str(work),published=False)
        except Exception as e:row.update(state="blocked",reason=str(e),published=False)
        results.append(row)
        write(workspace/"batch-status.json",{"jobs":results,"published":False})
    return results
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("inventory",type=pathlib.Path);p.add_argument("--workspace",required=True,type=pathlib.Path);a=p.parse_args()
    rows=run(a.inventory,a.workspace);print(json.dumps({"jobs":len(rows),"structured":sum(r["state"]=="draft structured" for r in rows),"blocked":sum(r["state"]!="draft structured" for r in rows),"published":False}));sys.exit(0 if all(r["state"]=="draft structured" for r in rows) else 2)
