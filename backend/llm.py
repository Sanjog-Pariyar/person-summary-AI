import requests
import os


OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://host.docker.internal:11434")
MODEL_NAME = os.getenv("MODEL_NAME", "gemma2:2b")


PROMPT_TEMPLATE = """You are an AI assistant that extracts specific information from text about a person.

Extract the following information from the provided text and return ONLY valid JSON (no other text):
- name: The person's full name
- height: The person's height (in any unit mentioned)
- weight: The person's weight (in any unit mentioned)  
- work: The person's work/job/occupation
- education: The person's education/degree/university

If a field is not found, use null.

Return ONLY this JSON format:
{{"name": "...", "height": "...", "weight": "...", "work": "...", "education": "..."}}

Text to analyze:
{text}
"""


def extract_summary(text: str) -> dict:
    prompt = PROMPT_TEMPLATE.format(text=text[:4000])

    try:
        response = requests.post(
            f"{OLLAMA_HOST}/api/generate",
            json={
                "model": MODEL_NAME,
                "prompt": prompt,
                "stream": False,
                "format": "json"
            },
            timeout=120
        )
        response.raise_for_status()
        result = response.json()
        return result.get("response", "{}")
    except requests.exceptions.ConnectionError:
        raise ConnectionError(f"Could not connect to Ollama at {OLLAMA_HOST}. Make sure Ollama is running.")
    except requests.exceptions.Timeout:
        raise TimeoutError("Ollama request timed out. Try a smaller document or a faster model.")
    except Exception as e:
        raise Exception(f"Ollama error: {str(e)}")
