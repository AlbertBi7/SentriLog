import os

import ollama

MODEL_NAME = os.environ.get("SENTRILOG_LLM_MODEL", "llama3.2:1b")


def generate_explanation(prompt: str) -> str:
    if not prompt.strip():
        raise ValueError("Prompt cannot be empty.")
    response = ollama.chat(
        model=MODEL_NAME,
        messages=[{"role": "user", "content": prompt}],
    )
    return response["message"]["content"]
