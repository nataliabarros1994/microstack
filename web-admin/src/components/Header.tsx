'use client'

import { useRouter, usePathname } from 'next/navigation'

export default function Header() {
  const router = useRouter()
  const pathname = usePathname()

  const handleLogout = () => {
    localStorage.removeItem('token')
    router.push('/')
  }

  const isActive = (path: string) => {
    return pathname === path
  }

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">F</span>
                </div>
                <span className="text-xl font-bold text-gray-900">FeedbackFlow</span>
              </div>
            </div>

            {/* Navigation */}
            <nav className="ml-10 flex space-x-1">
              <button
                onClick={() => router.push('/dashboard')}
                className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}
              >
                Dashboard
              </button>
              <button
                onClick={() => router.push('/surveys')}
                className={`nav-item ${isActive('/surveys') ? 'active' : ''}`}
              >
                Surveys
              </button>
              <button
                onClick={() => router.push('/templates')}
                className={`nav-item ${isActive('/templates') ? 'active' : ''}`}
              >
                Templates
              </button>
              <button
                onClick={() => router.push('/analytics')}
                className={`nav-item ${isActive('/analytics') ? 'active' : ''}`}
              >
                Analytics
              </button>
            </nav>
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <button className="text-gray-600 hover:text-purple-700 transition-colors duration-200">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5z" />
              </svg>
            </button>

            <div className="relative">
              <button className="flex items-center space-x-2 text-sm text-gray-700 hover:text-purple-700 transition-colors duration-200">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 font-medium text-sm">U</span>
                </div>
                <span>User</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>

            <button
              onClick={handleLogout}
              className="text-gray-600 hover:text-purple-700 text-sm font-medium transition-colors duration-200"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
