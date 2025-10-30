'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Header from '~/components/Header'
import QuestionBuilder from '@/components/survey-builder/QuestionBuilder'
import SurveyPreview from '@/components/survey-builder/SurveyPreview'
import SettingsPanel from '@/components/survey-builder/SettingsPanel'
import { Save, Eye, Settings, Send, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface Question {
  id?: string;
  type: string;
  text: string;
  description?: string;
  required: boolean;
  position: number;
  options?: any;
  logic?: any;
  validation?: any;
}

export default function SurveyBuilderPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const surveyId = searchParams.get("id");

  const [title, setTitle] = useState("Untitled Survey");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [activeTab, setActiveTab] = useState<"builder" | "preview" | "settings">("builder");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("draft");

  useEffect(() => {
    if (surveyId) {
      loadSurvey(surveyId);
    }
  }, [surveyId]);

  const loadSurvey = async (id: string) => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`http://localhost:8001/api/surveys/${id}?include_questions=true`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setTitle(data.title || '')
        setDescription(data.description || '')
        setStatus(data.status || 'draft')
        setQuestions(data.questions || [])
      }
    } catch (err) {
      console.error('Failed to load survey:', err)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const token = localStorage.getItem('token')

      if (surveyId) {
        // Update existing survey
        await fetch(`http://localhost:8001/api/surveys/${surveyId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            title,
            description,
          }),
        })
      } else {
        // Create new survey
        const response = await fetch('http://localhost:8001/api/surveys', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            title,
            description,
            organization_id: '123e4567-e89b-12d3-a456-426614174001', // TODO: Get from auth context
            type: 'standard',
          }),
        })

        if (response.ok) {
          const data = await response.json()
          router.push(`/surveys/builder?id=${data.id}`)
        }
      }

      alert('Survey saved successfully!')
    } catch (err) {
      alert('Failed to save survey')
    } finally {
      setSaving(false)
    }
  }

  const handleAddQuestion = (questionData: Omit<Question, "position">) => {
    const newQuestion: Question = {
      ...questionData,
      position: questions.length + 1,
    };
    setQuestions([...questions, newQuestion]);
  };

  const handleUpdateQuestion = (index: number, updatedQuestion: Question) => {
    const updated = [...questions];
    updated[index] = updatedQuestion;
    setQuestions(updated);
  };

  const handleDeleteQuestion = (index: number) => {
    const updated = questions.filter((_, i) => i !== index);
    // Reorder positions
    updated.forEach((q, i) => {
      q.position = i + 1;
    });
    setQuestions(updated);
  };

  const handleMoveQuestion = (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === questions.length - 1)
    ) {
      return;
    }

    const updated = [...questions];
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    [updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]];

    // Update positions
    updated.forEach((q, i) => {
      q.position = i + 1;
    });

    setQuestions(updated);
  };

  const handlePublish = async () => {
    if (questions.length === 0) {
      alert('Please add at least one question before publishing')
      return
    }

    if (!surveyId) {
      alert('Please save the survey first')
      return
    }

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`http://localhost:8001/api/surveys/${surveyId}/publish`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        alert('Survey published successfully!')
        setStatus('active')
      } else {
        const error = await response.json()
        alert(error.detail || 'Failed to publish survey')
      }
    } catch (err) {
      alert('Failed to publish survey')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Builder Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <Link
              href="/surveys"
              className="inline-flex items-center text-sm text-gray-600 hover:text-purple-600 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Surveys
            </Link>
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {status}
              </span>
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-outline inline-flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save'}
              </button>
              {status === 'draft' && (
                <button
                  onClick={handlePublish}
                  className="btn-primary inline-flex items-center gap-2"
                >
                  <Send className="h-4 w-4" />
                  Publish
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-2xl font-bold border-none focus:outline-none focus:ring-2 focus:ring-purple-500 w-full p-0 text-gray-900"
              placeholder="Survey Title"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="text-sm text-gray-600 border-none focus:outline-none focus:ring-2 focus:ring-purple-500 w-full p-0"
              placeholder="Survey Description (optional)"
            />
          </div>

          {/* Tabs */}
          <div className="mt-6 flex gap-6 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('builder')}
              className={`pb-3 text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'builder'
                  ? 'border-b-2 border-purple-600 text-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Settings className="h-4 w-4" />
              Builder
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`pb-3 text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'preview'
                  ? 'border-b-2 border-purple-600 text-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Eye className="h-4 w-4" />
              Preview
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`pb-3 text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'settings'
                  ? 'border-b-2 border-purple-600 text-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Settings className="h-4 w-4" />
              Settings
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'builder' && (
          <QuestionBuilder
            questions={questions}
            onAddQuestion={handleAddQuestion}
            onUpdateQuestion={handleUpdateQuestion}
            onDeleteQuestion={handleDeleteQuestion}
            onMoveQuestion={handleMoveQuestion}
          />
        )}

        {activeTab === 'preview' && (
          <SurveyPreview title={title} description={description} questions={questions} />
        )}

        {activeTab === 'settings' && <SettingsPanel />}
      </div>
    </div>
  )
}
