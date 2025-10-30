'use client'

import { useState } from 'react'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import { MessageSquare, Star, Users, Zap } from 'lucide-react'

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (isLogin) {
        // Login
        const response = await axios.post('http://localhost:8001/login', {
          email,
          password
        })
        localStorage.setItem('token', response.data.access_token)
        router.push('/dashboard')
      } else {
        // Register
        const response = await axios.post('http://localhost:8001/register', {
          email,
          password,
          name
        })
        localStorage.setItem('token', response.data.access_token)
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Auth error:', error)
      alert('Authentication failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100">
      <div className="flex min-h-screen">
        {/* Left Side - Features */}
        <div className="hidden lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:px-12 lg:bg-white">
          <div className="max-w-md mx-auto">
            <div className="flex items-center mb-8">
              <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
                <MessageSquare className="h-6 w-6 text-white" />
              </div>
              <span className="ml-3 text-2xl font-bold text-gray-900">FeedbackFlow</span>
            </div>

            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Create surveys that people love to answer
            </h2>

            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Zap className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Lightning Fast</h3>
                  <p className="text-gray-600 mt-1">Create beautiful surveys in minutes, not hours.</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Star className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Professional Templates</h3>
                  <p className="text-gray-600 mt-1">Choose from dozens of professionally designed templates.</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Users className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Powerful Analytics</h3>
                  <p className="text-gray-600 mt-1">Get deep insights from your survey responses.</p>
                </div>
              </div>
            </div>

            <div className="mt-12 p-6 bg-purple-50 rounded-xl">
              <p className="text-sm text-purple-700">
                "FeedbackFlow helped us increase our survey response rate by 45%. The analytics are incredible!"
              </p>
              <p className="text-sm text-purple-600 mt-2 font-medium">- Sarah Chen, Product Manager</p>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="flex-1 flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-20 xl:px-24">
          <div className="mx-auto w-full max-w-sm lg:max-w-md">
            <div className="lg:hidden flex items-center justify-center mb-8">
              <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center">
                <MessageSquare className="h-7 w-7 text-white" />
              </div>
              <span className="ml-3 text-3xl font-bold text-gray-900">FeedbackFlow</span>
            </div>

            <div className="bg-white py-8 px-6 shadow-sm border border-gray-200 rounded-xl">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900">
                  {isLogin ? 'Welcome back' : 'Create your account'}
                </h2>
                <p className="text-gray-600 mt-2">
                  {isLogin ? 'Sign in to your account to continue' : 'Start collecting feedback in minutes'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {!isLogin && (
                  <div>
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="form-input"
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-input"
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div>
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input"
                    placeholder="Enter your password"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary py-3 text-base font-medium"
                >
                  {loading ? 'Please wait...' : (isLogin ? 'Sign in to your account' : 'Create account')}
                </button>
              </form>

              <div className="mt-6 text-center">
                <button
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-purple-600 hover:text-purple-700 font-medium text-sm"
                >
                  {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
                </button>
              </div>
            </div>

            <div className="mt-8 text-center">
              <p className="text-xs text-gray-500">
                By continuing, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
