import React from 'react'
import { useUser } from '../context/UserContext'
import { Clock, Target, Calendar, TrendingUp } from 'lucide-react'

const Dashboard = () => {
  const { user, fastingData } = useUser()

  const getCurrentStatus = () => {
    if (fastingData.currentFast) {
      const now = new Date()
      const endTime = new Date(fastingData.currentFast.endTime)
      const startTime = new Date(fastingData.currentFast.startTime)
      
      if (now < endTime) {
        const remaining = endTime - now
        const hours = Math.floor(remaining / (1000 * 60 * 60))
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60))
        return `${hours}h ${minutes}m remaining`
      }
    }
    return 'Not fasting'
  }

  return (
    <div className="container fade-in">
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: '#667eea', fontSize: '24px', marginBottom: '5px' }}>
          Welcome back! 👋
        </h1>
        <p style={{ color: '#718096' }}>
          {getCurrentStatus()}
        </p>
      </div>

      {/* Current Plan Card */}
      <div className="card">
        <h3 style={{ marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Target size={20} color="#667eea" />
          Your Fasting Plan
        </h3>
        <div style={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '20px',
          borderRadius: '12px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '5px' }}>
            {user?.fastingPlan?.type || '16:8'}
          </div>
          <div style={{ opacity: 0.9 }}>
            {user?.fastingPlan?.description || 'Fast for 16 hours, eat within 8 hours'}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-value">{fastingData.totalHoursFasted.toFixed(0)}</div>
          <div className="stat-label">Hours Fasted</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{fastingData.streak}</div>
          <div className="stat-label">Day Streak</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{fastingData.averageDuration.toFixed(1)}h</div>
          <div className="stat-label">Avg Duration</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{fastingData.weeklyScore}</div>
          <div className="stat-label">Weekly Score</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 style={{ marginBottom: '15px' }}>Quick Actions</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button className="btn" style={{ background: '#48bb78' }}>
            <Clock size={16} style={{ marginRight: '8px' }} />
            Start Fasting Timer
          </button>
          <button className="btn" style={{ background: '#ed8936' }}>
            <Calendar size={16} style={{ marginRight: '8px' }} />
            Update Plan
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      {fastingData.fastingHistory.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <TrendingUp size={20} color="#667eea" />
            Recent Fasts
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {fastingData.fastingHistory.slice(-3).reverse().map((fast, index) => {
              const start = new Date(fast.startTime)
              const end = new Date(fast.actualEndTime || fast.endTime)
              const duration = ((end - start) / (1000 * 60 * 60)).toFixed(1)
              
              return (
                <div key={fast.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px',
                  background: '#f7fafc',
                  borderRadius: '8px'
                }}>
                  <div>
                    <div style={{ fontWeight: '600' }}>{fast.type}</div>
                    <div style={{ fontSize: '12px', color: '#718096' }}>
                      {start.toLocaleDateString()}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: '600', color: '#667eea' }}>{duration}h</div>
                    <div style={{ fontSize: '12px', color: '#718096' }}>
                      {fast.status === 'completed' ? '✅' : '⏱️'}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard