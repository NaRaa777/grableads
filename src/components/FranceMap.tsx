import { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, GeoJSON, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'
import { cn } from '@/lib/utils'

const GEOJSON_URL =
  'https://france-geojson.gregoiredavid.fr/repo/departements.geojson'

interface MapMarker {
  id: string
  lat: number
  lng: number
}

interface FranceMapProps {
  selectedDepartments?: string[]
  markers?: MapMarker[]
  interactive?: boolean
  className?: string
  height?: string
}

function FitFrance({ interactive }: { interactive?: boolean }) {
  const map = useMap()
  useEffect(() => {
    map.fitBounds(
      [
        [41.3, -5.2],
        [51.2, 9.6],
      ],
      { padding: [8, 8] },
    )
    if (!interactive) {
      map.dragging.disable()
      map.touchZoom.disable()
      map.doubleClickZoom.disable()
      map.scrollWheelZoom.disable()
      map.boxZoom.disable()
      map.keyboard.disable()
    }
  }, [map, interactive])
  return null
}

const markerIcon = L.divIcon({
  className: 'lead-marker-wrapper',
  html: '<div class="lead-marker"></div>',
  iconSize: [12, 12],
  iconAnchor: [6, 6],
})

export function FranceMap({
  selectedDepartments = [],
  markers = [],
  interactive = false,
  className,
  height = '280px',
}: FranceMapProps) {
  const [geojson, setGeojson] = useState<GeoJSON.FeatureCollection | null>(null)

  useEffect(() => {
    fetch(GEOJSON_URL)
      .then((r) => r.json())
      .then(setGeojson)
      .catch(() => setGeojson(null))
  }, [])

  const selectedSet = useMemo(
    () => new Set(selectedDepartments),
    [selectedDepartments],
  )

  const style = (feature?: GeoJSON.Feature) => {
    const code = String(feature?.properties?.code ?? '')
    const selected = selectedSet.has(code)
    return {
      fillColor: selected ? '#2EE6A6' : '#131A24',
      fillOpacity: selected ? 0.35 : 0.05,
      color: selected ? '#2EE6A6' : '#1C2836',
      weight: selected ? 1.2 : 0.6,
    }
  }

  return (
    <div
      className={cn(
        'france-map-shell overflow-hidden rounded-2xl border border-border/80 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]',
        className,
      )}
      style={{ height }}
    >
      <MapContainer
        center={[46.6, 2.5]}
        zoom={5}
        style={{ height: '100%', width: '100%' }}
        zoomControl={interactive}
        attributionControl={false}
      >
        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
        <FitFrance interactive={interactive} />
        {geojson && (
          <GeoJSON data={geojson} style={style as never} />
        )}
        {markers.map((m) => (
          <Marker key={m.id} position={[m.lat, m.lng]} icon={markerIcon} />
        ))}
      </MapContainer>
    </div>
  )
}
