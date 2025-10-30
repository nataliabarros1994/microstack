"use client";

import { useState } from "react";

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

interface Props {
  questions: Question[];
  onAddQuestion: (question: Omit<Question, "position">) => void;
  onUpdateQuestion: (index: number, question: Question) => void;
  onDeleteQuestion: (index: number) => void;
  onMoveQuestion: (index: number, direction: "up" | "down") => void;
}

const QUESTION_TYPES = [
  { value: "short_text", label: "Short Text", icon: "📝" },
  { value: "long_text", label: "Long Text", icon: "📄" },
  { value: "multiple_choice_single", label: "Multiple Choice (Single)", icon: "⭕" },
  { value: "multiple_choice_multiple", label: "Multiple Choice (Multiple)", icon: "☑️" },
  { value: "rating_scale", label: "Rating Scale", icon: "⭐" },
  { value: "nps", label: "NPS Score", icon: "🎯" },
  { value: "likert_scale", label: "Likert Scale", icon: "📊" },
  { value: "emoji_rating", label: "Emoji Rating", icon: "😊" },
  { value: "yes_no", label: "Yes/No", icon: "✅" },
  { value: "date", label: "Date", icon: "📅" },
  { value: "time", label: "Time", icon: "🕐" },
  { value: "file_upload", label: "File Upload", icon: "📎" },
];

export default function QuestionBuilder({
  questions,
  onAddQuestion,
  onUpdateQuestion,
  onDeleteQuestion,
  onMoveQuestion,
}: Props) {
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleAddQuestionType = (type: string) => {
    const newQuestion = {
      type,
      text: "",
      required: true,
      options: getDefaultOptions(type),
    };
    onAddQuestion(newQuestion);
    setEditingIndex(questions.length);
    setShowAddMenu(false);
  };

  const getDefaultOptions = (type: string): any => {
    switch (type) {
      case "multiple_choice_single":
      case "multiple_choice_multiple":
        return { choices: ["Option 1", "Option 2", "Option 3"] };
      case "rating_scale":
        return { min: 1, max: 5, labels: [] };
      case "nps":
        return { min: 0, max: 10 };
      case "likert_scale":
        return {
          scale: ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]
        };
      case "emoji_rating":
        return { emojis: ["😢", "😕", "😐", "😊", "😍"] };
      default:
        return null;
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      {/* Question List */}
      <div className="space-y-4">
        {questions.map((question, index) => (
          <div
            key={index}
            className="rounded-lg border bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-medium text-gray-500">
                    Q{index + 1}
                  </span>
                  <span className="rounded bg-indigo-100 px-2 py-1 text-xs text-indigo-800">
                    {QUESTION_TYPES.find((t) => t.value === question.type)?.label}
                  </span>
                  {question.required && (
                    <span className="text-xs text-red-500">*Required</span>
                  )}
                </div>

                {editingIndex === index ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={question.text}
                      onChange={(e) => {
                        const updated = { ...question, text: e.target.value };
                        onUpdateQuestion(index, updated);
                      }}
                      className="w-full rounded-md border p-2"
                      placeholder="Question text"
                      autoFocus
                    />
                    <input
                      type="text"
                      value={question.description || ""}
                      onChange={(e) => {
                        const updated = { ...question, description: e.target.value };
                        onUpdateQuestion(index, updated);
                      }}
                      className="w-full rounded-md border p-2 text-sm"
                      placeholder="Description (optional)"
                    />

                    {/* Options editor based on question type */}
                    {(question.type === "multiple_choice_single" ||
                      question.type === "multiple_choice_multiple") && (
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Options:</label>
                        {question.options?.choices?.map((choice: string, i: number) => (
                          <div key={i} className="flex gap-2">
                            <input
                              type="text"
                              value={choice}
                              onChange={(e) => {
                                const updated = { ...question };
                                updated.options.choices[i] = e.target.value;
                                onUpdateQuestion(index, updated);
                              }}
                              className="flex-1 rounded-md border p-2 text-sm"
                            />
                            <button
                              onClick={() => {
                                const updated = { ...question };
                                updated.options.choices.splice(i, 1);
                                onUpdateQuestion(index, updated);
                              }}
                              className="text-red-500 hover:text-red-700"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={() => {
                            const updated = { ...question };
                            updated.options.choices.push(`Option ${updated.options.choices.length + 1}`);
                            onUpdateQuestion(index, updated);
                          }}
                          className="text-sm text-indigo-600 hover:text-indigo-700"
                        >
                          + Add Option
                        </button>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={question.required}
                        onChange={(e) => {
                          const updated = { ...question, required: e.target.checked };
                          onUpdateQuestion(index, updated);
                        }}
                        id={`required-${index}`}
                      />
                      <label htmlFor={`required-${index}`} className="text-sm">
                        Required
                      </label>
                    </div>

                    <button
                      onClick={() => setEditingIndex(null)}
                      className="text-sm text-indigo-600"
                    >
                      Done Editing
                    </button>
                  </div>
                ) : (
                  <div onClick={() => setEditingIndex(index)} className="cursor-pointer">
                    <p className="text-lg font-medium text-gray-900">
                      {question.text || "Click to edit question..."}
                    </p>
                    {question.description && (
                      <p className="mt-1 text-sm text-gray-600">{question.description}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-1 ml-4">
                <button
                  onClick={() => onMoveQuestion(index, "up")}
                  disabled={index === 0}
                  className="rounded p-1 hover:bg-gray-100 disabled:opacity-50"
                  title="Move up"
                >
                  ↑
                </button>
                <button
                  onClick={() => onMoveQuestion(index, "down")}
                  disabled={index === questions.length - 1}
                  className="rounded p-1 hover:bg-gray-100 disabled:opacity-50"
                  title="Move down"
                >
                  ↓
                </button>
                <button
                  onClick={() => onDeleteQuestion(index)}
                  className="rounded p-1 text-red-500 hover:bg-red-50"
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Question Button */}
      <div className="mt-6">
        {!showAddMenu ? (
          <button
            onClick={() => setShowAddMenu(true)}
            className="w-full rounded-lg border-2 border-dashed border-gray-300 p-6 text-center hover:border-indigo-500 hover:bg-indigo-50"
          >
            <span className="text-lg">+ Add Question</span>
          </button>
        ) : (
          <div className="rounded-lg border bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-medium">Select Question Type</h3>
              <button
                onClick={() => setShowAddMenu(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {QUESTION_TYPES.map((type) => (
                <button
                  key={type.value}
                  onClick={() => handleAddQuestionType(type.value)}
                  className="rounded-lg border p-4 text-left hover:border-indigo-500 hover:bg-indigo-50"
                >
                  <div className="text-2xl mb-2">{type.icon}</div>
                  <div className="text-sm font-medium">{type.label}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
