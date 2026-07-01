import { useState } from 'react'
import './Sidebar.css'

function Sidebar({ documents, selectedDoc, onSelectDoc, onUploadClick, onDeleteDoc }) {
  const [hoveredId, setHoveredId] = useState(null)

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    const diffDays = Math.floor(diffHours / 24)
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  const getFileIcon = (fileType) => {
    return fileType === 'application/pdf' ? '📄' : '📝'
  }

  const truncateName = (name, maxLen = 24) => {
    if (name.length <= maxLen) return name
    return name.substring(0, maxLen - 3) + '...'
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="logo-icon">✦</span>
          <h1>InsightRAG</h1>
        </div>
        <p className="sidebar-tagline">Chat with your documents</p>
      </div>

      <button className="upload-btn" onClick={onUploadClick}>
        <span className="upload-btn-icon">+</span>
        Upload Document
      </button>

      <div className="documents-list">
        <div className="documents-label">Your Documents</div>
        {documents.length === 0 && (
          <div className="no-docs">
            <span className="no-docs-icon">📂</span>
            <p>No documents yet</p>
            <p className="no-docs-hint">Upload a PDF or text file to get started</p>
          </div>
        )}
        {documents.map(doc => (
          <div
            key={doc._id}
            className={`doc-item ${selectedDoc && selectedDoc._id === doc._id ? 'active' : ''}`}
            onClick={() => onSelectDoc(doc)}
            onMouseEnter={() => setHoveredId(doc._id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            <span className="doc-icon">{getFileIcon(doc.fileType)}</span>
            <div className="doc-info">
              <span className="doc-name">{truncateName(doc.originalName)}</span>
              <span className="doc-meta">{doc.totalChunks} chunks · {formatDate(doc.uploadedAt)}</span>
            </div>
            {hoveredId === doc._id && (
              <button
                className="doc-delete"
                onClick={(e) => {
                  e.stopPropagation()
                  onDeleteDoc(doc._id)
                }}
              >
                🗑️
              </button>
            )}
          </div>
        ))}
      </div>
    </aside>
  )
}

export default Sidebar
