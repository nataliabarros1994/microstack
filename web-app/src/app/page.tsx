export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          FeedbackFlow
        </h1>
        <p className="text-gray-600 mb-8">
          Your survey platform is being set up...
        </p>
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <p className="text-green-600 font-medium">
            ✅ Backend services are ready!
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Frontend setup in progress...
          </p>
        </div>
      </div>
    </div>
  )
}
