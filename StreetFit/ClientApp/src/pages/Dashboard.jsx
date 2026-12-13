export default function Dashboard() {
  return (
    <div className="bg-gray-800 rounded-2xl p-8 border border-gray-700 shadow-xl min-h-[60vh]">
      <h1 className="text-3xl font-bold mb-6">Your Dashboard</h1>
      <div className="p-4 bg-gray-900 border border-gray-700 rounded-lg mb-6">
        <h2 className="text-xl font-semibold mb-2">Overview</h2>
        <p className="text-gray-400">Welcome to your StreetFit dashboard! Sign in to see your personalized content, bookings, and settings here.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-gray-900 border border-gray-700 rounded-lg">
          <h3 className="font-bold text-lg mb-4 text-brand-500">Upcoming Sessions</h3>
          <p className="text-gray-500 text-sm">No upcoming sessions. Book a trainer today!</p>
        </div>
        <div className="p-6 bg-gray-900 border border-gray-700 rounded-lg">
          <h3 className="font-bold text-lg mb-4 text-brand-500">Recent Purchases</h3>
          <p className="text-gray-500 text-sm">No recent orders found.</p>
        </div>
      </div>
    </div>
  );
}
