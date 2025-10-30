'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Header from '~/components/Header'
import { ArrowLeft, Users, CheckCircle2, Clock, XCircle, TrendingUp, Activity, Eye } from 'lucide-react'

interface Stats {
  total_submissions: number;
  total_completions: number;
  in_progress: number;
  abandoned: number;
  completion_rate: number;
  avg_time_seconds: number;
  median_time_seconds: number;
}

interface Submission {
  id: string;
  respondent_email: string;
  status: string;
  started_at: string;
  completed_at: string;
  time_spent_seconds: number;
  ip_address: string;
  country: string;
  city: string;
}

export default function SurveyAnalyticsPage() {
  const params = useParams();
  const surveyId = params.id as string;

  const [stats, setStats] = useState<Stats | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (surveyId) {
      loadAnalytics();
      loadSubmissions();
    }
  }, [surveyId]);

  const loadAnalytics = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(
        `http://localhost:8002/api/admin/surveys/${surveyId}/stats`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)
      }
    } catch (err) {
      console.error('Failed to load analytics:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadSubmissions = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(
        `http://localhost:8002/api/admin/surveys/${surveyId}/responses?limit=50`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (response.ok) {
        const data = await response.json()
        setSubmissions(data.submissions || [])
      }
    } catch (err) {
      console.error('Failed to load submissions:', err)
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
    return new Date(dateString).toLocaleString()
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
          <Link
            href="/surveys"
            className="inline-flex items-center text-sm text-gray-600 hover:text-purple-600 transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Surveys
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Survey Analytics</h1>
          <p className="mt-2 text-gray-600">Track performance and insights for your survey</p>
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <div className="stat-card">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Users className="h-6 w-6 text-purple-600" />
                </div>
              </div>
              <div className="stat-value">{stats.total_submissions}</div>
              <div className="stat-label">Total Submissions</div>
            </div>

            <div className="stat-card">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="stat-value text-green-600">{stats.total_completions}</div>
              <div className="stat-label">Completed</div>
            </div>

            <div className="stat-card">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="stat-value text-purple-600">
                {stats.completion_rate ? `${Math.round(stats.completion_rate)}%` : 'N/A'}
              </div>
              <div className="stat-label">Completion Rate</div>
            </div>

            <div className="stat-card">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-6 w-6 text-amber-600" />
                </div>
              </div>
              <div className="stat-value">{formatTime(stats.avg_time_seconds)}</div>
              <div className="stat-label">Avg Time</div>
            </div>

            <div className="stat-card">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Activity className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="stat-value text-amber-600">{stats.in_progress}</div>
              <div className="stat-label">In Progress</div>
            </div>

            <div className="stat-card">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <XCircle className="h-6 w-6 text-red-600" />
                </div>
              </div>
              <div className="stat-value text-red-600">{stats.abandoned}</div>
              <div className="stat-label">Abandoned</div>
            </div>

            <div className="stat-card">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-6 w-6 text-gray-600" />
                </div>
              </div>
              <div className="stat-value">{formatTime(stats.median_time_seconds)}</div>
              <div className="stat-label">Median Time</div>
            </div>

            <div className="stat-card">
              <div className="mb-4">
                <div className="stat-label mb-2">Completion Progress</div>
                <div className="h-4 w-full rounded-full bg-gray-200">
                  <div
                    className="h-4 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 transition-all duration-500"
                    style={{ width: `${stats.completion_rate || 0}%` }}
                  />
                </div>
              </div>
              <div className="stat-value text-purple-600">
                {stats.completion_rate ? `${Math.round(stats.completion_rate)}%` : '0%'}
              </div>
            </div>
          </div>
        )}

        {/* Submissions Table */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Recent Submissions</h2>
              <p className="text-sm text-gray-600 mt-1">View and manage survey responses</p>
            </div>
            <button className="btn-outline inline-flex items-center gap-2">
              Export CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Started
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Completed
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {submissions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">No submissions yet</p>
                      <p className="text-sm text-gray-400 mt-1">Responses will appear here once users start submitting</p>
                    </td>
                  </tr>
                ) : (
                  submissions.map((submission) => (
                    <tr key={submission.id} className="hover:bg-gray-50 transition-colors">
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                        {submission.respondent_email || 'Anonymous'}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            submission.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : submission.status === 'in_progress'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {submission.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {formatDate(submission.started_at)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {formatDate(submission.completed_at)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {formatTime(submission.time_spent_seconds)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {submission.city && submission.country
                          ? `${submission.city}, ${submission.country}`
                          : submission.ip_address || 'N/A'}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm">
                        <button className="text-purple-600 hover:text-purple-700 font-medium inline-flex items-center gap-1">
                          <Eye className="h-4 w-4" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}
