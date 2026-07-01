import { useState, useRef } from 'react'
import './UploadModal.css'

function UploadModal({ onClose, onUpload }) {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef(null)

  const handleFile = (f) => {
    setError('')
    const allowed = ['application/pdf', 'text/plain']
    if (!allowed.includes(f.type)) {
      setError('Only PDF and text files are supported')
      return
    }
    if (f.size > 10 * 1024 * 1024) {
      setError('File size must be under 10MB')
      return
    }
    setFile(f)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragActive(true)
  }

  const handleDragLeave = () => {
    setDragActive(false)
  }

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    setError('')
    setStatus('Uploading file...')
    try {
      await onUpload(file, (p) => {
        setProgress(p)
        if (p >= 100) setStatus('Processing document... This may take a moment')
      })
      onClose()
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Upload failed')
      setUploading(false)
      setProgress(0)
      setStatus('')
    }
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Upload Document</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div
          className={`drop-zone ${dragActive ? 'drag-active' : ''} ${file ? 'has-file' : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !file && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
            hidden
          />
          {file ? (
            <div className="file-preview">
              <span className="file-preview-icon">{file.type === 'application/pdf' ? '📄' : '📝'}</span>
              <div className="file-preview-info">
                <span className="file-preview-name">{file.name}</span>
                <span className="file-preview-size">{formatSize(file.size)}</span>
              </div>
              <button className="file-remove" onClick={(e) => { e.stopPropagation(); setFile(null) }}>✕</button>
            </div>
          ) : (
            <div className="drop-zone-content">
              <span className="drop-zone-icon">📁</span>
              <p className="drop-zone-text">Drag and drop your file here</p>
              <p className="drop-zone-hint">or click to browse</p>
              <span className="drop-zone-formats">Supports PDF and TXT files up to 10MB</span>
            </div>
          )}
        </div>

        {error && <div className="upload-error">{error}</div>}

        {uploading && (
          <div className="upload-progress">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="progress-status">{status}</span>
          </div>
        )}

        <div className="modal-actions">
          <button className="btn-cancel" onClick={onClose} disabled={uploading}>Cancel</button>
          <button
            className="btn-upload"
            onClick={handleUpload}
            disabled={!file || uploading}
          >
            {uploading ? 'Processing...' : 'Upload & Process'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default UploadModal
