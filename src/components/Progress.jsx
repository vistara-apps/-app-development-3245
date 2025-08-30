import React, { useState } from 'react'
import { useUser } from '../context/UserContext'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LineChart, Line } from 'recharts'
import { TrendingUp, Clock, Target, Award } from 'lucide-react'

const Progress = () => {
  const { fastingData } = useUser()
  const [selectedMood, setSelectedMood] = useState('')

  // Generate chart data from fasting history
  const getChartData = () => {
    return fastingData.fastingHistory.slice(-7).map((fast, index) => {
      const start = new Date(fast.startTime)
      const end = new Date(fast.actualEndTime || fast.endTime)
      const duration = (end - start) / (1000 * 60 * 60)
      
      return {
        day: start.toLocaleDateString('en', { weekday: 'short' }),
        hours: duration.toFixed(1),
        date: start.toLocaleDateString()
      }
    })
  }

  const calculateWeeklyScore = () => {
    const thisWeek = fastingData.fastingHistory.filter(fast => {
      const fastDate = new Date(fast.startTime)
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return fastDate >= weekAgo
    })

    const avgDuration = thisWeek.reduce((sum, fast) => {
      const start = new Date(fast.startTime)
      const end = new Date(fast.actualEndTime || fast.endTime)
      return sum + (end - start) / (1000 * 60 * 60)
    }, 0) / thisWeek.length || 0

    const consistency = (thisWeek.length / 7) * 100
    return Math.round((avgDuration / 16) * 50 + consistency * 0.5)
  }

  const saveMoodEntry = () => {
    if (selectedMood) {
      const moodEntry = {
        date: new Date().toISOString(),
        mood: selectedMood,
        fastingHours: fastingData.totalHoursFasted
      }
      
      const moodHistory = JSON.parse(localStorage.getItem('fastflow_mood') || '[]')
      moodHistory.push(moodEntry)
      localStorage.setItem('fastflow_mood', JSON.stringify(moodHistory))
      
      setSelectedMood('')
      alert('Mood saved! 🎉')
    }
  }

  return (
    <div className="container fade-in">
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: '#667eea', fontSize: '24px', marginBottom: '5px' }}>
          Your Progress
        </h1>
        <p style={{ color: '#718096' }}>
          Track your fasting journey
        </p>
      </div>

      {/* Weekly Score Card */}
      <div className="card">
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            width: '80px', 
            height: '80px', 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 15px',
            color: 'white',
            fontSize: '24px',
            fontWeight: 'bold'
          }}>
            {calculateWeeklyScore()}
          </div>
          <h3 style={{ marginBottom: '5px' }}>Weekly Score</h3>
          <p style={{ color: '#718096', fontSize: '14px' }}>
            Based on consistency and duration
          </p>
        </div>
      </div>

      {/* Key Stats */}
      <div className="stat-grid">
        <div className="stat-card">
          <Clock size={20} color="#667eea" style={{ marginBottom: '10px' }} />
          <div className="stat-value">{fastingData.totalHoursFasted.toFixed(0)}</div>
          <div className="stat-label">Total Hours Fasted</div>
        </div>
        <div className="stat-card">
          <Target size={20} color="#48bb78" style={{ marginBottom: '10px' }} />
          <div className="stat-value">{fastingData.averageDuration.toFixed(1)}h</div>
          <div className="stat-label">Average Duration</div>
        </div>
        <div className="stat-card">
          <TrendingUp size={20} color="#ed8936" style={{ marginBottom: '10px' }} />
          <div className="stat-value">{fastingData.streak}</div>
          <div className="stat-label">Current Streak</div>
        </div>
        <div className="stat-card">
          <Award size={20} color="#9f7aea" style={{ marginBottom: '10px' }} />
          <div className="stat-value">{fastingData.fastingHistory.length}</div>
          <div className="stat-label">Completed Fasts</div>
        </div>
      </div>

      {/* Weekly Chart */}
      {fastingData.fastingHistory.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '20px' }}>This Week's Progress</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={getChartData()}>
              <XAxis dataKey="day" />
              <YAxis />
              <Bar dataKey="hours" fill="#667eea" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Mood Tracking */}
      <div className="card">
        <h3 style={{ marginBottom: '15px' }}>How are you feeling today?</h3>
        <div className="mood-selector">
          {[
            { emoji: '😫', value: 'terrible', label: 'Terrible' },
            { emoji: '😔', value: 'bad', label: 'Bad' },
            { emoji: '😐', value: 'okay', label: 'Okay' },
            { emoji: '😊', value: 'good', label: 'Good' },
            { emoji: '🤩', value: 'amazing', label: 'Amazing' }
          ].map(mood => (
            <button
              key={mood.value}
              className={`mood-btn ${selectedMood === mood.value ? 'selected' : ''}`}
              onClick={() => setSelectedMood(mood.value)}
              title={mood.label}
            >
              {mood.emoji}
            </button>
          ))}
        </div>
        
        {selectedMood && (
          <button className="btn" onClick={saveMoodEntry}>
            Save Mood Entry
          </button>
        )}
      </div>

      {/* Achievements */}
      <div className="card">
        <h3 style={{ marginBottom: '15px' }}>Achievements 🏆</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {[
            { 
              title: 'First Fast', 
              desc: 'Complete your first fast',
              achieved: fastingData.fastingHistory.length > 0,
              icon: '🌟'
            },
            { 
              title: 'Week Warrior', 
              desc: 'Fast for 7 days in a row',
              achieved: fastingData.streak >= 7,
              icon: '🔥'
            },
            { 
              title: 'Century Club', 
              desc: 'Fast for 100 total hours',
              achieved: fastingData.totalHoursFasted >= 100,
              icon: '💪'
            },
            { 
              title: 'Consistency King', 
              desc: 'Weekly score above 80',
              achieved: calculateWeeklyScore() >= 80,
              icon: '👑'
            }
          ].map(achievement => (
            <div
              key={achievement.title}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '15px',
                padding: '15px',
                background: achievement.achieved ? '#f0fff4' : '#f7fafc',
                border: achievement.achieved ? '2px solid #48bb78' : '2px solid #e2e8f0',
                borderRadius: '12px',
                opacity: achievement.achieved ? 1 : 0.6
              }}
            >
              <div style={{ fontSize: '24px' }}>{achievement.icon}</div>
              <div>
                <div style={{ fontWeight: 'bold', color: achievement.achieved ? '#48bb78' : '#718096' }}>
                  {achievement.title}
                </div>
                <div style={{ fontSize: '14px', color: '#718096' }}>
                  {achievement.desc}
                </div>
              </div>
              {achievement.achieved && (
                <div style={{ marginLeft: 'auto', color: '#48bb78' }}>✅</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Progress