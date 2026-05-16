import { useState, useEffect } from 'react'
import { supabase } from './supabase'

function Search({ onBack, onSelect }) {
  const [query, setQuery] = useState('')
  const [allSightings, setAllSightings] = useState([])
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('sightings')
      .select('*')
      .then(({ data }) => {
        if (data) {
          setAllSightings(data)
          setResults(data)
        }
        setLoading(false)
      })
  }, [])

  const handleSearch = (text) => {
    setQuery(text)
    if (text.trim() === '') {
      setResults(allSightings)
    } else {
      const filtered = allSightings.filter(s =>
        s.name.toLowerCase().includes(text.toLowerCase()) ||
        s.danger.toLowerCase().includes(text.toLowerCase()) ||
        s.note.toLowerCase().includes(text.toLowerCase())
      )
      setResults(filtered)
    }
  }

  const dangerIcon = (danger) => {
    if (danger === 'dangerous') return '🔴'
    if (danger === 'caution') return '🟡'
    return '🟢'
  }

  return (
    <div className="min-h-screen bg-green-950 text-white flex flex-col">

      {/* Header */}
      <header className="flex items-center px-6 py-4 border-b border-green-800">
        <button onClick={onBack} className="text-green-400 mr-4 text-lg">← Back</button>
        <h1 className="text-xl font-bold text-green-400">🌿 Iowa Nature Watch</h1>
      </header>

      {/* Search Bar */}
      <div className="px-6 py-4">
        <h2 className="text-lg font-bold text-green-300 mb-3">🔍 Search Sightings</h2>
        <input
          type="text"
          placeholder="Search by name, danger level..."
          value={query}
          onChange={e => handleSearch(e.target.value)}
          className="w-full bg-green-900 text-white placeholder-green-500 px-4 py-3 rounded-xl outline-none border border-green-700 focus:border-green-500"
        />
      </div>

      {/* Results */}
      <div className="px-6 pb-6 flex flex-col gap-3">
        {loading ? (
          <p className="text-green-400 text-center py-8">Loading sightings...</p>
        ) : results.length === 0 ? (
          <p className="text-green-400 text-center py-8">No sightings found for "{query}"</p>
        ) : (
          results.map(s => (
            <div key={s.id} onClick={() => onSelect(s)} className={`rounded-xl p-4 cursor-pointer hover:opacity-80 ${
              s.danger === 'dangerous' ? 'bg-red-900 border border-red-700' :
              s.danger === 'caution' ? 'bg-yellow-900 border border-yellow-700' :
              'bg-green-900 border border-green-700'
            }`}>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-2xl">{dangerIcon(s.danger)}</span>
                <p className="font-bold text-white text-lg">{s.name}</p>
              </div>
              <p className="text-sm opacity-70 mb-1">{s.note}</p>
              <p className="text-xs opacity-50">Reported by: {s.user_email}</p>
            </div>
          ))
        )}
      </div>

    </div>
  )
}

export default Search