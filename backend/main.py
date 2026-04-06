from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import json
from parser import extract_text_from_docx
from llm import extract_summary
from schemas import SummaryResponse, PersonSummary

app = FastAPI(title="Person Summary API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"message": "Person Summary API", "version": "1.0.0"}


@app.post("/summarize", response_model=SummaryResponse)
async def summarize_document(file: UploadFile = File(...)):
    if not file.filename.endswith(".docx"):
        raise HTTPException(status_code=400, detail="Only .docx files are supported")

    try:
        content = await file.read()
        text = extract_text_from_docx(content)

        if not text.strip():
            return SummaryResponse(
                success=False,
                error="No text content found in the document"
            )

        raw_response = extract_summary(text)
        data = json.loads(raw_response)

        return SummaryResponse(
            success=True,
            data=PersonSummary(
                name=data.get("name"),
                height=data.get("height"),
                weight=data.get("weight"),
                work=data.get("work"),
                education=data.get("education")
            )
        )

    except json.JSONDecodeError:
        return SummaryResponse(
            success=False,
            error="Failed to parse LLM response. Try again with a clearer document."
        )
    except ConnectionError as e:
        return SummaryResponse(
            success=False,
            error=str(e)
        )
    except TimeoutError as e:
        return SummaryResponse(
            success=False,
            error=str(e)
        )
    except Exception as e:
        return SummaryResponse(
            success=False,
            error=f"An unexpected error occurred: {str(e)}"
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
