import { useState, useRef, useEffect } from 'react'
import MessageBubble from './MessageBubble'
import './ChatArea.css'

function ChatArea({ messages, selectedDoc, isLoading, onSendMessage, onClearChat }) {
  const [input, setInput] = useState('')
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (selectedDoc && inputRef.current) {
      inputRef.current.focus()
    }
  }, [selectedDoc])

  const handleSend = () => {
    if (!input.trim() || isLoading) return
    onSendMessage(input.trim())
    setInput('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (!selectedDoc) {
    return (
      <div className="chat-area">
        <div className="chat-empty">
          <div className="empty-icon">✦</div>
          <h2>Welcome to InsightRAG</h2>
          <p>Upload a document and select it from the sidebar to start asking questions about it.</p>
          <div className="empty-features">
            <div className="feature-item">
              <span>📄</span>
              <span>Upload PDF or text files</span>
            </div>
            <div className="feature-item">
              <span>💬</span>
              <span>Ask questions in natural language</span>
            </div>
            <div className="feature-item">
              <span>🎯</span>
              <span>Get answers with source citations</span>
            </div>
            <div className="feature-item">
              <span>⚡</span>
              <span>Real-time streaming responses</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-area">
      <div className="chat-header">
        <div className="chat-header-info">
          <span className="chat-header-icon">📄</span>
          <div>
            <h3>{selectedDoc.originalName}</h3>
            <span className="chat-header-meta">{selectedDoc.totalChunks} chunks indexed</span>
          </div>
        </div>
        {messages.length > 0 && (
          <button className="clear-chat-btn" onClick={onClearChat}>
            Clear Chat
          </button>
        )}
      </div>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="chat-start">
            <p>Ask anything about <strong>{selectedDoc.originalName}</strong></p>
            <span className="chat-start-hint">Your answers will be grounded in the document content</span>
          </div>
        )}
        {messages.map((msg, idx) => (
          <MessageBubble key={idx} message={msg} />
        ))}
        {isLoading && messages.length > 0 && messages[messages.length - 1].role === 'assistant' && messages[messages.length - 1].isStreaming && (
          <div className="typing-indicator">
            <span></span><span></span><span></span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        <div className="chat-input-wrapper">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about your document..."
            rows={1}
            disabled={isLoading}
          />
          <button
            className={`send-btn ${input.trim() && !isLoading ? 'active' : ''}`}
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChatArea
