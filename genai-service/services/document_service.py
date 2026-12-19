
from langchain_core.documents import Document


def create_document(transcript, video_id, video_url):
    """
    Convert a YouTube transcript into a LangChain Document.
    """

    document = Document(
        page_content=transcript,
        metadata={
            "video_id": video_id,
            "video_url": video_url,
            "source": "youtube"
        }
    )

    return document
