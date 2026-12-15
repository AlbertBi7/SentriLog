import os
from functools import lru_cache

import chromadb


@lru_cache(maxsize=1)
def get_vector_store() -> chromadb.PersistentClient:
    path = os.environ.get("SENTRILOG_CHROMA_PATH", "data/chroma")
    return chromadb.PersistentClient(path=path)


def get_alert_collection() -> chromadb.Collection:
    return get_vector_store().get_or_create_collection(
        name="security-alerts",
        metadata={"hnsw:space": "cosine"},
    )
