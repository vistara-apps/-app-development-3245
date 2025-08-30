import React, { useState, useEffect, useRef } from 'react'
import { useUser } from '../context/UserContext'
import { chatWithAI } from '../services/openai'
import { Send, Bot, User } from 'lucide-react'

const Chat = () => {
  const { user, fastingData } = useUser()
  const [messages, setMessages] = useState([])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    // Load chat history
    const chatHistory = localStorage.getItem('fastflow_chat')
    if (chatHistory) {
      setMessages(JSON.parse(chatHistory))
    } else {
      // Initial welcome message
      const welcomeMessage = {
        id: Date.now(),
        type: 'bot',
        message: `Hi! I'm your FastFlow AI coach. I'm here to help you with your ${user?.fastingPlan?.type || '16:8'} fasting journey. How are you feeling today?`,
        timestamp: new Date().toISOString()
      }
      setMessages([welcomeMessage])
    }
  }, [user])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Save messages to localStorage
    if (messages.length > 0) {
      localStorage.setItem('fastflow_chat', JSON.stringify(messages))
    }
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return

    const userMessage = {
      id: Date.now(),
      type: 'user',
      message: inputMessage,
      timestamp: new Date().toISOString()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      const context = {
        user,
        fastingData,
        currentMessage: inputMessage,
        chatHistory: messages.slice(-5) // Last 5 messages for context
      }

      const aiResponse = await chatWithAI(context)
      
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        message: aiResponse,
        timestamp: new Date().toISOString()
      }

      setMessages(prev => [...prev, botMessage])
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        message: "I'm having trouble connecting right now. But I'm here to support you! Remember to stay hydrated during your fast and listen to your body. How are you feeling?",
        timestamp: new Date().toISOString()
      }
      setMessages(prev => [...prev, errorMessage])
    }

    setIsLoading(false)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="container fade-in">
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h1 style={{ color: '#667eea', fontSize: '24px', marginBottom: '5px' }}>
          AI Coach Chat
        </h1>
        <p style={{ color: '#718096' }}>
          Get personalized advice and support
        </p>
      </div>

      {/* Chat Container */}
      <div className="chat-container">
        {messages.map(message => (
          <div
            key={message.id}
            className={`chat-message ${message.type}`}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              marginBottom: '15px'
            }}
          >
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: message.type === 'bot' ? '#667eea' : '#48bb78',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '14px',
              flexShrink: 0
            }}>
              {message.type === 'bot' ? <Bot size={16} /> : <User size={16} />}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{
                background: message.type === 'bot' ? '#f7fafc' : '#667eea',
                color: message.type === 'bot' ? '#2d3748' : 'white',
                padding: '12px 16px',
                borderRadius: '16px',
                maxWidth: '100%',
                wordWrap: 'break-word'
              }}>
                {message.message}
              </div>
              <div style={{
                fontSize: '11px',
                color: '#a0aec0',
                marginTop: '4px',
                textAlign: message.type === 'user' ? 'right' : 'left'
              }}>
                {formatTime(message.timestamp)}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="chat-message bot">
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: '#667eea',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white'
            }}>
              <Bot size={16} />
            </div>
            <div className="loading" />
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div style={{
        position: 'fixed',
        bottom: '80px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: '400px',
        padding: '0 20px',
        background: 'white'
      }}>
        <div style={{
          display: 'flex',
          gap: '10px',
          background: 'white',
          border: '2px solid #e2e8f0',
          borderRadius: '25px',
          padding: '8px',
          boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
        }}>
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about fasting..."
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              padding: '8px 12px',
              fontSize: '16px',
              borderRadius: '20px'
            }}
            disabled={isLoading}
          />
          <button
            onClick={sendMessage}
            disabled={!inputMessage.trim() || isLoading}
            style={{
              background: '#667eea',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            <Send size={18} />
          </button>
        </div>
      </div>

      {/* Quick Questions */}
      <div style={{ marginTop: '20px', marginBottom: '100px' }}>
        <h3 style={{ marginBottom: '15px', fontSize: '16px' }}>Quick Questions</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[
            "How do I manage hunger during fasting?",
            "What can I drink while fasting?",
            "How to break my fast properly?",
            "I'm feeling dizzy, what should I do?",
            "Can I exercise while fasting?"
          ].map(question => (
            <button
              key={question}
              onClick={() => {
                setInputMessage(question)
                setTimeout(() => sendMessage(), 100)
              }}
              style={{
                background: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '20px',
                padding: '10px 16px',
                textAlign: 'left',
                color: '#4a5568',
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              disabled={isLoading}
            >
              {question}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Chat