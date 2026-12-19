import logging
import time

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from services.document_service import create_document
from services.text_splitter_service import split_document
from services.vector_store_service import (
    create_vector_store,
    create_retriever
)
from services.rag_chain_service import create_rag_chain

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("videoquery.api")

app = FastAPI(
    title="VideoQuery GenAI Service",
    description="RAG-based YouTube video question answering API",
    version="1.0.0"
)


# Request structure
class AskRequest(BaseModel):
    transcript: str
    video_id: str
    video_url: str
    question: str


@app.get("/")
def home():
    return {
        "message": "VideoQuery GenAI Service is running!"
    }


@app.post("/api/rag/ask")
def ask_question(request: AskRequest):
    request_start = time.perf_counter()
    logger.info(
        "RAG request started: video_id=%s transcript_chars=%d",
        request.video_id,
        len(request.transcript),
    )

    try:
        # Step 1: Create document
        step_start = time.perf_counter()
        document = create_document(
            request.transcript,
            request.video_id,
            request.video_url
        )
        logger.info("Stage 1 (document) completed in %.3fs", time.perf_counter() - step_start)

        # Step 2: Split document
        step_start = time.perf_counter()
        chunks = split_document(document)
        logger.info(
            "Stage 2 (split) completed in %.3fs: %d chunks",
            time.perf_counter() - step_start,
            len(chunks),
        )

        # Step 3: Create FAISS vector store
        step_start = time.perf_counter()
        vector_store = create_vector_store(chunks)
        logger.info("Stage 3 (faiss+embeddings) completed in %.2fs", time.perf_counter() - step_start)

        # Step 4: Create retriever
        step_start = time.perf_counter()
        retriever = create_retriever(vector_store)
        logger.info("Stage 4 (retriever) completed in %.3fs", time.perf_counter() - step_start)

        # Step 5: Create RAG chain
        step_start = time.perf_counter()
        rag_chain = create_rag_chain(retriever)
        logger.info("Stage 5 (rag_chain) completed in %.3fs", time.perf_counter() - step_start)

        # Step 6: Generate answer
        step_start = time.perf_counter()
        answer = str(rag_chain.invoke(request.question))
        logger.info(
            "Stage 6 (retrieve+generate) completed in %.2fs; total=%.2fs",
            time.perf_counter() - step_start,
            time.perf_counter() - request_start,
        )

        return {
            "success": True,
            "video_id": request.video_id,
            "question": request.question,
            "answer": answer
        }

    except Exception as error:
        message = str(error)
        logger.exception(
            "RAG request failed after %.2fs for video_id=%s",
            time.perf_counter() - request_start,
            request.video_id,
        )
        status_code = 429 if ("429" in message or "RESOURCE_EXHAUSTED" in message) else 500
        raise HTTPException(
            status_code=status_code,
            detail=message
        )