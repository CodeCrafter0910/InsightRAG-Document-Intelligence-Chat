import { useState, useCallback, useRef } from 'react'
import { askQuestionStream } from '../api/api'

export function useChat() {
  const [chatHistories, setChatHistories] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const abortRef = useRef(false)

  const getMessages = useCallback((documentId) => {
    if (!documentId) return []
    return chatHistories[documentId] || []
  }, [chatHistories])

  const addMessage = useCallback((documentId, message) => {
    setChatHistories(prev => {
      const current = prev[documentId] || []
      return { ...prev, [documentId]: [...current, message] }
    })
  }, [])

  const updateLastMessage = useCallback((documentId, updater) => {
    setChatHistories(prev => {
      const current = prev[documentId] || []
      if (current.length === 0) return prev
      const updated = [...current]
      const last = { ...updated[updated.length - 1] }
      updater(last)
      updated[updated.length - 1] = last
      return { ...prev, [documentId]: updated }
    })
  }, [])

  const sendMessage = useCallback(async (question, documentId) => {
    if (!question.trim() || !documentId || isLoading) return

    abortRef.current = false

    const userMessage = { role: 'user', content: question }
    addMessage(documentId, userMessage)

    const aiMessage = { role: 'assistant', content: '', citations: [], isStreaming: true }
    addMessage(documentId, aiMessage)

    setIsLoading(true)

    const history = (chatHistories[documentId] || []).map(m => ({
      role: m.role,
      content: m.content
    }))

    await askQuestionStream(
      question,
      documentId,
      history,
      (token) => {
        if (abortRef.current) return
        updateLastMessage(documentId, (msg) => {
          msg.content += token
        })
      },
      (citations) => {
        if (abortRef.current) return
        updateLastMessage(documentId, (msg) => {
          msg.citations = citations
        })
      },
      () => {
        updateLastMessage(documentId, (msg) => {
          msg.isStreaming = false
        })
        setIsLoading(false)
      },
      (error) => {
        updateLastMessage(documentId, (msg) => {
          msg.content = `Something went wrong: ${error}`
          msg.isStreaming = false
        })
        setIsLoading(false)
      }
    )
  }, [isLoading, chatHistories, addMessage, updateLastMessage])

  const clearChat = useCallback((documentId) => {
    setChatHistories(prev => {
      const updated = { ...prev }
      delete updated[documentId]
      return updated
    })
  }, [])

  const stopGeneration = useCallback(() => {
    abortRef.current = true
    setIsLoading(false)
  }, [])

  return {
    getMessages,
    sendMessage,
    clearChat,
    stopGeneration,
    isLoading
  }
}
