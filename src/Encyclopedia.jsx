import { useState, useEffect } from 'react'

export const wildlife = [
  { name: 'Bald Eagle', type: 'animal', danger: 'safe', emoji: '🦅', description: 'Iowa\'s state bird symbol. Large bird of prey found near rivers and lakes.', habitat: 'Rivers, lakes, forests', season: 'Year-round', firstaid: 'None needed', facts: 'Wingspan can reach 8 feet. Mates for life. Can live up to 20 years in the wild.' },
  { name: 'Rattlesnake', type: 'animal', danger: 'dangerous', emoji: '🐍', description: 'Venomous snake found in rocky areas and grasslands across Iowa.', habitat: 'Rocky areas, grasslands', season: 'Spring-Fall', firstaid: 'Keep calm, immobilize the bitten area, keep it below heart level, call 911 immediately. Do NOT suck the venom or apply ice.', facts: 'Can strike at 2/3 of their body length. Rattle is made of keratin. Heat-sensing pits detect prey.' },
  { name: 'White-tailed Deer', type: 'animal', danger: 'safe', emoji: '🦌', description: 'Most common large mammal in Iowa. Often seen at forest edges.', habitat: 'Forests, fields, suburbs', season: 'Year-round', firstaid: 'None needed', facts: 'Can run up to 30 mph. Fawns have no scent to hide from predators. Males shed antlers annually.' },
  { name: 'Poison Ivy', type: 'plant', danger: 'dangerous', emoji: '🌿', description: 'Common woodland plant that causes severe skin rashes on contact.', habitat: 'Woodlands, trails, roadsides', season: 'Spring-Fall', firstaid: 'Wash skin immediately with soap and water. Do not scratch. Apply calamine lotion. See doctor if rash spreads to face or eyes.', facts: 'Leaves of three, let it be. Berries are eaten by birds without harm. All parts of the plant are toxic.' },
  { name: 'Bison', type: 'animal', danger: 'caution', emoji: '🦬', description: 'North America\'s largest land animal. Can be found in Iowa wildlife reserves.', habitat: 'Grasslands, prairies', season: 'Year-round', firstaid: 'If charged, do not run. Find a large tree or vehicle for protection. Call park rangers.', facts: 'Can weigh up to 2000 lbs. Can run 35 mph despite their size. Nearly went extinct in the 1800s.' },
  { name: 'Wild Turkey', type: 'animal', danger: 'safe', emoji: '🦃', description: 'Large ground bird common across Iowa woodlands and fields.', habitat: 'Woodlands, fields', season: 'Year-round', firstaid: 'None needed', facts: 'Can fly short distances at 55 mph. Males display feathers to attract females. Ben Franklin preferred it as national bird.' },
  { name: 'Poison Hemlock', type: 'plant', danger: 'dangerous', emoji: '☠️', description: 'Extremely toxic plant that can be fatal if ingested. Looks similar to harmless plants.', habitat: 'Roadsides, fields, stream banks', season: 'Spring-Summer', firstaid: 'If ingested call Poison Control (1-800-222-1222) immediately. Do not induce vomiting. Go to ER immediately.', facts: 'Killed the philosopher Socrates. All parts are toxic. Has purple-spotted stems that help identify it.' },
  { name: 'Monarch Butterfly', type: 'animal', danger: 'safe', emoji: '🦋', description: 'Iconic orange butterfly that migrates through Iowa each year.', habitat: 'Fields, gardens, meadows', season: 'Summer-Fall', firstaid: 'None needed', facts: 'Migrates up to 3000 miles to Mexico. Milkweed is essential for their survival. Population has declined 90% since 1990s.' },
  { name: 'Milkweed', type: 'plant', danger: 'caution', emoji: '🌸', description: 'Important plant for Monarch butterflies but toxic if large amounts ingested.', habitat: 'Fields, roadsides, prairies', season: 'Summer', firstaid: 'If ingested in large amounts call Poison Control. Wash hands after handling.', facts: 'Only plant Monarch caterpillars eat. Sap can irritate skin. Over 100 species exist in North America.' },
  { name: 'Great Horned Owl', type: 'animal', danger: 'safe', emoji: '🦉', description: 'Large powerful owl found throughout Iowa. Active at night.', habitat: 'Forests, suburbs, parks', season: 'Year-round', firstaid: 'None needed', facts: 'Can rotate head 270 degrees. Silent flier due to special feathers. Eats skunks, rabbits, and other owls.' },
  { name: 'Coyote', type: 'animal', danger: 'caution', emoji: '🐺', description: 'Adaptable predator found across Iowa. Usually avoids humans.', habitat: 'Prairies, forests, suburbs', season: 'Year-round', firstaid: 'If bitten wash wound immediately and seek medical attention for rabies evaluation.', facts: 'Can run 40 mph. Mates for life. Communicates with howls, yips, and barks.' },
  { name: 'Wild Parsnip', type: 'plant', danger: 'dangerous', emoji: '🌼', description: 'Invasive plant whose sap causes severe burns when skin is exposed to sunlight.', habitat: 'Roadsides, fields, disturbed areas', season: 'Spring-Summer', firstaid: 'Wash affected area immediately. Cover skin from sunlight. Seek medical attention for severe burns.', facts: 'Native to Europe and Asia. Can grow 5 feet tall. Sap reaction is called phytophotodermatitis.' },
]

function Encyclopedia({ onBack, preSelected }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    if (preSelected) setSelected(preSelected)
  }, [preSelected])

  const filtered = wildlife.filter(w => {
    const matchSearch = w.name.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || w.type === filter || w.danger === filter
    return matchSearch && matchFilter
  })

  const dangerColor = (danger) => {
    if (danger === 'dangerous') return 'bg-red-900 border-red-700'
    if (danger === 'caution') return 'bg-yellow-900 border-yellow-700'
    return 'bg-green-900 border-green-700'
  }

  const dangerIcon = (danger) => {
    if (danger === 'dangerous') return '🔴'
    if (danger === 'caution') return '🟡'
    return '🟢'
  }

  if (selected) {
    return (
      <div className="min-h-screen bg-green-950 text-white flex flex-col">
        <header className="flex items-center px-6 py-4 border-b border-green-800">
          <button onClick={() => setSelected(null)} className="text-green-400 mr-4 text-lg">← Back</button>
          <h1 className="text-xl font-bold text-green-400">🌿 Iowa Nature Watch</h1>
        </header>
        <div className="px-6 py-6 flex flex-col gap-4">
          <div className="text-6xl text-center">{selected.emoji}</div>
          <h2 className="text-3xl font-bold text-center text-white">{selected.name}</h2>
          <div className={`rounded-2xl p-5 border ${dangerColor(selected.danger)}`}>
            <p className="text-sm font-bold uppercase opacity-70 mb-1">{dangerIcon(selected.danger)} {selected.danger.toUpperCase()}</p>
            <p className="text-white">{selected.description}</p>
          </div>
          <div className="bg-green-900 rounded-2xl p-5">
            <p className="font-bold text-green-300 mb-2">📍 Habitat</p>
            <p className="text-white opacity-80">{selected.habitat}</p>
          </div>
          <div className="bg-green-900 rounded-2xl p-5">
            <p className="font-bold text-green-300 mb-2">📅 Active Season</p>
            <p className="text-white opacity-80">{selected.season}</p>
          </div>
          <div className="bg-green-900 rounded-2xl p-5">
            <p className="font-bold text-green-300 mb-2">💡 Facts</p>
            <p className="text-white opacity-80">{selected.facts}</p>
          </div>
          {selected.firstaid !== 'None needed' && (
            <div className="bg-red-900 border border-red-700 rounded-2xl p-5">
              <p className="font-bold text-red-300 mb-2">🩹 First Aid</p>
              <p className="text-white opacity-80">{selected.firstaid}</p>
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

      <div className="px-6 py-4">
        <h2 className="text-lg font-bold text-green-300 mb-3">📚 Wildlife Encyclopedia</h2>
        <input
          type="text"
          placeholder="Search plants and animals..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-green-900 text-white placeholder-green-500 px-4 py-3 rounded-xl outline-none border border-green-700 focus:border-green-500 mb-3"
        />
        <div className="flex gap-2 flex-wrap">
          {['all', 'animal', 'plant', 'dangerous', 'caution', 'safe'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-sm font-bold capitalize ${filter === f ? 'bg-green-500 text-green-950' : 'bg-green-900 text-green-300'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 pb-6 flex flex-col gap-3">
        {filtered.map(w => (
          <div
            key={w.name}
            onClick={() => setSelected(w)}
            className={`rounded-xl p-4 border cursor-pointer hover:opacity-80 flex items-center gap-4 ${dangerColor(w.danger)}`}
          >
            <span className="text-4xl">{w.emoji}</span>
            <div>
              <p className="font-bold text-white text-lg">{w.name}</p>
              <p className="text-sm opacity-70 capitalize">{w.type} · {dangerIcon(w.danger)} {w.danger}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Encyclopedia