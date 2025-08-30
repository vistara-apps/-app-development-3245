import React, { useState, useEffect } from 'react'
import { useUser } from '../context/UserContext'
import { Play, Pause, Square } from 'lucide-react'

const Timer = () => {
  const { user, fastingData, startFast, endFast } = useUser()
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [isActive, setIsActive] = useState(false)

  useEffect(() => {
    let interval = null
    
    if (fastingData.currentFast) {
      const endTime = new Date(fastingData.currentFast.endTime)
      const now = new Date()
      
      if (now < endTime) {
        setIsActive(true)
        interval = setInterval(() => {
          const remaining = endTime - new Date()
          if (remaining > 0) {
            setTimeRemaining(remaining)
          } else {
            setTimeRemaining(0)
            setIsActive(false)
            endFast()
          }
        }, 1000)
      } else {
        setIsActive(false)
        setTimeRemaining(0)
      }
    } else {
      setIsActive(false)
      setTimeRemaining(0)
    }

    return () => clearInterval(interval)
  }, [fastingData.currentFast, endFast])

  const formatTime = (milliseconds) => {
    const hours = Math.floor(milliseconds / (1000 * 60 * 60))
    const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((milliseconds % (1000 * 60)) / 1000)
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }

  const getProgress = () => {
    if (!fastingData.currentFast) return 0
    
    const startTime = new Date(fastingData.currentFast.startTime)
    const endTime = new Date(fastingData.currentFast.endTime)
    const now = new Date()
    
    const totalDuration = endTime - startTime
    const elapsed = now - startTime
    
    return Math.min((elapsed / totalDuration) * 100, 100)
  }

  const handleStartFast = () => {
    const fastingHours = user?.fastingPlan?.fastingHours || 16
    startFast(user?.fastingPlan?.type || '16:8', fastingHours)
  }

  const handleEndFast = () => {
    endFast()
    setIsActive(false)
    setTimeRemaining(0)
  }

  return (
    <div className="container fade-in">
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: '#667eea', fontSize: '24px', marginBottom: '5px' }}>
          Fasting Timer
        </h1>
        <p style={{ color: '#718096' }}>
          {user?.fastingPlan?.type || '16:8'} Intermittent Fasting
        </p>
      </div>

      {/* Timer Circle */}
      <div 
        className="timer-circle"
        style={{
          background: `conic-gradient(#667eea ${getProgress() * 3.6}deg, #e2e8f0 ${getProgress() * 3.6}deg)`
        }}
      >
        <div className="timer-inner">
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#667eea' }}>
            {formatTime(timeRemaining)}
          </div>
          <div style={{ fontSize: '14px', color: '#718096', marginTop: '5px' }}>
            {isActive ? 'Time Remaining' : 'Ready to Start'}
          </div>
        </div>
      </div>

      {/* Status Card */}
      <div className="card">
        <div style={{ textAlign: 'center' }}>
          <h3 style={{ marginBottom: '15px' }}>
            {isActive ? '🚀 Fasting in Progress' : '⏱️ Ready to Fast'}
          </h3>
          
          {isActive && fastingData.currentFast && (
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '14px', color: '#718096', marginBottom: '5px' }}>
                Started: {new Date(fastingData.currentFast.startTime).toLocaleTimeString()}
              </div>
              <div style={{ fontSize: '14px', color: '#718096' }}>
                Target End: {new Date(fastingData.currentFast.endTime).toLocaleTimeString()}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            {!isActive ? (
              <button className="btn" onClick={handleStartFast}>
                <Play size={16} style={{ marginRight: '8px' }} />
                Start Fast
              </button>
            ) : (
              <button className="btn" onClick={handleEndFast} style={{ background: '#e53e3e' }}>
                <Square size={16} style={{ marginRight: '8px' }} />
                End Fast
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Fast Types */}
      <div className="card">
        <h3 style={{ marginBottom: '15px' }}>Quick Start Options</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {[
            { type: '14:10', hours: 14, desc: 'Beginner friendly' },
            { type: '16:8', hours: 16, desc: 'Most popular' },
            { type: '18:6', hours: 18, desc: 'Intermediate' },
            { type: '20:4', hours: 20, desc: 'Advanced' },
            { type: 'OMAD', hours: 23, desc: 'One meal a day' }
          ].map(fast => (
            <button
              key={fast.type}
              className="btn"
              style={{
                background: user?.fastingPlan?.type === fast.type 
                  ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                  : 'white',
                color: user?.fastingPlan?.type === fast.type ? 'white' : '#667eea',
                border: '2px solid #667eea',
                textAlign: 'left'
              }}
              onClick={() => !isActive && startFast(fast.type, fast.hours)}
              disabled={isActive}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 'bold' }}>{fast.type}</div>
                  <div style={{ fontSize: '12px', opacity: 0.8 }}>{fast.desc}</div>
                </div>
                <div style={{ fontSize: '14px' }}>{fast.hours}h</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Timer