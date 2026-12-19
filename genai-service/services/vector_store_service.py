
from langchain_community.vectorstores import FAISS

from services.embedding_service import embeddings


def create_vector_store(chunks):

    vector_store = FAISS.from_documents(
        chunks,
        embeddings
    )

    return vector_store


def create_retriever(vector_store):

    retriever = vector_store.as_retriever(
        search_type="similarity",
        search_kwargs={"k": 4}
    )

    return retriever


def retrieve_documents(retriever, question):

    retrieved_docs = retriever.invoke(question)

    return retrieved_docs
