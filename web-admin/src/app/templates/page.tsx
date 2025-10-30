'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Header from '~/components/Header'
import {
  MessageSquare,
  Users,
  Star,
  TrendingUp,
  ArrowRight,
  Check
} from 'lucide-react'

const templates = [
  {
    id: 1,
    name: "Customer Satisfaction",
    description: "Measure customer satisfaction with your product or service",
    category: "Customer Feedback",
    icon: "💼",
    color: "purple",
    questions: 5,
    estimatedTime: "2 min"
  },
  {
    id: 2,
    name: "Employee Engagement",
    description: "Measure employee satisfaction and engagement levels",
    category: "HR",
    icon: "👥",
    color: "blue",
    questions: 8,
    estimatedTime: "3 min"
  },
  {
    id: 3,
    name: "Net Promoter Score® (NPS)",
    description: "Measure customer loyalty and likelihood to recommend",
    category: "Customer Feedback",
    icon: "⭐",
    color: "amber",
    questions: 3,
    estimatedTime: "1 min"
  },
  {
    id: 4,
    name: "Market Research",
    description: "Gather insights about your target market and competitors",
    category: "Research",
    icon: "🔍",
    color: "green",
    questions: 10,
    estimatedTime: "5 min"
  },
  {
    id: 5,
    name: "Event Feedback",
    description: "Collect feedback after conferences, webinars, or meetings",
    category: "Events",
    icon: "🎤",
    color: "red",
    questions: 6,
    estimatedTime: "2 min"
  },
  {
    id: 6,
    name: "Product Feedback",
    description: "Get detailed feedback on specific product features",
    category: "Product",
    icon: "🚀",
    color: "indigo",
    questions: 7,
    estimatedTime: "4 min"
  }
]

export default function TemplatesPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null)
  const router = useRouter()

  const handleUseTemplate = (templateId: number) => {
    // In a real app, this would create a survey from the template
    router.push('/surveys/builder?template=' + templateId)
  }

  const getColorClasses = (color: string) => {
    const colors: any = {
      purple: 'bg-purple-100 text-purple-700 border-purple-200',
      blue: 'bg-blue-100 text-blue-700 border-blue-200',
      amber: 'bg-amber-100 text-amber-700 border-amber-200',
      green: 'bg-green-100 text-green-700 border-green-200',
      red: 'bg-red-100 text-red-700 border-red-200',
      indigo: 'bg-indigo-100 text-indigo-700 border-indigo-200'
    }
    return colors[color] || colors.purple
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Survey Templates</h1>
          <p className="text-gray-600 mt-2">
            Choose from professionally designed templates to get started quickly
          </p>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template) => (
            <div
              key={template.id}
              className={`card p-6 cursor-pointer transition-all duration-200 ${
                selectedTemplate === template.id ? 'ring-2 ring-purple-500' : 'hover:shadow-lg'
              }`}
              onClick={() => setSelectedTemplate(template.id)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 text-2xl flex items-center justify-center">
                  {template.icon}
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getColorClasses(template.color)}`}>
                  {template.category}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {template.name}
              </h3>

              <p className="text-gray-600 text-sm mb-4">
                {template.description}
              </p>

              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span>{template.questions} questions</span>
                <span>{template.estimatedTime}</span>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleUseTemplate(template.id)
                }}
                className="w-full btn-primary inline-flex items-center justify-center"
              >
                Use This Template
                <ArrowRight className="h-4 w-4 ml-2" />
              </button>
            </div>
          ))}
        </div>

        {/* Custom Template Card */}
        <div className="mt-8 card p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Don't see what you need?
          </h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Create a custom survey from scratch with our easy-to-use survey builder.
          </p>
          <button
            onClick={() => router.push('/surveys/builder')}
            className="btn-outline inline-flex items-center"
          >
            Create Custom Survey
            <ArrowRight className="h-4 w-4 ml-2" />
          </button>
        </div>
      </div>
    </div>
  )
}
