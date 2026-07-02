import { useState } from 'react'
import './Citation.css'

function Citation({ citations }) {
  const [expanded, setExpanded] = useState(false)

  if (!citations || citations.length === 0) return null

  const formatScore = (score) => {
    if (!score) return ''
    return `${Math.round(score * 100)}% match`
  }

  return (
    <div className="citations">
      <button className="citations-toggle" onClick={() => setExpanded(!expanded)}>
        <span className="citations-icon">📎</span>
        <span>{citations.length} source{citations.length > 1 ? 's' : ''} referenced</span>
        <span className={`citations-arrow ${expanded ? 'open' : ''}`}>▾</span>
      </button>
      {expanded && (
        <div className="citations-list">
          {citations.map((cite, idx) => (
            <div key={idx} className="citation-item">
              <div className="citation-header">
                <span className="citation-badge">Source {idx + 1}</span>
                {cite.score && <span className="citation-score">{formatScore(cite.score)}</span>}
              </div>
              <p className="citation-text">{cite.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Citation
