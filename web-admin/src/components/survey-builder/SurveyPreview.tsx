"use client";

interface Question {
  type: string;
  text: string;
  description?: string;
  required: boolean;
  options?: any;
}

interface Props {
  title: string;
  description: string;
  questions: Question[];
}

export default function SurveyPreview({ title, description, questions }: Props) {
  const renderQuestion = (question: Question, index: number) => {
    switch (question.type) {
      case "short_text":
        return (
          <input
            type="text"
            className="w-full rounded-md border p-3"
            placeholder="Your answer..."
            disabled
          />
        );

      case "long_text":
        return (
          <textarea
            className="w-full rounded-md border p-3"
            rows={4}
            placeholder="Your answer..."
            disabled
          />
        );

      case "multiple_choice_single":
        return (
          <div className="space-y-2">
            {question.options?.choices?.map((choice: string, i: number) => (
              <label key={i} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name={`question-${index}`} disabled />
                <span>{choice}</span>
              </label>
            ))}
          </div>
        );

      case "multiple_choice_multiple":
        return (
          <div className="space-y-2">
            {question.options?.choices?.map((choice: string, i: number) => (
              <label key={i} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" disabled />
                <span>{choice}</span>
              </label>
            ))}
          </div>
        );

      case "rating_scale":
        return (
          <div className="flex gap-2">
            {Array.from(
              { length: (question.options?.max || 5) - (question.options?.min || 1) + 1 },
              (_, i) => i + (question.options?.min || 1)
            ).map((num) => (
              <button
                key={num}
                className="h-10 w-10 rounded-md border hover:bg-indigo-50"
                disabled
              >
                {num}
              </button>
            ))}
          </div>
        );

      case "nps":
        return (
          <div className="space-y-2">
            <div className="flex gap-1">
              {Array.from({ length: 11 }, (_, i) => i).map((num) => (
                <button
                  key={num}
                  className="h-10 w-10 rounded-md border text-sm hover:bg-indigo-50"
                  disabled
                >
                  {num}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Not likely</span>
              <span>Very likely</span>
            </div>
          </div>
        );

      case "likert_scale":
        return (
          <div className="space-y-2">
            {(question.options?.scale || [
              "Strongly Disagree",
              "Disagree",
              "Neutral",
              "Agree",
              "Strongly Agree",
            ]).map((option: string, i: number) => (
              <label key={i} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name={`question-${index}`} disabled />
                <span>{option}</span>
              </label>
            ))}
          </div>
        );

      case "emoji_rating":
        return (
          <div className="flex gap-4">
            {(question.options?.emojis || ["😢", "😕", "😐", "😊", "😍"]).map(
              (emoji: string, i: number) => (
                <button
                  key={i}
                  className="text-4xl hover:scale-110 transition-transform"
                  disabled
                >
                  {emoji}
                </button>
              )
            )}
          </div>
        );

      case "yes_no":
        return (
          <div className="flex gap-4">
            <button className="rounded-md border px-6 py-2 hover:bg-green-50" disabled>
              Yes
            </button>
            <button className="rounded-md border px-6 py-2 hover:bg-red-50" disabled>
              No
            </button>
          </div>
        );

      case "date":
        return (
          <input
            type="date"
            className="rounded-md border p-3"
            disabled
          />
        );

      case "time":
        return (
          <input
            type="time"
            className="rounded-md border p-3"
            disabled
          />
        );

      case "file_upload":
        return (
          <div className="rounded-md border-2 border-dashed p-6 text-center">
            <p className="text-gray-500">Click to upload or drag and drop</p>
          </div>
        );

      default:
        return <p className="text-gray-500">Unknown question type</p>;
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-lg border bg-white p-8 shadow-sm">
        {/* Survey Header */}
        <div className="mb-8 border-b pb-6">
          <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
          {description && (
            <p className="mt-2 text-gray-600">{description}</p>
          )}
        </div>

        {/* Questions */}
        {questions.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            No questions yet. Add questions to see them here.
          </div>
        ) : (
          <div className="space-y-8">
            {questions.map((question, index) => (
              <div key={index} className="border-b pb-6 last:border-0">
                <div className="mb-4">
                  <label className="block text-lg font-medium text-gray-900">
                    {index + 1}. {question.text || "Untitled Question"}
                    {question.required && (
                      <span className="ml-1 text-red-500">*</span>
                    )}
                  </label>
                  {question.description && (
                    <p className="mt-1 text-sm text-gray-600">
                      {question.description}
                    </p>
                  )}
                </div>
                {renderQuestion(question, index)}
              </div>
            ))}
          </div>
        )}

        {/* Submit Button */}
        {questions.length > 0 && (
          <div className="mt-8 pt-6 border-t">
            <button
              className="rounded-md bg-indigo-600 px-8 py-3 text-white font-medium hover:bg-indigo-700"
              disabled
            >
              Submit Survey
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
