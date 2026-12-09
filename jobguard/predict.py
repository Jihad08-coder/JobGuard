from pathlib import Path
from zipfile import ZipFile
from functools import lru_cache
import re
import unicodedata

from joblib import load


ROOT = Path(__file__).resolve().parent.parent
LIMIT = 20_000
JOB_FIELDS = {
    "deadline": r"application\s+deadline|apply\s+by|deadline|আবেদনের\s+শেষ\s+তারিখ|আবেদনের\s+শেষ\s+সময়",
    "salary": r"salary(?:\s+range)?|monthly\s+pay|বেতন|পারিশ্রমিক",
}


def normalize(text):
    return " ".join(unicodedata.normalize("NFKC", text).split())



@lru_cache(maxsize=2)
def get_model(mode):
    if mode == "message":
        return load(ROOT / "message_model.joblib")
    with ZipFile(ROOT / "jobguard_trained_model.zip") as bundle:
        with bundle.open("jobguard_model.joblib") as model_file:
            return load(model_file)


def analyze(mode, text):
    flagged = bool(get_model(mode).predict([normalize(text)])[0])
    result = {"flagged": flagged, "fields": {}}
    if mode == "job":
        for key, pattern in JOB_FIELDS.items():
            match = re.search(rf"(?:{pattern})[ \t]*[:：\-]?[ \t]*([^\r\n;]+)", text, re.I)
            result["fields"][key] = match.group(1).strip() if match else None
    return result
