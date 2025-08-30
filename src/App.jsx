import React, { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Onboarding from './components/Onboarding'
import Dashboard from './components/Dashboard'
import Timer from './components/Timer'
import Progress from './components/Progress'
import Chat from './components/Chat'
import Journal from './components/Journal'
import Navigation from './components/Navigation'
import { UserProvider } from './context/UserContext'
import './App.css'

function App() {
  const [isOnboarded, setIsOnboarded] = useState(false)

  useEffect(() => {
    const userData = localStorage.getItem('fastflow_user')
    if (userData) {
      setIsOnboarded(true)
    }
  }, [])

  if (!isOnboarded) {
    return (
      <div id="root">
        <Onboarding onComplete={() => setIsOnboarded(true)} />
      </div>
    )
  }

  return (
    <UserProvider>
      <div id="root">
        <div className="pb-nav">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/timer" element={<Timer />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/journal" element={<Journal />} />
          </Routes>
        </div>
        <Navigation />
      </div>
    </UserProvider>
  )
}

export default App