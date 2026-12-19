from langchain_core.prompts import PromptTemplate

prompt = PromptTemplate(
    template="""
You are a helpful assistant.

Answer ONLY from the provided transcript context.
If the context is insufficient, just say you don't know.

Transcript Context:
{context}

Question: {question}
""",
    input_variables=["context", "question"]
)


def create_final_prompt(context, question):
    final_prompt = prompt.invoke({
        "context": context,
        "question": question
    })

    return final_prompt