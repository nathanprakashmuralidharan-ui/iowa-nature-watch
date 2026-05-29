import { wildlife } from './Encyclopedia'
import { requestNotificationPermission, startNotificationWatch, stopNotificationWatch } from './Notifications'
import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import Camera from './Camera'
import Map from './Map'
import Auth from './Auth'
import Search from './Search'
import DangerAlert from './DangerAlert'
import Encyclopedia from './Encyclopedia'

function App() {
  const [screen, setScreen] = useState('home')
  const [user, setUser] = useState(null)
  const [selectedSighting, setSelectedSighting] = useState(null)
  const [speciesOfDay, setSpeciesOfDay] = useState(null)
  const [selectedSpecies, setSelectedSpecies] = useState(null)
  const [notificationsOn, setNotificationsOn] = useState(false)
  const [watchId, setWatchId] = useState(null)
  const [nearbyCount, setNearbyCount] = useState(0)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
    })
    supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
  }, [])

  useEffect(() => {
    const dayIndex = Math.floor(Date.now() / 86400000) % wildlife.length
    setSpeciesOfDay(wildlife[dayIndex])
  }, [])

  const toggleNotifications = async () => {
    if (notificationsOn) {
      stopNotificationWatch(watchId)
      setNotificationsOn(false)
      setWatchId(null)
      setNearbyCount(0)
    } else {
      const granted = await requestNotificationPermission()
      if (granted) {
        const id = startNotificationWatch((count) => setNearbyCount(count))
        setWatchId(id)
        setNotificationsOn(true)
      }
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  if (screen === 'auth') {
    return <Auth onLogin={(user) => { setUser(user); setScreen('home') }} onBack={() => setScreen('home')} />
  }

  if (screen === 'camera') {
    return <Camera onBack={() => setScreen('home')} user={user} />
  }

  if (screen === 'map') {
    return <Map onBack={() => setScreen('home')} selectedSighting={selectedSighting} onViewSpecies={(species) => { setSelectedSpecies(species); setScreen('encyclopedia') }} />
  }

  if (screen === 'search') {
    return <Search onBack={() => setScreen('home')} onSelect={(sighting) => { setSelectedSighting(sighting); setScreen('map') }} />
  }

  if (screen === 'danger') {
    return <DangerAlert onBack={() => setScreen('home')} />
  }

  if (screen === 'encyclopedia') {
    return <Encyclopedia onBack={() => { setScreen('home'); setSelectedSpecies(null) }} preSelected={selectedSpecies} key={selectedSpecies?.name} />
  }

  return (
    <div className="min-h-screen bg-green-950 text-white">

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-green-800">
        <div>
          <h1 className="text-2xl font-bold text-green-400">🌿 Iowa Nature Watch</h1>
          <p className="text-green-500 text-sm">Ames, Iowa</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleNotifications}
            className={`px-3 py-2 rounded-full text-sm font-bold ${notificationsOn ? 'bg-red-600 text-white' : 'bg-green-900 text-green-300'}`}
          >
            {notificationsOn ? `🔔 ${nearbyCount > 0 ? `${nearbyCount} nearby` : 'On'}` : '🔕 Alerts'}
          </button>
          {user ? (
            <div className="flex items-center gap-2">
              <p className="text-green-400 text-sm hidden md:block">{user.email}</p>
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
        </div>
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
      
      {/* Species of the Day */}
      {speciesOfDay && (
        <section className="px-6 pb-8">
          <h2 className="text-lg font-bold text-green-300 mb-3">🌟 Species of the Day</h2>
          <div
            onClick={() => { setSelectedSpecies(speciesOfDay); setScreen('encyclopedia') }}
            className={`rounded-2xl p-5 border cursor-pointer hover:opacity-80 flex items-center gap-4 ${
              speciesOfDay.danger === 'dangerous' ? 'bg-red-900 border-red-700' :
              speciesOfDay.danger === 'caution' ? 'bg-yellow-900 border-yellow-700' :
              'bg-green-900 border-green-700'
            }`}
          >
            <span className="text-5xl">{speciesOfDay.emoji}</span>
            <div>
              <p className="font-bold text-white text-xl">{speciesOfDay.name}</p>
              <p className="text-sm opacity-70 capitalize mb-1">{speciesOfDay.type} · {speciesOfDay.danger}</p>
              <p className="text-sm opacity-80">{speciesOfDay.description}</p>
            </div>
          </div>
        </section>
      )}

      {/* Feature Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 px-6 pb-16">
        <div
          onClick={() => setScreen('encyclopedia')}
          className="bg-green-900 rounded-2xl p-6 cursor-pointer hover:bg-green-800"
        >
          <div className="text-3xl mb-3">📚</div>
          <h3 className="text-lg font-bold text-green-300 mb-2">Wildlife Encyclopedia</h3>
          <p className="text-green-400 text-sm">Browse Iowa plants and animals with safety info and first aid.</p>
        </div>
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