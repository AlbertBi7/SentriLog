import os
from functools import lru_cache

from sentence_transformers import SentenceTransformer

MODEL_NAME = os.environ.get(
    "SENTRILOG_EMBEDDING_MODEL",
    "BAAI/bge-en-small",
)


@lru_cache(maxsize=1)
def get_embedding_model() -> SentenceTransformer:
    return SentenceTransformer(MODEL_NAME)


def embed_text(text: str) -> list[float]:
    if not text.strip():
        raise ValueError("Text to embed cannot be empty.")
    vector = get_embedding_model().encode(text, normalize_embeddings=True)
    return vector.tolist()
