# Person Summary Extractor

Extract key information (Name, Height, Weight, Work, Education) from .docx files using Ollama AI.

## Tech Stack

- **Frontend**: Next.js 14 (App Router)
- **Backend**: FastAPI
- **LLM**: Ollama with gemma2:2b
- **Container**: Docker & Docker Compose

## How It Works

1. User uploads a `.docx` file via the web interface
2. Backend extracts text using `python-docx`
3. Text is sent to Ollama (gemma2:2b) with a structured prompt
4. LLM returns JSON with extracted fields
5. Frontend displays the summary as bullet points

## Extracted Fields

- **Name**: Person's full name
- **Height**: Height (any unit)
- **Weight**: Weight (any unit)
- **Work**: Occupation/Job
- **Education**: Degree/University