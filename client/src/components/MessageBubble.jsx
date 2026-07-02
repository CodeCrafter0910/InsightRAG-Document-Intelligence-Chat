import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Citation from './Citation'
import './MessageBubble.css'

function MessageBubble({ message }) {
  const isUser = message.role === 'user'

  return (
    <div className={`message ${isUser ? 'message-user' : 'message-ai'}`}>
      {!isUser && (
        <div className="message-avatar">
          <span>✦</span>
        </div>
      )}
      <div className={`message-content ${isUser ? 'user-content' : 'ai-content'}`}>
        {isUser ? (
          <p>{message.content}</p>
        ) : (
          <div className="markdown-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
            {message.isStreaming && <span className="cursor-blink">▌</span>}
          </div>
        )}
        {!isUser && message.citations && message.citations.length > 0 && !message.isStreaming && (
          <Citation citations={message.citations} />
        )}
      </div>
    </div>
  )
}

export default MessageBubble
