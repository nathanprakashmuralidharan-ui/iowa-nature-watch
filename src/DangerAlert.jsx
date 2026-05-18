import { useState, useEffect } from 'react'
import { supabase } from './supabase'

const ALERT_RADIUS_METERS = 500

function getDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function DangerAlert({ onBack }) {
  const [location, setLocation] = useState(null)
  const [alerts, setAlerts] = useState([])
  const [allSightings, setAllSightings] = useState([])
  const [watching, setWatching] = useState(false)
  const [watchId, setWatchId] = useState(null)

  useEffect(() => {
    supabase
      .from('sightings')
      .select('*')
      .in('danger', ['dangerous', 'caution'])
      .then(({ data }) => {
        if (data) setAllSightings(data)
      })
  }, [])

  useEffect(() => {
    if (location && allSightings.length > 0) {
      const nearby = allSightings.filter(s => {
        const dist = getDistance(location.lat, location.lng, s.lat, s.lng)
        s.distance = Math.round(dist)
        return dist <= ALERT_RADIUS_METERS
      })
      nearby.sort((a, b) => a.distance - b.distance)
      setAlerts(nearby)
    }
  }, [location, allSightings])

  const startWatching = () => {
    const id = navigator.geolocation.watchPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => console.log('Location error:', err),
      { enableHighAccuracy: true, maximumAge: 5000 }
    )
    setWatchId(id)
    setWatching(true)
  }

  const stopWatching = () => {
    navigator.geolocation.clearWatch(watchId)
    setWatching(false)
    setAlerts([])
    setLocation(null)
  }

  return (
    <div className="min-h-screen bg-green-950 text-white flex flex-col">

      {/* Header */}
      <header className="flex items-center px-6 py-4 border-b border-green-800">
        <button onClick={onBack} className="text-green-400 mr-4 text-lg">← Back</button>
        <h1 className="text-xl font-bold text-green-400">🌿 Iowa Nature Watch</h1>
      </header>

      <div className="px-6 py-4">
        <h2 className="text-lg font-bold text-green-300 mb-1">⚠️ Danger Alerts</h2>
        <p className="text-green-500 text-sm mb-4">Get warned about dangerous sightings within {ALERT_RADIUS_METERS}m of you</p>

        {!watching ? (
          <button
            onClick={startWatching}
            className="bg-red-600 hover:bg-red-500 text-white font-bold px-6 py-3 rounded-full w-full"
          >
            🔴 Start Monitoring My Location
          </button>
        ) : (
          <button
            onClick={stopWatching}
            className="bg-green-700 hover:bg-green-600 text-white font-bold px-6 py-3 rounded-full w-full"
          >
            ⏹ Stop Monitoring
          </button>
        )}

        {watching && location && (
          <p className="text-green-400 text-sm text-center mt-3">
            📍 Monitoring your location...
          </p>
        )}
      </div>

      {/* Alerts */}
      <div className="px-6 pb-6 flex flex-col gap-3">
        {watching && alerts.length === 0 && location && (
          <div className="bg-green-900 rounded-2xl p-6 text-center">
            <p className="text-4xl mb-3">✅</p>
            <p className="text-green-300 font-bold">No dangers nearby!</p>
            <p className="text-green-500 text-sm mt-1">No dangerous sightings within {ALERT_RADIUS_METERS}m</p>
          </div>
        )}

        {alerts.map(s => (
          <div key={s.id} className={`rounded-2xl p-5 border ${
            s.danger === 'dangerous' ? 'bg-red-900 border-red-500' : 'bg-yellow-900 border-yellow-500'
          }`}>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{s.danger === 'dangerous' ? '🔴' : '🟡'}</span>
              <div>
                <p className="font-bold text-white text-lg">{s.name}</p>
                <p className="text-sm opacity-70">{s.distance}m away</p>
              </div>
            </div>
            <p className="text-sm opacity-80">{s.note}</p>
            {s.danger === 'dangerous' && (
              <button
                onClick={() => window.location.href = 'tel:911'}
                className="mt-3 bg-red-600 hover:bg-red-500 text-white font-bold py-2 rounded-full w-full"
              >
                📞 Call 911
              </button>
            )}
          </div>
        ))}
      </div>

    </div>
  )
}

export default DangerAlert