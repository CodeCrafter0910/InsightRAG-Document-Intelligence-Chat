import { useState, useEffect, useCallback } from 'react'
import Sidebar from './components/Sidebar'
import ChatArea from './components/ChatArea'
import UploadModal from './components/UploadModal'
import { useChat } from './hooks/useChat'
import { getDocuments, uploadDocument, deleteDocument } from './api/api'
import './App.css'

function App() {
  const [documents, setDocuments] = useState([])
  const [selectedDoc, setSelectedDoc] = useState(null)
  const [showUpload, setShowUpload] = useState(false)
  const { getMessages, sendMessage, clearChat, isLoading } = useChat()

  const fetchDocuments = useCallback(async () => {
    try {
      const data = await getDocuments()
      setDocuments(data.documents)
    } catch (err) {
      setDocuments([])
    }
  }, [])

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  const handleUpload = async (file, onProgress) => {
    const data = await uploadDocument(file, onProgress)
    await fetchDocuments()
    setSelectedDoc(data.document)
  }

  const handleDelete = async (id) => {
    await deleteDocument(id)
    if (selectedDoc && selectedDoc._id === id) {
      setSelectedDoc(null)
    }
    await fetchDocuments()
  }

  const handleSend = (question) => {
    if (selectedDoc) {
      sendMessage(question, selectedDoc._id)
    }
  }

  const handleClearChat = () => {
    if (selectedDoc) {
      clearChat(selectedDoc._id)
    }
  }

  const messages = selectedDoc ? getMessages(selectedDoc._id) : []

  return (
    <div className="app">
      <Sidebar
        documents={documents}
        selectedDoc={selectedDoc}
        onSelectDoc={setSelectedDoc}
        onUploadClick={() => setShowUpload(true)}
        onDeleteDoc={handleDelete}
      />
      <main className="app-main">
        <ChatArea
          messages={messages}
          selectedDoc={selectedDoc}
          isLoading={isLoading}
          onSendMessage={handleSend}
          onClearChat={handleClearChat}
        />
      </main>
      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onUpload={handleUpload}
        />
      )}
    </div>
  )
}

export default App
