'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '~/components/Header'
import { BarChart3, TrendingUp, Users, FileText, Clock, CheckCircle2, Eye, ArrowRight } from 'lucide-react'
import Link from 'next/link'

interface SurveyStats {
  survey_id: string
  title: string
  total_responses: number
  completion_rate: number
  avg_time_seconds: number
  last_response_date: string
}

interface OverallStats {
  total_surveys: number
  total_responses: number
  avg_completion_rate: number
  total_active_surveys: number
}

export default function AnalyticsPage() {
  const router = useRouter()
  const [overallStats, setOverallStats] = useState<OverallStats | null>(null)
  const [surveyStats, setSurveyStats] = useState<SurveyStats[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAnalytics()
  }, [])

  const loadAnalytics = async () => {
    try {
      const token = localStorage.getItem('token')

      // Load overall stats
      const statsResponse = await fetch('http://localhost:8001/api/analytics/overview', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setOverallStats(statsData)
      }

      // Load survey-level stats
      const surveysResponse = await fetch('http://localhost:8001/api/analytics/surveys', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (surveysResponse.ok) {
        const surveysData = await surveysResponse.json()
        setSurveyStats(surveysData.surveys || [])
      }
    } catch (err) {
      console.error('Failed to load analytics:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (seconds: number) => {
    if (!seconds) return 'N/A'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}m ${secs}s`
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="text-xl text-purple-600 font-medium">Loading analytics...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Analytics Overview</h1>
          <p className="mt-2 text-gray-600">
            Monitor performance across all your surveys
          </p>
        </div>

        {/* Overall Stats */}
        {overallStats && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <div className="stat-card">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <FileText className="h-6 w-6 text-purple-600" />
                </div>
              </div>
              <div className="stat-value">{overallStats.total_surveys}</div>
              <div className="stat-label">Total Surveys</div>
            </div>

            <div className="stat-card">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="stat-value">{overallStats.total_responses}</div>
              <div className="stat-label">Total Responses</div>
            </div>

            <div className="stat-card">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="stat-value text-green-600">
                {overallStats.avg_completion_rate ? `${Math.round(overallStats.avg_completion_rate)}%` : 'N/A'}
              </div>
              <div className="stat-label">Avg Completion Rate</div>
            </div>

            <div className="stat-card">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-amber-600" />
                </div>
              </div>
              <div className="stat-value">{overallStats.total_active_surveys}</div>
              <div className="stat-label">Active Surveys</div>
            </div>
          </div>
        )}

        {/* Survey Performance Table */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Survey Performance</h2>
            <p className="text-sm text-gray-600 mt-1">Compare metrics across your surveys</p>
          </div>

          <div className="overflow-x-auto">
            {surveyStats.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <BarChart3 className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No survey data available</p>
                <p className="text-sm text-gray-400 mt-1">Create and publish surveys to see analytics</p>
                <button
                  onClick={() => router.push('/surveys/builder')}
                  className="btn-primary inline-flex items-center gap-2 mt-4"
                >
                  Create Survey
                </button>
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Survey
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Responses
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Completion Rate
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Avg Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Last Response
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {surveyStats.map((survey) => (
                    <tr key={survey.survey_id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <FileText className="h-5 w-5 text-gray-400 mr-3" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {survey.title}
                            </div>
                            <div className="text-xs text-gray-500">
                              ID: {survey.survey_id.slice(0, 8)}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="flex items-center">
                          <Users className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900 font-medium">
                            {survey.total_responses}
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="flex items-center">
                          <div className="flex-1 mr-2">
                            <div className="h-2 w-20 bg-gray-200 rounded-full">
                              <div
                                className="h-2 bg-purple-600 rounded-full"
                                style={{ width: `${survey.completion_rate || 0}%` }}
                              />
                            </div>
                          </div>
                          <span className="text-sm font-medium text-purple-600">
                            {survey.completion_rate ? `${Math.round(survey.completion_rate)}%` : 'N/A'}
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="flex items-center text-sm text-gray-900">
                          <Clock className="h-4 w-4 text-gray-400 mr-2" />
                          {formatTime(survey.avg_time_seconds)}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {formatDate(survey.last_response_date)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm">
                        <Link
                          href={`/surveys/${survey.survey_id}/analytics`}
                          className="text-purple-600 hover:text-purple-700 font-medium inline-flex items-center gap-1"
                        >
                          <Eye className="h-4 w-4" />
                          View Details
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Quick Insights */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="card p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Top Performing Surveys</h3>
            </div>
            <div className="space-y-3">
              {surveyStats
                .sort((a, b) => (b.completion_rate || 0) - (a.completion_rate || 0))
                .slice(0, 3)
                .map((survey) => (
                  <div key={survey.survey_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-900 truncate flex-1">
                      {survey.title}
                    </span>
                    <span className="text-sm font-bold text-green-600 ml-2">
                      {survey.completion_rate ? `${Math.round(survey.completion_rate)}%` : 'N/A'}
                    </span>
                  </div>
                ))}
              {surveyStats.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">No data available</p>
              )}
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Most Popular Surveys</h3>
            </div>
            <div className="space-y-3">
              {surveyStats
                .sort((a, b) => b.total_responses - a.total_responses)
                .slice(0, 3)
                .map((survey) => (
                  <div key={survey.survey_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-900 truncate flex-1">
                      {survey.title}
                    </span>
                    <span className="text-sm font-bold text-blue-600 ml-2">
                      {survey.total_responses} responses
                    </span>
                  </div>
                ))}
              {surveyStats.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">No data available</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
