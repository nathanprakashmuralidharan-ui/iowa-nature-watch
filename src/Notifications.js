import { supabase } from './supabase'

const ALERT_RADIUS_METERS = 500
const CHECK_INTERVAL_MS = 60000 // check every 60 seconds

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

export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    alert('This browser does not support notifications.')
    return false
  }
  const permission = await Notification.requestPermission()
  return permission === 'granted'
}

export function startNotificationWatch(onStatusChange) {
  if (!navigator.geolocation) return null

  let lastNotifiedIds = new Set()

  const check = (position) => {
    const { latitude, longitude } = position.coords

    supabase
      .from('sightings')
      .select('*')
      .in('danger', ['dangerous', 'caution'])
      .then(({ data }) => {
        if (!data) return
        const nearby = data.filter(s => {
          const dist = getDistance(latitude, longitude, s.lat, s.lng)
          return dist <= ALERT_RADIUS_METERS
        })

        nearby.forEach(s => {
          if (!lastNotifiedIds.has(s.id)) {
            lastNotifiedIds.add(s.id)
            new Notification(`⚠️ ${s.danger === 'dangerous' ? 'DANGER' : 'CAUTION'} Nearby!`, {
              body: `${s.name} spotted ${Math.round(getDistance(latitude, longitude, s.lat, s.lng))}m away. ${s.note}`,
              icon: '/favicon.svg'
            })
          }
        })

        if (onStatusChange) onStatusChange(nearby.length)
      })
  }

  const watchId = navigator.geolocation.watchPosition(check, null, {
    enableHighAccuracy: true,
    maximumAge: 30000
  })

  return watchId
}

export function stopNotificationWatch(watchId) {
  if (watchId) navigator.geolocation.clearWatch(watchId)
}