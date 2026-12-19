
from langchain_text_splitters import RecursiveCharacterTextSplitter


def split_document(document):

    # Larger chunks stay well within gemini-embedding-001 limits while
    # drastically reducing embedding API calls on long videos.
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=3500,
        chunk_overlap=350,
        length_function=len
    )

    chunks = text_splitter.split_documents([document])

    # Add chunk index to metadata
    for index, chunk in enumerate(chunks):
        chunk.metadata["chunk_index"] = index

    return chunks
