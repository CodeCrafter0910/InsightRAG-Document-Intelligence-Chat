import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || ''

const api = axios.create({
  baseURL: `${API_BASE}/api`
})

export async function uploadDocument(file, onProgress) {
  const formData = new FormData()
  formData.append('document', file)
  const response = await api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total))
      }
    }
  })
  return response.data
}

export async function getDocuments() {
  const response = await api.get('/documents')
  return response.data
}

export async function deleteDocument(id) {
  const response = await api.delete(`/documents/${id}`)
  return response.data
}

export async function askQuestion(question, documentId, history = []) {
  const response = await api.post('/chat/ask', { question, documentId, history })
  return response.data
}

export async function askQuestionStream(question, documentId, history = [], onToken, onCitations, onDone, onError) {
  try {
    const response = await fetch(`${API_BASE}/api/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, documentId, history })
    })

    if (!response.ok) {
      let errorMessage = 'Failed to get response';
      try {
        const text = await response.text();
        try {
          const errorJson = JSON.parse(text);
          errorMessage = errorJson.error || errorMessage;
        } catch (e) {
          errorMessage = text || `HTTP Error ${response.status}`;
        }
      } catch (e) {
        errorMessage = `HTTP Error ${response.status}`;
      }
      throw new Error(errorMessage);
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        const data = line.slice(6)
        if (data === '[DONE]') {
          if (onDone) onDone()
          return
        }
        try {
          const parsed = JSON.parse(data)
          if (parsed.type === 'token' && onToken) {
            onToken(parsed.token)
          } else if (parsed.type === 'citations' && onCitations) {
            onCitations(parsed.citations)
          } else if (parsed.type === 'done') {
            if (onDone) onDone()
            return
          } else if (parsed.type === 'error' && onError) {
            onError(parsed.error)
            return
          }
        } catch (e) {
          continue
        }
      }
    }
    if (onDone) onDone()
  } catch (err) {
    if (onError) onError(err.message)
  }
}
