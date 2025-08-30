import React, { createContext, useContext, useState, useEffect } from 'react'

const UserContext = createContext()

export const useUser = () => {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [fastingData, setFastingData] = useState({
    currentFast: null,
    fastingHistory: [],
    weeklyScore: 0,
    totalHoursFasted: 0,
    averageDuration: 0,
    streak: 0
  })

  useEffect(() => {
    // Load user data from localStorage
    const userData = localStorage.getItem('fastflow_user')
    const fastingDataStored = localStorage.getItem('fastflow_fasting')
    
    if (userData) {
      setUser(JSON.parse(userData))
    }
    
    if (fastingDataStored) {
      setFastingData(JSON.parse(fastingDataStored))
    }
  }, [])

  const updateUser = (userData) => {
    setUser(userData)
    localStorage.setItem('fastflow_user', JSON.stringify(userData))
  }

  const updateFastingData = (data) => {
    const newData = { ...fastingData, ...data }
    setFastingData(newData)
    localStorage.setItem('fastflow_fasting', JSON.stringify(newData))
  }

  const startFast = (type, duration) => {
    const fastStart = new Date()
    const currentFast = {
      id: Date.now(),
      type,
      duration: duration * 60 * 60 * 1000, // Convert hours to milliseconds
      startTime: fastStart.toISOString(),
      endTime: new Date(fastStart.getTime() + duration * 60 * 60 * 1000).toISOString(),
      status: 'active'
    }
    
    updateFastingData({ currentFast })
  }

  const endFast = () => {
    if (fastingData.currentFast) {
      const completedFast = {
        ...fastingData.currentFast,
        actualEndTime: new Date().toISOString(),
        status: 'completed'
      }
      
      const newHistory = [...fastingData.fastingHistory, completedFast]
      const totalHours = newHistory.reduce((sum, fast) => {
        const start = new Date(fast.startTime)
        const end = new Date(fast.actualEndTime || fast.endTime)
        return sum + (end - start) / (1000 * 60 * 60)
      }, 0)
      
      updateFastingData({
        currentFast: null,
        fastingHistory: newHistory,
        totalHoursFasted: totalHours,
        averageDuration: totalHours / newHistory.length,
        streak: newHistory.length
      })
    }
  }

  const value = {
    user,
    fastingData,
    updateUser,
    updateFastingData,
    startFast,
    endFast
  }

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  )
}