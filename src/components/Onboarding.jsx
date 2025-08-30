import React, { useState } from 'react'
import { generateFastingPlan } from '../services/openai'

const Onboarding = ({ onComplete }) => {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    weight: '',
    goal: '',
    sleepTime: '',
    wakeTime: '',
    experience: ''
  })

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1)
    } else {
      handleComplete()
    }
  }

  const handleComplete = async () => {
    setLoading(true)
    try {
      const fastingPlan = await generateFastingPlan(formData)
      const userData = {
        ...formData,
        fastingPlan,
        createdAt: new Date().toISOString()
      }
      
      localStorage.setItem('fastflow_user', JSON.stringify(userData))
      onComplete()
    } catch (error) {
      console.error('Error generating fasting plan:', error)
      // Fallback plan
      const fallbackPlan = {
        type: '16:8',
        fastingHours: 16,
        eatingHours: 8,
        startTime: '20:00',
        endTime: '12:00',
        description: 'Fast for 16 hours, eat within an 8-hour window'
      }
      
      const userData = {
        ...formData,
        fastingPlan: fallbackPlan,
        createdAt: new Date().toISOString()
      }
      
      localStorage.setItem('fastflow_user', JSON.stringify(userData))
      onComplete()
    }
    setLoading(false)
  }

  const isStepValid = () => {
    switch (step) {
      case 1:
        return formData.age && formData.gender && formData.weight
      case 2:
        return formData.goal
      case 3:
        return formData.sleepTime && formData.wakeTime
      case 4:
        return formData.experience
      default:
        return false
    }
  }

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <p>Generating your personalized fasting plan...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container fade-in">
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: '#667eea', fontSize: '28px', marginBottom: '10px' }}>
          Welcome to FastFlow
        </h1>
        <p style={{ color: '#718096' }}>
          Let's create your personalized fasting plan
        </p>
        <div style={{ margin: '20px 0' }}>
          <div style={{ 
            background: '#e2e8f0', 
            height: '4px', 
            borderRadius: '2px',
            overflow: 'hidden'
          }}>
            <div style={{
              background: '#667eea',
              height: '100%',
              width: `${(step / 4) * 100}%`,
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>
      </div>

      {step === 1 && (
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>Basic Information</h2>
          
          <div className="input-group">
            <label>Age</label>
            <input
              type="number"
              value={formData.age}
              onChange={(e) => handleInputChange('age', e.target.value)}
              placeholder="Enter your age"
            />
          </div>

          <div className="input-group">
            <label>Gender</label>
            <select
              value={formData.gender}
              onChange={(e) => handleInputChange('gender', e.target.value)}
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="input-group">
            <label>Weight (kg)</label>
            <input
              type="number"
              value={formData.weight}
              onChange={(e) => handleInputChange('weight', e.target.value)}
              placeholder="Enter your weight"
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>Your Goal</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {[
              { value: 'fat_loss', label: '🔥 Fat Loss', desc: 'Lose weight and burn fat' },
              { value: 'energy', label: '⚡ More Energy', desc: 'Boost energy and mental clarity' },
              { value: 'gut_health', label: '🌱 Gut Health', desc: 'Improve digestive health' },
              { value: 'longevity', label: '🧬 Longevity', desc: 'Anti-aging and cellular health' }
            ].map(goal => (
              <button
                key={goal.value}
                className={`btn ${formData.goal === goal.value ? '' : 'btn-outline'}`}
                style={{
                  background: formData.goal === goal.value 
                    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                    : 'white',
                  color: formData.goal === goal.value ? 'white' : '#667eea',
                  border: '2px solid #667eea',
                  textAlign: 'left',
                  padding: '15px'
                }}
                onClick={() => handleInputChange('goal', goal.value)}
              >
                <div style={{ fontWeight: 'bold' }}>{goal.label}</div>
                <div style={{ fontSize: '14px', opacity: 0.8 }}>{goal.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>Sleep Schedule</h2>
          
          <div className="input-group">
            <label>What time do you usually go to sleep?</label>
            <input
              type="time"
              value={formData.sleepTime}
              onChange={(e) => handleInputChange('sleepTime', e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>What time do you usually wake up?</label>
            <input
              type="time"
              value={formData.wakeTime}
              onChange={(e) => handleInputChange('wakeTime', e.target.value)}
            />
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>Fasting Experience</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {[
              { value: 'beginner', label: '🌱 Beginner', desc: 'New to intermittent fasting' },
              { value: 'intermediate', label: '🔥 Intermediate', desc: 'Some experience with fasting' },
              { value: 'advanced', label: '💪 Advanced', desc: 'Experienced faster' }
            ].map(exp => (
              <button
                key={exp.value}
                className={`btn ${formData.experience === exp.value ? '' : 'btn-outline'}`}
                style={{
                  background: formData.experience === exp.value 
                    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                    : 'white',
                  color: formData.experience === exp.value ? 'white' : '#667eea',
                  border: '2px solid #667eea',
                  textAlign: 'left',
                  padding: '15px'
                }}
                onClick={() => handleInputChange('experience', exp.value)}
              >
                <div style={{ fontWeight: 'bold' }}>{exp.label}</div>
                <div style={{ fontSize: '14px', opacity: 0.8 }}>{exp.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        className="btn"
        onClick={handleNext}
        disabled={!isStepValid()}
      >
        {step === 4 ? 'Create My Plan' : 'Next'}
      </button>
    </div>
  )
}

export default Onboarding