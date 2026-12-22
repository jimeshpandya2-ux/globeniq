import os, hashlib, logging, time
from datetime import datetime, timezone
from urllib.parse import urlparse
import feedparser
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()
logging.basicConfig(level=os.getenv("LOG_LEVEL","INFO"), format="%(asctime)s %(levelname)s %(message)s")
URL=os.environ["SUPABASE_URL"]
KEY=os.environ["SUPABASE_SERVICE_ROLE_KEY"]
LIMIT=int(os.getenv("WORKER_BATCH_LIMIT","50"))
db=create_client(URL,KEY)

def clean_url(url:str)->str:
    # Keep the publisher URL; do not fetch article pages or bypass access controls.
    return url.strip()

def main():
    started=datetime.now(timezone.utc).isoformat()
    log_id=None
    try:
        log=db.table("automation_logs").insert({"job_name":"rss_collection","status":"running"}).execute()
        log_id=log.data[0]["id"] if log.data else None
        sources=db.table("sources").select("id,name,feed_url,category").eq("active",True).limit(LIMIT).execute().data or []
        seen=added=0
        for source in sources:
            try:
                parsed=feedparser.parse(source["feed_url"])
                if parsed.bozo and not parsed.entries:
                    logging.warning("Feed parse failed for source_id=%s",source["id"]); continue
                for entry in parsed.entries[:100]:
                    url=clean_url(entry.get("link",""))
                    title=(entry.get("title") or "").strip()
                    if not url or not title: continue
                    host=urlparse(url).netloc.lower()
                    if not host or not url.startswith("https://"):
                        continue
                    summary=(entry.get("summary") or "")[:3000]
                    published=None
                    if entry.get("published_parsed"):
                        published=datetime.fromtimestamp(time.mktime(entry.published_parsed),tz=timezone.utc).isoformat()
                    digest=hashlib.sha256((title+"|"+url).encode()).hexdigest()
                    payload={"source_id":source["id"],"external_id":entry.get("id"),"url":url,
                             "title":title,"summary":summary,"published_at":published,"content_hash":digest}
                    try:
                        db.table("raw_stories").upsert(payload,on_conflict="source_id,url",ignore_duplicates=True).execute()
                        added+=1
                    except Exception as e:
                        logging.warning("Could not save feed item (%s): %s",host,str(e)[:200])
                    seen+=1
            except Exception as e:
                logging.warning("Source failed source_id=%s: %s",source["id"],str(e)[:200])
        if log_id:
            db.table("automation_logs").update({"status":"success","finished_at":datetime.now(timezone.utc).isoformat(),"items_seen":seen,"items_added":added}).eq("id",log_id).execute()
        logging.info("Collection complete: seen=%s upsert attempts=%s",seen,added)
    except Exception as e:
        logging.exception("Worker failed")
        if log_id:
            db.table("automation_logs").update({"status":"failed","finished_at":datetime.now(timezone.utc).isoformat(),"error_summary":str(e)[:1000]}).eq("id",log_id).execute()
        raise

if __name__=="__main__":
    import time
    main()
