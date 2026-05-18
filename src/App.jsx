import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import Camera from './Camera'
import Map from './Map'
import Auth from './Auth'
import Search from './Search'
import DangerAlert from './DangerAlert'

function App() {
  const [screen, setScreen] = useState('home')
  const [user, setUser] = useState(null)
  const [selectedSighting, setSelectedSighting] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
    })
    supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  if (screen === 'auth') {
    return <Auth onLogin={(user) => { setUser(user); setScreen('home') }} />
  }

  if (screen === 'camera') {
    return <Camera onBack={() => setScreen('home')} user={user} />
  }

  if (screen === 'map') {
    return <Map onBack={() => setScreen('home')} selectedSighting={selectedSighting} />
  }

  if (screen === 'search') {
    return <Search onBack={() => setScreen('home')} onSelect={(sighting) => { setSelectedSighting(sighting); setScreen('map') }} />
  }

  if (screen === 'danger') {
    return <DangerAlert onBack={() => setScreen('home')} />
  }

  return (
    <div className="min-h-screen bg-green-950 text-white">

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-green-800">
        <div>
          <h1 className="text-2xl font-bold text-green-400">🌿 Iowa Nature Watch</h1>
          <p className="text-green-500 text-sm">Ames, Iowa</p>
        </div>
        {user ? (
          <div className="flex items-center gap-3">
            <p className="text-green-400 text-sm">{user.email}</p>
            <button
              onClick={handleLogout}
              className="bg-green-700 hover:bg-green-600 text-white px-4 py-2 rounded-full text-sm"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button
            onClick={() => setScreen('auth')}
            className="bg-green-700 hover:bg-green-600 text-white px-4 py-2 rounded-full text-sm"
          >
            Sign In
          </button>
        )}
      </header>

      {/* Hero */}
      <section className="flex flex-col items-center justify-center text-center px-6 py-16">
        <h2 className="text-4xl font-bold text-white mb-4">Know What's Around You</h2>
        <p className="text-green-300 text-lg max-w-md mb-8">
          Point your camera at any plant or animal and instantly find out if it's safe — powered by AI.
        </p>
        <button
          onClick={() => setScreen('camera')}
          className="bg-green-500 hover:bg-green-400 text-green-950 font-bold px-8 py-4 rounded-full text-lg"
        >
          📷 Start Identifying
        </button>
      </section>

      {/* Feature Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 px-6 pb-16">
        <div
          onClick={() => setScreen('search')}
          className="bg-green-900 rounded-2xl p-6 cursor-pointer hover:bg-green-800"
        >
          <div className="text-3xl mb-3">🔍</div>
          <h3 className="text-lg font-bold text-green-300 mb-2">Search Sightings</h3>
          <p className="text-green-400 text-sm">Search for specific plants or animals reported around Iowa.</p>
        </div>
        <div
          onClick={() => setScreen('map')}
          className="bg-green-900 rounded-2xl p-6 cursor-pointer hover:bg-green-800"
        >
          <div className="text-3xl mb-3">📍</div>
          <h3 className="text-lg font-bold text-green-300 mb-2">Local Sightings</h3>
          <p className="text-green-400 text-sm">See what others have spotted around Iowa on a live map.</p>
        </div>
        <div
          onClick={() => setScreen('danger')}
          className="bg-green-900 rounded-2xl p-6 cursor-pointer hover:bg-green-800"
        >
          <div className="text-3xl mb-3">⚠️</div>
          <h3 className="text-lg font-bold text-green-300 mb-2">Danger Alerts</h3>
          <p className="text-green-400 text-sm">Get instant warnings if something nearby is toxic or dangerous.</p>
        </div>
      </section>

    </div>
  )
}

export default App