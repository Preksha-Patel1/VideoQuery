
import logging
import os
import re
import time

from dotenv import load_dotenv
from langchain_core.embeddings import Embeddings
from langchain_google_genai import GoogleGenerativeAIEmbeddings

load_dotenv()

logger = logging.getLogger("videoquery.embedding")

# Check whether API key exists
if not os.getenv("GOOGLE_API_KEY"):
    raise ValueError("GOOGLE_API_KEY is missing from .env")

# Batch size for embed_documents requests (stays well below free-tier 100 RPM limit)
_EMBED_BATCH_SIZE = 20

# Explicit HTTP timeout so requests fail cleanly instead of hanging indefinitely
_HTTP_CLIENT_ARGS = {"timeout": 60.0}

# Max wait when Google returns 429 RESOURCE_EXHAUSTED with a RetryInfo delay
_MAX_RETRY_DELAY_SECONDS = 65.0


# Embedding model for transcript chunks
document_embeddings = GoogleGenerativeAIEmbeddings(
    model="gemini-embedding-001",
    task_type="RETRIEVAL_DOCUMENT",
    client_args=_HTTP_CLIENT_ARGS,
)


# Embedding model for user questions
query_embeddings = GoogleGenerativeAIEmbeddings(
    model="gemini-embedding-001",
    task_type="RETRIEVAL_QUERY",
    client_args=_HTTP_CLIENT_ARGS,
)


def _is_rate_limit_error(error: Exception) -> bool:
    message = str(error)
    return "429" in message or "RESOURCE_EXHAUSTED" in message


def _extract_retry_delay(error: Exception, fallback_seconds: float = 15.0) -> float:
    message = str(error)
    match = re.search(r"retry in (\d+(?:\.\d+)?)s", message, re.IGNORECASE)
    if match:
        return min(float(match.group(1)) + 1.0, _MAX_RETRY_DELAY_SECONDS)
    match = re.search(r"'retryDelay':\s*'(\d+(?:\.\d+)?)s'", message)
    if match:
        return min(float(match.group(1)) + 1.0, _MAX_RETRY_DELAY_SECONDS)
    return fallback_seconds


def _run_with_single_rate_limit_wait(fn, label: str):
    """Run a Gemini embedding call; if Google returns 429 RESOURCE_EXHAUSTED,
    wait once for the server-specified retryDelay and retry only that call."""
    try:
        return fn()
    except Exception as error:
        if not _is_rate_limit_error(error):
            raise
        delay = _extract_retry_delay(error)
        logger.warning(
            "Rate limit hit during %s; waiting %.1fs as requested before retrying once",
            label,
            delay,
        )
        time.sleep(delay)
        return fn()


def _embed_documents_batched(texts: list[str]) -> list[list[float]]:
    start = time.perf_counter()
    vectors: list[list[float]] = []
    total = len(texts)

    for offset in range(0, total, _EMBED_BATCH_SIZE):
        batch = texts[offset:offset + _EMBED_BATCH_SIZE]
        batch_num = (offset // _EMBED_BATCH_SIZE) + 1
        total_batches = (total + _EMBED_BATCH_SIZE - 1) // _EMBED_BATCH_SIZE
        batch_vectors = _run_with_single_rate_limit_wait(
            lambda b=batch: document_embeddings.embed_documents(b, batch_size=len(b)),
            label=f"embed_documents batch {batch_num}/{total_batches} ({len(batch)} chunks)",
        )
        vectors.extend(batch_vectors)

    logger.info(
        "Embedded %d document chunks in %.2fs",
        total,
        time.perf_counter() - start,
    )
    return vectors


def generate_document_embeddings(chunks):
    """
    Convert transcript chunks into numerical vectors.
    """

    texts = [chunk.page_content for chunk in chunks]
    return _embed_documents_batched(texts)


def generate_query_embedding(question):
    """
    Convert a user's question into a numerical vector.
    """

    start = time.perf_counter()
    vector = _run_with_single_rate_limit_wait(
        lambda: query_embeddings.embed_query(question),
        label="embed_query",
    )
    logger.info("Embedded query in %.2fs", time.perf_counter() - start)
    return vector


class GeminiEmbeddingAdapter(Embeddings):

    def embed_documents(self, texts):
        return _embed_documents_batched(texts)

    def embed_query(self, text):
        start = time.perf_counter()
        vector = _run_with_single_rate_limit_wait(
            lambda: query_embeddings.embed_query(text),
            label="embed_query",
        )
        logger.info("Embedded query in %.2fs", time.perf_counter() - start)
        return vector


# Shared embedding interface (compatible with LangChain vector stores)
embeddings = GeminiEmbeddingAdapter()
chroma_embeddings = embeddings
