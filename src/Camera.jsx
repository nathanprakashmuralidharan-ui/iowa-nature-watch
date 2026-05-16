import { useRef, useState } from 'react'
import { supabase } from './supabase'

function Camera({ onBack, user }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [started, setStarted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [location, setLocation] = useState(null)

  const startCamera = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices()
      const cameras = devices.filter(d => d.kind === 'videoinput')
      console.log('Available cameras:', cameras)
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { deviceId: cameras[0]?.deviceId } 
      })
      setStarted(true)
      getLocation()
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
      }, 100)
    } catch (err) {
      console.log('Camera error:', err)
      alert(err.message)
    }
  }

  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => console.log('Location error:', err)
    )
  }
  const identify = async () => {
    if (!videoRef.current) return
    setLoading(true)
    setResult(null)

    try {
      const canvas = canvasRef.current
      canvas.width = videoRef.current.videoWidth
      canvas.height = videoRef.current.videoHeight
      canvas.getContext('2d').drawImage(videoRef.current, 0, 0)
      const imageData = canvas.toDataURL('image/jpeg').split(',')[1]
      console.log('Image captured, length:', imageData?.length)

      const apiKey = import.meta.env.VITE_OPENROUTER_KEY
      const response = await fetch(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'google/gemini-2.0-flash-001',
            messages: [{
              role: 'user',
              content: [
                { type: 'text', text: `You are a nature safety expert. Look at this image and:
1. Identify what plant or animal this is
2. Rate its danger level using ONLY these rules:
   - dangerous: venomous, poisonous, aggressive, or can cause serious harm to humans
   - caution: can bite/sting but rarely fatal, or toxic only if eaten
   - safe: harmless to humans
3. Give 2-3 important facts
4. If dangerous or caution, give 2-3 specific first aid steps to do IMMEDIATELY while getting to a hospital. Be specific to this exact animal or plant. If safe, write FIRSTAID: None needed.

Reply in this exact format:
NAME: (name of plant/animal)
DANGER: (dangerous or caution or safe)
FACTS: (your 2-3 facts)
FIRSTAID: (your 2-3 first aid steps, or "None needed" if safe)

Examples:
- Rattlesnake = dangerous
- Bee = caution
- Rabbit = safe
- Poison ivy = dangerous
- Deer = safe` },
                { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageData}` } }
              ]
            }]
          })
        }
      )
      const data = await response.json()
      console.log('Status:', response.status)
      console.log('AI response:', JSON.stringify(data))
      const text = data.choices[0].message.content
      const name = text.match(/NAME:\s*(.+)/)?.[1] || 'Unknown'
      const rawDanger = text.match(/DANGER:\s*(.+)/)?.[1]?.toLowerCase() || 'unknown'
      const danger = rawDanger.includes('dangerous') ? 'dangerous' : rawDanger.includes('caution') ? 'caution' : 'safe'
      const facts = text.match(/FACTS:\s*([\s\S]+?)(?=FIRSTAID:|$)/)?.[1]?.trim() || ''
      const firstaid = text.match(/FIRSTAID:\s*([\s\S]+)/)?.[1]?.trim() || ''
      setResult({ name, danger, facts, firstaid })
    } catch (err) {
      console.log('Full error:', err)
      alert('Error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-green-950 text-white flex flex-col">

      {/* Header */}
      <header className="flex items-center px-6 py-4 border-b border-green-800">
        <button onClick={onBack} className="text-green-400 mr-4 text-lg">← Back</button>
        <h1 className="text-xl font-bold text-green-400">🌿 Iowa Nature Watch</h1>
      </header>

      {/* Camera Area */}
      <div className="flex flex-col items-center justify-center flex-1 px-6 py-8">
        {!started ? (
          <div className="flex flex-col items-center gap-6">
            <p className="text-green-300 text-lg text-center">Ready to identify plants and animals around you</p>
            <button
              onClick={startCamera}
              className="bg-green-500 hover:bg-green-400 text-green-950 font-bold px-8 py-4 rounded-full text-lg"
            >
              📷 Open Camera
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 w-full max-w-lg">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full rounded-2xl border-2 border-green-700"
            />
            <button
              onClick={identify}
              disabled={loading}
              className="bg-green-500 hover:bg-green-400 text-green-950 font-bold px-8 py-4 rounded-full text-lg w-full"
            >
              {loading ? 'Identifying...' : '🔍 Identify This'}
            </button>
          </div>
        )}

        {/* Result Card */}
        {result && (
          <div className={`mt-6 rounded-2xl p-6 w-full max-w-lg ${
            result.danger === 'dangerous' ? 'bg-red-900 border border-red-500' :
            result.danger === 'caution' ? 'bg-yellow-900 border border-yellow-500' :
            'bg-green-900 border border-green-500'
          }`}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">
                {result.danger === 'dangerous' ? '🔴' : result.danger === 'caution' ? '🟡' : '🟢'}
              </span>
              <h2 className="text-xl font-bold text-white">{result.name}</h2>
            </div>
            <p className="text-sm font-bold uppercase mb-2 opacity-70">
              {result.danger === 'dangerous' ? '⚠️ DANGEROUS' : result.danger === 'caution' ? '⚠️ USE CAUTION' : '✅ SAFE'}
            </p>
            <p className="text-white opacity-80 mb-4">{result.facts}</p>

            {result.firstaid && result.firstaid !== 'None needed' && (
              <div className="mt-4 border-t border-white border-opacity-20 pt-4">
                <p className="text-white font-bold mb-2">🩹 First Aid Steps:</p>
                <p className="text-white opacity-80">{result.firstaid}</p>
              </div>
            )}

            {(result.danger === 'dangerous' || result.danger === 'caution') && (
              <button
                onClick={() => window.location.href = 'tel:911'}
                className="mt-5 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-full w-full"
              >
                📞 Call 911 — Emergency
              </button>
            )}

            <button
              onClick={async () => {
                console.log('Location:', location)
                console.log('User:', user)
                if (!location) {
                  alert('Getting your location... please try again in a second.')
                  getLocation()
                  return
                }
                const { error } = await supabase
                  .from('sightings')
                  .insert({
                    name: result.name,
                    danger: result.danger,
                    lat: location.lat,
                    lng: location.lng,
                    note: 'Reported via Iowa Nature Watch',
                    user_email: user?.email || 'anonymous',
                  })

                if (error) {
                  alert('Error saving sighting: ' + error.message)
                } else {
                  alert(`✅ ${result.name} reported to the map!`)
                }
              }}
              className="mt-3 flex items-center justify-center gap-2 bg-green-700 hover:bg-green-600 text-white font-bold py-3 rounded-full w-full"
            >
              📍 Report this Sighting
            </button>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}

export default Camera