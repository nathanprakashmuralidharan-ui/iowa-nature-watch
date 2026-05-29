import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet.heat'
import { supabase } from './supabase'
import { wildlife } from './Encyclopedia'

const createColoredIcon = (danger) => {
  const color = danger === 'dangerous' ? '#ef4444' : danger === 'caution' ? '#eab308' : '#22c55e'
  return L.divIcon({
    html: `<div style="
      width: 20px; height: 20px;
      background: ${color};
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2px solid white;
      box-shadow: 0 0 10px ${color};
    "></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 20],
    className: ''
  })
}

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const dangerIcon = (danger) => {
  if (danger === 'dangerous') return '🔴'
  if (danger === 'caution') return '🟡'
  return '🟢'
}

function FlyTo({ sighting }) {
  const map = useMap()
  useEffect(() => {
    if (sighting) {
      map.flyTo([sighting.lat, sighting.lng], 16, { duration: 1.5 })
    }
  }, [sighting])
  return null
}

function HeatmapLayer({ sightings }) {
  const map = useMap()
  useEffect(() => {
    const dangerousSightings = sightings.filter(s => s.danger === 'dangerous')
    if (dangerousSightings.length === 0) return
    const points = dangerousSightings.map(s => [s.lat, s.lng, 1.0])
    const heat = L.heatLayer(points, {
      radius: 40,
      blur: 25,
      maxZoom: 17,
      gradient: { 0.4: 'yellow', 0.6: 'orange', 1.0: 'red' }
    }).addTo(map)
    return () => map.removeLayer(heat)
  }, [sightings, map])
  return null
}

function Map({ onBack, selectedSighting, onViewSpecies }) {
  const [userSightings, setUserSightings] = useState([])
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    supabase
      .from('sightings')
      .select('*')
      .then(({ data }) => {
        if (data) setUserSightings(data)
      })
  }, [])

  const sightings = [...userSightings].filter(s =>
    filter === 'all' ? true : s.danger === filter
  )

  const findSpecies = (name) => wildlife.find(w => w.name.toLowerCase() === name.toLowerCase())

  if (selected) {
    const species = findSpecies(selected.name)
    return (
      <div className="min-h-screen bg-green-950 text-white flex flex-col">
        <header className="flex items-center px-6 py-4 border-b border-green-800">
          <button onClick={() => setSelected(null)} className="text-green-400 mr-4 text-lg">← Back</button>
          <h1 className="text-xl font-bold text-green-400">🌿 Iowa Nature Watch</h1>
        </header>
        <div className="px-6 py-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="text-4xl">{species?.emoji || '🌿'}</span>
            <div>
              <h2 className="text-2xl font-bold text-white">{selected.name}</h2>
              <p className="text-sm opacity-70">{dangerIcon(selected.danger)} {selected.danger.toUpperCase()}</p>
            </div>
          </div>
          <div className={`rounded-2xl p-5 border ${
            selected.danger === 'dangerous' ? 'bg-red-900 border-red-700' :
            selected.danger === 'caution' ? 'bg-yellow-900 border-yellow-700' :
            'bg-green-900 border-green-700'
          }`}>
            <p className="text-white">{selected.note}</p>
          </div>
          <div className="bg-green-900 rounded-2xl p-5 flex flex-col gap-2">
            <p className="text-green-300 font-bold">📍 Location</p>
            <p className="text-white opacity-80">Lat: {selected.lat?.toFixed(4)}, Lng: {selected.lng?.toFixed(4)}</p>
            <p className="text-green-300 font-bold mt-2">👤 Reported by</p>
            <p className="text-white opacity-80">{selected.user_email}</p>
            {selected.created_at && (
              <>
                <p className="text-green-300 font-bold mt-2">🕐 Reported on</p>
                <p className="text-white opacity-80">{new Date(selected.created_at).toLocaleString()}</p>
              </>
            )}
          </div>
          {species && (
            <div className="bg-green-900 rounded-2xl p-5">
              <p className="text-green-300 font-bold mb-2">💡 About this species</p>
              <p className="text-white opacity-80 mb-3">{species.facts}</p>
              <button
                onClick={() => onViewSpecies(species)}
                className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 rounded-full w-full"
              >
                📚 View in Encyclopedia
              </button>
            </div>
          )}
          {(selected.danger === 'dangerous' || selected.danger === 'caution') && (
            <div className="bg-red-900 border border-red-700 rounded-2xl p-5">
              <p className="text-red-300 font-bold mb-2">🩹 First Aid</p>
              <p className="text-white opacity-80">{species?.firstaid || 'Seek medical attention immediately.'}</p>
              <button
                onClick={() => window.location.href = 'tel:911'}
                className="mt-3 bg-red-600 hover:bg-red-500 text-white font-bold py-2 rounded-full w-full"
              >
                📞 Call 911
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-green-950 text-white flex flex-col">
      <header className="flex items-center px-6 py-4 border-b border-green-800">
        <button onClick={onBack} className="text-green-400 mr-4 text-lg">← Back</button>
        <h1 className="text-xl font-bold text-green-400">🌿 Iowa Nature Watch</h1>
      </header>

      <div className="px-6 py-3">
        <h2 className="text-lg font-bold text-green-300">📍 Local Sightings — Iowa</h2>
        <p className="text-green-500 text-sm mb-3">Tap a pin or card for full details</p>
        <div className="flex gap-2 flex-wrap">
          {['all', 'dangerous', 'caution', 'safe'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-sm font-bold capitalize ${
                filter === f
                  ? f === 'dangerous' ? 'bg-red-500 text-white'
                  : f === 'caution' ? 'bg-yellow-500 text-black'
                  : f === 'safe' ? 'bg-green-500 text-green-950'
                  : 'bg-white text-green-950'
                  : 'bg-green-900 text-green-300'
              }`}
            >
              {f === 'dangerous' ? '🔴' : f === 'caution' ? '🟡' : f === 'safe' ? '🟢' : '🗺️'} {f}
            </button>
          ))}
        </div>
      </div>

      <div style={{ height: '500px', margin: '0 24px 24px', borderRadius: '16px', overflow: 'hidden', border: '1px solid #166534' }}>
        <MapContainer
          center={[42.0308, -93.6319]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; OpenStreetMap contributors'
          />
          <FlyTo sighting={selectedSighting} />
          <HeatmapLayer sightings={userSightings} />
          {sightings.map(s => (
            <Marker key={s.id} position={[s.lat, s.lng]} icon={createColoredIcon(s.danger)}>
              <Popup>
                <div style={{ minWidth: '150px' }}>
                  <p style={{ fontWeight: 'bold', fontSize: '16px' }}>{dangerIcon(s.danger)} {s.name}</p>
                  <p style={{ color: s.danger === 'dangerous' ? 'red' : s.danger === 'caution' ? 'orange' : 'green', fontWeight: 'bold' }}>
                    {s.danger.toUpperCase()}
                  </p>
                  <p style={{ marginTop: '4px' }}>{s.note}</p>
                  <button
                    onClick={() => setSelected(s)}
                    style={{ marginTop: '8px', background: '#166534', color: 'white', border: 'none', padding: '4px 12px', borderRadius: '20px', cursor: 'pointer', width: '100%' }}
                  >
                    View Details
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <div className="px-6 pb-6 flex flex-col gap-3">
        {sightings.map(s => (
          <div
            key={s.id}
            onClick={() => setSelected(s)}
            className={`rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:opacity-80 ${
              s.danger === 'dangerous' ? 'bg-red-900' :
              s.danger === 'caution' ? 'bg-yellow-900' :
              'bg-green-900'
            }`}>
            <span className="text-2xl">{dangerIcon(s.danger)}</span>
            <div>
              <p className="font-bold text-white">{s.name}</p>
              <p className="text-sm opacity-70">{s.note}</p>
              {s.created_at && <p className="text-xs opacity-50">{new Date(s.created_at).toLocaleDateString()}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Map