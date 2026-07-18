import { useState, useRef, useEffect } from 'react'
import { extractTextFromPDF } from '../utils/pdfReader'
import { generateSummary } from '../utils/gemini'

function UploadSection() {
  const [file, setFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [isExtracting, setIsExtracting] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [extractedText, setExtractedText] = useState(null)
  const [numPages, setNumPages] = useState(null)
  const [error, setError] = useState(null)
  const [isTextCollapsed, setIsTextCollapsed] = useState(true)
  const [aiResult, setAiResult] = useState(null)
  const fileInputRef = useRef(null)

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const handleFileSelect = (selectedFile) => {
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile)
      setUploadSuccess(true)
      setError(null)
      setExtractedText(null)
      setNumPages(null)
      extractText(selectedFile)
    } else {
      alert('Please select a PDF file only.')
    }
  }

  const handleBrowseClick = () => {
    fileInputRef.current.click()
  }

  const handleFileInputChange = (e) => {
    const selectedFile = e.target.files[0]
    handleFileSelect(selectedFile)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    handleFileSelect(droppedFile)
  }

  const extractText = async (pdfFile) => {
    setIsExtracting(true)
    setError(null)
    try {
      const result = await extractTextFromPDF(pdfFile)
      setExtractedText(result.text)
      setNumPages(result.numPages)
      // Automatically generate AI summary after extraction
      await generateAISummary(result.text)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsExtracting(false)
    }
  }

  const generateAISummary = async (text) => {
    setIsGenerating(true)
    try {
      const result = await generateSummary(text)
      setAiResult(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleRemoveFile = () => {
    setFile(null)
    setUploadSuccess(false)
    setExtractedText(null)
    setNumPages(null)
    setError(null)
    setIsTextCollapsed(true)
    setAiResult(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <section className="px-6 py-20">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-12 border border-white/20 shadow-2xl">
          {!file ? (
            <div 
              className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer ${
                isDragging 
                  ? 'border-purple-400 bg-purple-500/10' 
                  : 'border-purple-400/50 hover:border-purple-400'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={handleBrowseClick}
            >
              <div className="flex flex-col items-center gap-6">
                <div className="w-20 h-20 bg-purple-500/30 rounded-full flex items-center justify-center">
                  <svg className="w-10 h-10 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-2xl font-semibold text-white">
                    Drag & Drop your notes here
                  </h3>
                  <p className="text-purple-200">
                    Supported Format: PDF
                  </p>
                </div>
                
                <button 
                  className="px-8 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-semibold rounded-full hover:from-purple-600 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleBrowseClick()
                  }}
                >
                  Browse PDF
                </button>
                
                <input 
                  ref={fileInputRef}
                  type="file" 
                  accept=".pdf,application/pdf"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {uploadSuccess && !error && (
                <div className="flex items-center gap-3 bg-green-500/20 border border-green-500/30 rounded-xl p-4">
                  <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-green-300 font-medium">File uploaded successfully!</span>
                </div>
              )}
              
              {error && (
                <div className="flex items-center gap-3 bg-red-500/20 border border-red-500/30 rounded-xl p-4">
                  <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-red-300 font-medium">Error: {error}</span>
                </div>
              )}
              
              <div className="bg-white/10 rounded-2xl p-6 border border-white/10">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-purple-500/30 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="text-lg font-semibold text-white truncate">{file.name}</h4>
                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-purple-200">
                      <span>Size: {formatFileSize(file.size)}</span>
                      <span>Pages: {isExtracting ? 'Extracting...' : numPages || 'Processing...'}</span>
                    </div>
                  </div>
                  
                  <button 
                    onClick={handleRemoveFile}
                    className="p-2 hover:bg-red-500/20 rounded-lg transition-colors duration-200"
                    title="Remove file"
                  >
                    <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
              
              {isExtracting && (
                <div className="flex items-center justify-center gap-3 py-8">
                  <div className="w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-purple-200">Extracting text from PDF...</span>
                </div>
              )}
              
              {isGenerating && (
                <div className="flex items-center justify-center gap-3 py-8">
                  <div className="w-6 h-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-purple-200">Generating AI summary...</span>
                </div>
              )}
              
              {aiResult && !isGenerating && (
                <div className="mt-6 space-y-6">
                  {/* Summary Card */}
                  <div className="bg-gradient-to-br from-purple-500/20 to-indigo-500/20 rounded-2xl p-6 border border-purple-400/30">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-purple-500/30 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <h3 className="text-xl font-semibold text-white">Summary</h3>
                    </div>
                    <p className="text-purple-100 leading-relaxed">{aiResult.summary}</p>
                  </div>
                  
                  {/* Key Points Card */}
                  <div className="bg-gradient-to-br from-indigo-500/20 to-blue-500/20 rounded-2xl p-6 border border-indigo-400/30">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-indigo-500/30 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                      <h3 className="text-xl font-semibold text-white">Key Points</h3>
                    </div>
                    <ul className="space-y-3">
                      {aiResult.keyPoints.map((point, index) => (
                        <li key={index} className="flex items-start gap-3 text-indigo-100">
                          <span className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0"></span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  {/* Important Topics Card */}
                  <div className="bg-gradient-to-br from-pink-500/20 to-purple-500/20 rounded-2xl p-6 border border-pink-400/30">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-pink-500/30 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-pink-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                      </div>
                      <h3 className="text-xl font-semibold text-white">Important Topics</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {aiResult.topics.map((topic, index) => (
                        <span key={index} className="px-4 py-2 bg-pink-500/30 text-pink-200 rounded-full text-sm border border-pink-400/30">
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              
              {extractedText && !isExtracting && (
                <div className="mt-6">
                  <button 
                    onClick={() => setIsTextCollapsed(!isTextCollapsed)}
                    className="w-full flex items-center justify-between bg-white/10 hover:bg-white/15 rounded-xl p-4 border border-white/10 transition-colors duration-200"
                  >
                    <div className="flex items-center gap-3">
                      <svg className={`w-5 h-5 text-purple-300 transition-transform duration-200 ${isTextCollapsed ? '' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                      <span className="text-white font-medium">View Extracted Text</span>
                    </div>
                    <span className="text-sm text-purple-200">{numPages} pages</span>
                  </button>
                  
                  {!isTextCollapsed && (
                    <div className="mt-4 bg-white/5 rounded-xl p-6 border border-white/10 max-h-96 overflow-y-auto">
                      <pre className="text-sm text-purple-100 whitespace-pre-wrap font-mono leading-relaxed">
                        {extractedText}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-purple-200">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <span>Your files are processed securely and never stored</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default UploadSection
