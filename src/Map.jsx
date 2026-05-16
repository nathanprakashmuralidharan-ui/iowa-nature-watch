import { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { supabase } from './supabase'

// Fix default marker icon issue with leaflet
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const defaultSightings = [
  { id: 1, name: 'Bison', danger: 'caution', lat: 42.0308, lng: -93.6319, note: 'Spotted near Ada Hayden Park' },
  { id: 2, name: 'Poison Ivy', danger: 'dangerous', lat: 42.0347, lng: -93.6201, note: 'Along the trail near ISU campus' },
  { id: 3, name: 'White-tailed Deer', danger: 'safe', lat: 42.0275, lng: -93.6450, note: 'Grazing near Brookside Park' },
  { id: 4, name: 'Rattlesnake', danger: 'dangerous', lat: 42.0412, lng: -93.6178, note: 'Near the river trail' },
  { id: 5, name: 'Wild Turkey', danger: 'safe', lat: 42.0225, lng: -93.6387, note: 'Spotted on the north side' },
]

const dangerColor = (danger) => {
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

function Map({ onBack, selectedSighting }) {
  const [userSightings, setUserSightings] = useState([])

  useEffect(() => {
    supabase
      .from('sightings')
      .select('*')
      .then(({ data }) => {
        if (data) setUserSightings(data)
      })
  }, [])

  const sightings = [...defaultSightings, ...userSightings]

  return (
    <div className="min-h-screen bg-green-950 text-white flex flex-col">

      {/* Header */}
      <header className="flex items-center px-6 py-4 border-b border-green-800">
        <button onClick={onBack} className="text-green-400 mr-4 text-lg">← Back</button>
        <h1 className="text-xl font-bold text-green-400">🌿 Iowa Nature Watch</h1>
      </header>

      <div className="px-6 py-3">
        <h2 className="text-lg font-bold text-green-300">📍 Local Sightings — Ames, Iowa</h2>
        <p className="text-green-500 text-sm">Community reported plants and animals</p>
      </div>

      {/* Map */}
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
          {sightings.map(s => (
            <Marker key={s.id} position={[s.lat, s.lng]}>
              <Popup>
                <div style={{ minWidth: '150px' }}>
                  <p style={{ fontWeight: 'bold', fontSize: '16px' }}>{dangerColor(s.danger)} {s.name}</p>
                  <p style={{ color: s.danger === 'dangerous' ? 'red' : s.danger === 'caution' ? 'orange' : 'green', fontWeight: 'bold' }}>
                    {s.danger.toUpperCase()}
                  </p>
                  <p style={{ marginTop: '4px' }}>{s.note}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Sightings List */}
      <div className="px-6 pb-6 flex flex-col gap-3">
        {sightings.map(s => (
          <div key={s.id} className={`rounded-xl p-4 flex items-center gap-3 ${
            s.danger === 'dangerous' ? 'bg-red-900' :
            s.danger === 'caution' ? 'bg-yellow-900' :
            'bg-green-900'
          }`}>
            <span className="text-2xl">{dangerColor(s.danger)}</span>
            <div>
              <p className="font-bold text-white">{s.name}</p>
              <p className="text-sm opacity-70">{s.note}</p>
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}

export default Map