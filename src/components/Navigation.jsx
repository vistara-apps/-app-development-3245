import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, Timer, TrendingUp, MessageCircle, BookOpen } from 'lucide-react'

const Navigation = () => {
  const location = useLocation()

  const navItems = [
    { path: '/dashboard', icon: Home, label: 'Home' },
    { path: '/timer', icon: Timer, label: 'Timer' },
    { path: '/progress', icon: TrendingUp, label: 'Progress' },
    { path: '/chat', icon: MessageCircle, label: 'Chat' },
    { path: '/journal', icon: BookOpen, label: 'Journal' }
  ]

  return (
    <nav className="nav-bar">
      {navItems.map(item => {
        const Icon = item.icon
        const isActive = location.pathname === item.path
        
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={20} />
            <span>{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

export default Navigation