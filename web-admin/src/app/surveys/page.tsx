'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '~/components/Header'
import { Plus, FileText, CheckCircle2, Clock, BarChart3, Edit3 } from 'lucide-react'

interface Survey {
  id: string
  title: string
  description: string
  status: string
  type: string
  total_responses: number
  total_completions: number
  completion_rate: number | null
  created_at: string
  updated_at: string
}

export default function SurveysPage() {
  const router = useRouter()
  const [surveys, setSurveys] = useState<Survey[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSurveys()
  }, [])

  const fetchSurveys = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:8001/api/surveys', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setSurveys(data.surveys || [])
      } else {
        setError('Failed to load surveys')
      }
    } catch (err) {
      setError('Error connecting to server')
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Active
          </span>
        )
      case 'draft':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            <Edit3 className="w-3 h-3 mr-1" />
            Draft
          </span>
        )
      case 'paused':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
            <Clock className="w-3 h-3 mr-1" />
            Paused
          </span>
        )
      case 'closed':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            Closed
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {status}
          </span>
        )
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="text-xl text-purple-600 font-medium">Loading surveys...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Surveys</h1>
            <p className="mt-2 text-gray-600">
              Create and manage your surveys
            </p>
          </div>
          <Link
            href="/surveys/builder"
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            New Survey
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4 text-red-800">
            {error}
          </div>
        )}

        {/* Surveys Grid */}
        {surveys.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No surveys yet
            </h3>
            <p className="text-gray-600 mb-6">
              Get started by creating your first survey
            </p>
            <Link
              href="/surveys/builder"
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus className="h-5 w-5" />
              Create Your First Survey
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {surveys.map((survey) => (
              <div
                key={survey.id}
                className="card p-6 cursor-pointer group"
                onClick={() => router.push(`/surveys/builder?id=${survey.id}`)}
              >
                <div className="flex items-start justify-between mb-4">
                  {getStatusBadge(survey.status)}
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      router.push(`/surveys/${survey.id}/analytics`)
                    }}
                    className="text-gray-400 hover:text-purple-600 transition-colors"
                  >
                    <BarChart3 className="h-5 w-5" />
                  </button>
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors">
                  {survey.title}
                </h3>

                {survey.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {survey.description}
                  </p>
                )}

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-gray-900">
                        {survey.total_responses}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Responses</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900">
                        {survey.total_completions}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Completed</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-purple-600">
                        {survey.completion_rate
                          ? `${Math.round(survey.completion_rate)}%`
                          : '-'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Rate</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center text-xs text-gray-500">
                  <Clock className="h-3 w-3 mr-1" />
                  Updated {new Date(survey.updated_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
