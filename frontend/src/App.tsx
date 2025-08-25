import { useState } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [prompt, setPrompt] = useState('')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)

  const handleGenerate = async () => {
    if (!prompt.trim()) return
    
    setLoading(true)
    
    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'}/api/generate`, {
        prompt: prompt
      })
      
      setOutput(JSON.stringify(response.data, null, 2))
    } catch (error) {
      console.error('Error calling API:', error)
      setOutput('Error: Failed to generate content. Please check if the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = () => {
    if (!output) return
    
    const blob = new Blob([output], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'generated-output.json'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="app-container">
      
      <div className="input-section">
        <label htmlFor="prompt">Describe the image you want to generate:</label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter your image description here..."
          rows={4}
          disabled={loading}
        />
        <button 
          onClick={handleGenerate} 
          disabled={!prompt.trim() || loading}
          className="generate-btn"
        >
          {loading ? 'Generating...' : 'Generate'}
        </button>
      </div>

      <div className="output-section">
        <div className="output-header">
          <h3>API Output:</h3>
          {output && (
            <button onClick={handleDownload} className="download-btn">
              Download JSON
            </button>
          )}
        </div>
        <textarea
          value={output}
          readOnly
          placeholder="API output will appear here..."
          rows={15}
          className="output-textarea"
        />
      </div>
    </div>
  )
}

export default App
