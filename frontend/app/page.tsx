'use client'

import { useState, useRef } from 'react'

interface PersonSummary {
  name: string | null
  height: string | null
  weight: string | null
  work: string | null
  education: string | null
}

interface SummaryResponse {
  success: boolean
  data: PersonSummary | null
  error: string | null
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<PersonSummary | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile && selectedFile.name.endsWith('.docx')) {
      setFile(selectedFile)
      setResult(null)
      setError(null)
    } else {
      setError('Please select a .docx file')
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && droppedFile.name.endsWith('.docx')) {
      setFile(droppedFile)
      setResult(null)
      setError(null)
    } else {
      setError('Please drop a .docx file')
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => {
    setDragOver(false)
  }

  const handleSubmit = async () => {
    if (!file) return

    setLoading(true)
    setError(null)
    setResult(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('http://localhost:8000/summarize', {
        method: 'POST',
        body: formData,
      })

      const data: SummaryResponse = await response.json()

      if (data.success && data.data) {
        setResult(data.data)
      } else {
        setError(data.error || 'Failed to process document')
      }
    } catch (err) {
      setError('Failed to connect to the server. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { key: 'name', label: 'Name', icon: '👤' },
    { key: 'height', label: 'Height', icon: '📏' },
    { key: 'weight', label: 'Weight', icon: '⚖️' },
    { key: 'work', label: 'Work', icon: '💼' },
    { key: 'education', label: 'Education', icon: '🎓' },
  ]

  return (
    <main className="container">
      <h1>Person Summary Extractor</h1>
      <p className="subtitle">Upload a .docx file to extract key information using AI</p>

      <div
        className={`upload-area ${dragOver ? 'drag-over' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".docx"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <div className="upload-icon">📄</div>
        <p className="upload-text">
          {file ? file.name : 'Click or drag & drop a .docx file here'}
        </p>
        <p className="upload-hint">Only .docx files are supported</p>
      </div>

      {file && (
        <button
          className={`submit-btn ${loading ? 'loading' : ''}`}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? 'Processing...' : 'Extract Summary'}
        </button>
      )}

      {error && (
        <div className="error-box">
          <span className="error-icon">⚠️</span>
          {error}
        </div>
      )}

      {result && (
        <div className="result-container">
          <h2>Extracted Information</h2>
          <ul className="result-list">
            {fields.map((field) => (
              <li key={field.key} className="result-item">
                <span className="result-icon">{field.icon}</span>
                <span className="result-label">{field.label}:</span>
                <span className="result-value">
                  {result[field.key as keyof PersonSummary] || 'Not found'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <style jsx global>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          padding: 2rem;
        }

        .container {
          max-width: 600px;
          margin: 0 auto;
          background: white;
          border-radius: 16px;
          padding: 2.5rem;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
        }

        h1 {
          text-align: center;
          color: #1a1a2e;
          margin-bottom: 0.5rem;
          font-size: 1.8rem;
        }

        .subtitle {
          text-align: center;
          color: #666;
          margin-bottom: 2rem;
          font-size: 0.95rem;
        }

        .upload-area {
          border: 2px dashed #ddd;
          border-radius: 12px;
          padding: 3rem 2rem;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s ease;
          background: #f8f9fa;
        }

        .upload-area:hover {
          border-color: #667eea;
          background: #f0f1ff;
        }

        .upload-area.drag-over {
          border-color: #667eea;
          background: #e8eaff;
          transform: scale(1.02);
        }

        .upload-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .upload-text {
          color: #333;
          font-weight: 500;
          margin-bottom: 0.5rem;
        }

        .upload-hint {
          color: #999;
          font-size: 0.85rem;
        }

        .submit-btn {
          width: 100%;
          padding: 1rem;
          margin-top: 1.5rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
        }

        .submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .submit-btn.loading {
          background: #999;
        }

        .error-box {
          margin-top: 1.5rem;
          padding: 1rem;
          background: #fee;
          border: 1px solid #fcc;
          border-radius: 8px;
          color: #c00;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .result-container {
          margin-top: 2rem;
          padding: 1.5rem;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          border-radius: 12px;
          border: 1px solid #ddd;
        }

        .result-container h2 {
          color: #333;
          margin-bottom: 1rem;
          font-size: 1.2rem;
          text-align: center;
        }

        .result-list {
          list-style: none;
        }

        .result-item {
          display: flex;
          align-items: flex-start;
          padding: 0.75rem 0;
          border-bottom: 1px solid #ddd;
        }

        .result-item:last-child {
          border-bottom: none;
        }

        .result-icon {
          font-size: 1.2rem;
          margin-right: 0.75rem;
          flex-shrink: 0;
        }

        .result-label {
          font-weight: 600;
          color: #555;
          min-width: 100px;
        }

        .result-value {
          color: #1a1a2e;
          flex: 1;
        }
      `}</style>
    </main>
  )
}
