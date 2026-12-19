from services.llm_service import llm


def generate_answer(final_prompt):
    response = llm.invoke(final_prompt)

    return response.content