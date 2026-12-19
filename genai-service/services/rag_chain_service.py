from langchain_core.runnables import (
    RunnableParallel,
    RunnablePassthrough,
    RunnableLambda
)

from langchain_core.output_parsers import StrOutputParser

from services.prompt_service import prompt
from services.llm_service import llm


# Convert retrieved documents into a single context string
def format_docs(docs):
    return "\n\n".join(
        doc.page_content for doc in docs
    )


def create_rag_chain(retriever):

    # Step 1: Prepare context and question
    parallel_chain = RunnableParallel({
        "context": retriever | RunnableLambda(format_docs),
        "question": RunnablePassthrough()
    })

    # Step 2: Connect prompt, Gemini and output parser
    main_chain = (
        parallel_chain
        | prompt
        | llm
        | StrOutputParser()
    )

    return main_chain