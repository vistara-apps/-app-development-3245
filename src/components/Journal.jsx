import React, { useState, useEffect } from 'react'
import { Mic, MicOff, Save, Calendar, Clock } from 'lucide-react'

const Journal = () => {
  const [isRecording, setIsRecording] = useState(false)
  const [journalEntry, setJournalEntry] = useState('')
  const [journalHistory, setJournalHistory] = useState([])
  const [recognition, setRecognition] = useState(null)

  useEffect(() => {
    // Load journal history
    const history = localStorage.getItem('fastflow_journal')
    if (history) {
      setJournalHistory(JSON.parse(history))
    }

    // Initialize speech recognition
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      const recognitionInstance = new SpeechRecognition()
      
      recognitionInstance.continuous = true
      recognitionInstance.interimResults = true
      recognitionInstance.lang = 'en-US'

      recognitionInstance.onresult = (event) => {
        let transcript = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript
        }
        setJournalEntry(transcript)
      }

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        setIsRecording(false)
      }

      recognitionInstance.onend = () => {
        setIsRecording(false)
      }

      setRecognition(recognitionInstance)
    }
  }, [])

  const toggleRecording = () => {
    if (!recognition) {
      alert('Speech recognition is not supported in your browser')
      return
    }

    if (isRecording) {
      recognition.stop()
      setIsRecording(false)
    } else {
      recognition.start()
      setIsRecording(true)
    }
  }

  const saveEntry = () => {
    if (!journalEntry.trim()) return

    const entry = {
      id: Date.now(),
      content: journalEntry,
      timestamp: new Date().toISOString(),
      mood: getCurrentMood(),
      fastingStatus: getFastingStatus()
    }

    const newHistory = [entry, ...journalHistory]
    setJournalHistory(newHistory)
    localStorage.setItem('fastflow_journal', JSON.stringify(newHistory))
    
    setJournalEntry('')
    alert('Journal entry saved! 📝')
  }

  const getCurrentMood = () => {
    const moodHistory = JSON.parse(localStorage.getItem('fastflow_mood') || '[]')
    const today = new Date().toDateString()
    const todayMood = moodHistory.find(entry => 
      new Date(entry.date).toDateString() === today
    )
    return todayMood?.mood || 'Not recorded'
  }

  const getFastingStatus = () => {
    const fastingData = JSON.parse(localStorage.getItem('fastflow_fasting') || '{}')
    return fastingData.currentFast ? 'Fasting' : 'Not fasting'
  }

  const formatDate = (timestamp) => {
    const date = new Date(timestamp)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })
    }
  }

  return (
    <div className="container fade-in">
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: '#667eea', fontSize: '24px', marginBottom: '5px' }}>
          Voice Journal
        </h1>
        <p style={{ color: '#718096' }}>
          Record your fasting journey
        </p>
      </div>

      {/* Recording Interface */}
      <div className="card">
        <h3 style={{ marginBottom: '15px' }}>New Entry</h3>
        
        <textarea
          value={journalEntry}
          onChange={(e) => setJournalEntry(e.target.value)}
          placeholder="How are you feeling? What's on your mind about your fasting journey?"
          style={{
            width: '100%',
            minHeight: '120px',
            padding: '12px',
            border: '2px solid #e2e8f0',
            borderRadius: '12px',
            fontSize: '16px',
            resize: 'vertical',
            marginBottom: '15px'
          }}
        />

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={toggleRecording}
            style={{
              background: isRecording ? '#e53e3e' : '#48bb78',
              color: 'white',
              border: 'none',
              padding: '12px',
              borderRadius: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flex: 1
            }}
          >
            {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
            {isRecording ? 'Stop Recording' : 'Start Recording'}
          </button>
          
          <button
            onClick={saveEntry}
            disabled={!journalEntry.trim()}
            className="btn"
            style={{ flex: 1 }}
          >
            <Save size={16} style={{ marginRight: '8px' }} />
            Save Entry
          </button>
        </div>

        {isRecording && (
          <div style={{
            marginTop: '15px',
            padding: '10px',
            background: '#fff5f5',
            border: '1px solid #fed7d7',
            borderRadius: '8px',
            textAlign: 'center',
            color: '#c53030'
          }}>
            🎤 Recording... Speak naturally about your fasting experience
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="card">
        <h3 style={{ marginBottom: '15px' }}>Journal Prompts</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[
            "How do I feel physically during my fast?",
            "What mental changes have I noticed?",
            "What challenged me today?",
            "What am I grateful for in my journey?",
            "How has fasting impacted my energy levels?"
          ].map(prompt => (
            <button
              key={prompt}
              onClick={() => setJournalEntry(prompt + '\n\n')}
              style={{
                background: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '10px',
                textAlign: 'left',
                color: '#4a5568',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Journal History */}
      {journalHistory.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '15px' }}>Recent Entries</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {journalHistory.slice(0, 5).map(entry => {
              const formatted = formatDate(entry.timestamp)
              return (
                <div
                  key={entry.id}
                  style={{
                    padding: '15px',
                    background: '#f7fafc',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '10px'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '12px',
                      color: '#718096'
                    }}>
                      <Calendar size={14} />
                      {formatted.date}
                      <Clock size={14} />
                      {formatted.time}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#667eea',
                      background: 'white',
                      padding: '4px 8px',
                      borderRadius: '12px'
                    }}>
                      {entry.fastingStatus}
                    </div>
                  </div>
                  <p style={{
                    color: '#2d3748',
                    lineHeight: '1.5',
                    marginBottom: '8px'
                  }}>
                    {entry.content}
                  </p>
                  {entry.mood !== 'Not recorded' && (
                    <div style={{
                      fontSize: '12px',
                      color: '#9f7aea',
                      textAlign: 'right'
                    }}>
                      Mood: {entry.mood}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Journal Statistics */}
      <div className="card">
        <h3 style={{ marginBottom: '15px' }}>Journal Stats</h3>
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-value">{journalHistory.length}</div>
            <div className="stat-label">Total Entries</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {journalHistory.filter(entry => 
                new Date(entry.timestamp).toDateString() === new Date().toDateString()
              ).length}
            </div>
            <div className="stat-label">Today's Entries</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {journalHistory.filter(entry => {
                const entryDate = new Date(entry.timestamp)
                const weekAgo = new Date()
                weekAgo.setDate(weekAgo.getDate() - 7)
                return entryDate >= weekAgo
              }).length}
            </div>
            <div className="stat-label">This Week</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {Math.round(journalHistory.reduce((sum, entry) => 
                sum + entry.content.split(' ').length, 0) / journalHistory.length || 0
              )}
            </div>
            <div className="stat-label">Avg Words</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Journal