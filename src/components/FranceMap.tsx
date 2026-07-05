import { useEffect, useMemo, useState, memo, useCallback } from 'react'
import {
  MapContainer,
  TileLayer,
  GeoJSON,
  Marker,
  Tooltip,
  useMap,
} from 'react-leaflet'
import L from 'leaflet'
import { cn } from '@/lib/utils'
import {
  DEPARTMENTS,
  isSameDeptCode,
  normalizeDeptCode,
} from '@/lib/departments'
import type { EmailStatus } from '@/types/database'

const GEOJSON_URLS = [
  'https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements.geojson',
  'https://france-geojson.gregoiredavid.fr/repo/departements.geojson',
]

const COUNTRIES_GEOJSON_URL =
  'https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json'

const NEIGHBOR_BOUNDS = L.latLngBounds([35.5, -12], [55.5, 18])

const FRANCE_VIEW = { center: [46.55, 2.45] as [number, number], zoom: 5.15 }

export interface LeadMapPoint {
  id: string
  lat: number
  lng: number
  name: string
  status?: EmailStatus
}

export type MapFocusMode = 'idle' | 'selection' | 'search'

interface FranceMapProps {
  selectedDepartments?: string[]
  leads?: LeadMapPoint[]
  interactive?: boolean
  focusMode?: MapFocusMode
  onDepartmentToggle?: (code: string) => void
  autoFitMarkers?: boolean
  className?: string
  height?: string
}

const leadIconCache = new Map<string, L.DivIcon>()

function getLeadIcon(status?: EmailStatus) {
  const key = status ?? 'default'
  let icon = leadIconCache.get(key)
  if (!icon) {
    icon = L.divIcon({
      className: 'lead-marker-wrapper',
      html: `<div class="lead-marker lead-marker--${key}" aria-hidden="true"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    })
    leadIconCache.set(key, icon)
  }
  return icon
}

function featureDeptCode(feature: GeoJSON.Feature): string {
  const props = feature.properties ?? {}
  const raw = props.code ?? props.CODE_DEP ?? props.code_dep ?? ''
  return normalizeDeptCode(String(raw))
}

function isSelectedDept(code: string, selectedDepartments: string[]): boolean {
  return selectedDepartments.some((c) => isSameDeptCode(c, code))
}

function getBoundsFromCentroids(codes: string[]): L.LatLngBounds | null {
  let bounds: L.LatLngBounds | null = null
  const pad = 0.45

  for (const code of codes) {
    const dept = DEPARTMENTS.find((d) => isSameDeptCode(d.code, code))
    if (!dept) continue
    const box = L.latLngBounds(
      [dept.lat - pad, dept.lng - pad],
      [dept.lat + pad, dept.lng + pad],
    )
    bounds = bounds ? bounds.extend(box) : box
  }

  return bounds
}

function getBoundsFromGeojson(
  geojson: GeoJSON.FeatureCollection,
  codes: string[],
): L.LatLngBounds | null {
  let bounds: L.LatLngBounds | null = null

  for (const feature of geojson.features) {
    const code = featureDeptCode(feature)
    if (!isSelectedDept(code, codes)) continue
    const layerBounds = L.geoJSON(feature).getBounds()
    bounds = bounds ? bounds.extend(layerBounds) : layerBounds
  }

  return bounds
}

function MapPanesSetup() {
  const map = useMap()

  useEffect(() => {
    if (!map.getPane('maskPane')) {
      map.createPane('maskPane')
      const pane = map.getPane('maskPane')
      if (pane) pane.style.zIndex = '415'
    }
    if (!map.getPane('focusGlowPane')) {
      map.createPane('focusGlowPane')
      const pane = map.getPane('focusGlowPane')
      if (pane) pane.style.zIndex = '440'
    }
    if (!map.getPane('focusPane')) {
      map.createPane('focusPane')
      const pane = map.getPane('focusPane')
      if (pane) pane.style.zIndex = '450'
    }
  }, [map])

  return null
}

function MapViewportController({
  geojson,
  selectedDepartments,
  focusMode,
}: {
  geojson: GeoJSON.FeatureCollection | null
  selectedDepartments: string[]
  focusMode: MapFocusMode
}) {
  const map = useMap()
  const selectedKey = selectedDepartments.slice().sort().join(',')

  useEffect(() => {
    const isFocused =
      selectedDepartments.length > 0 && focusMode !== 'idle'

    if (!isFocused) {
      map.setView(FRANCE_VIEW.center, FRANCE_VIEW.zoom, { animate: true })
      return
    }

    const bounds =
      (geojson && getBoundsFromGeojson(geojson, selectedDepartments)) ??
      getBoundsFromCentroids(selectedDepartments)

    if (!bounds) return

    map.fitBounds(bounds, {
      padding: [36, 36],
      maxZoom: focusMode === 'search' ? 8 : 7.5,
      animate: true,
    })
  }, [geojson, selectedKey, focusMode, map, selectedDepartments])

  return null
}

function isFranceCountry(name: string): boolean {
  return /^france$/i.test(name.trim())
}

function isNeighborCountry(feature: GeoJSON.Feature): boolean {
  const name = String(feature.properties?.name ?? '')
  if (isFranceCountry(name)) return false
  try {
    return NEIGHBOR_BOUNDS.intersects(L.geoJSON(feature).getBounds())
  } catch {
    return false
  }
}

function tagNeighborPath(layer: L.Layer) {
  const apply = () => {
    const el = (layer as L.Path).getElement?.()
    if (el) el.classList.add('map-neighbor-country')
  }
  apply()
  layer.on('add', apply)
}

function NeighboringCountriesLayer({ enabled }: { enabled?: boolean }) {
  const [countries, setCountries] = useState<GeoJSON.FeatureCollection | null>(
    null,
  )

  useEffect(() => {
    if (!enabled) return
    let cancelled = false

    fetch(COUNTRIES_GEOJSON_URL)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) setCountries(data as GeoJSON.FeatureCollection)
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [enabled])

  const neighbors = useMemo(() => {
    if (!countries) return null
    const features = countries.features.filter(isNeighborCountry)
    return { type: 'FeatureCollection' as const, features }
  }, [countries])

  const neighborStyle = useCallback(
    () => ({
      fillColor: '#020508',
      fillOpacity: 0.78,
      color: '#0a121c',
      weight: 0.6,
      opacity: 0.85,
    }),
    [],
  )

  const onEachNeighbor = useCallback(
    (_feature: GeoJSON.Feature, layer: L.Layer) => {
      tagNeighborPath(layer)
    },
    [],
  )

  if (!enabled || !neighbors || neighbors.features.length === 0) return null

  return (
    <GeoJSON
      data={neighbors}
      pane="maskPane"
      style={neighborStyle as never}
      onEachFeature={onEachNeighbor}
      interactive={false}
    />
  )
}

function MapHoverWheelZoom({ enabled }: { enabled?: boolean }) {
  const map = useMap()

  useEffect(() => {
    if (!enabled) {
      map.scrollWheelZoom.disable()
      return
    }

    map.scrollWheelZoom.disable()
    const container = map.getContainer()

    const onEnter = () => {
      map.scrollWheelZoom.enable()
    }

    const onLeave = () => {
      map.scrollWheelZoom.disable()
    }

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
    }

    container.addEventListener('mouseenter', onEnter)
    container.addEventListener('mouseleave', onLeave)
    container.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      container.removeEventListener('mouseenter', onEnter)
      container.removeEventListener('mouseleave', onLeave)
      container.removeEventListener('wheel', onWheel)
      map.scrollWheelZoom.disable()
    }
  }, [map, enabled])

  return null
}

function MapInteractionSetup({ interactive }: { interactive?: boolean }) {
  const map = useMap()

  useEffect(() => {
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

function LeadMarkers({ leads }: { leads: LeadMapPoint[] }) {
  return (
    <>
      {leads.map((lead) => (
        <Marker
          key={lead.id}
          position={[lead.lat, lead.lng]}
          icon={getLeadIcon(lead.status)}
          zIndexOffset={1000}
        >
          <Tooltip
            direction="top"
            offset={[0, -10]}
            opacity={1}
            className="lead-map-tooltip"
          >
            <span className="lead-map-tooltip__name">{lead.name}</span>
            {lead.status === 'verified' && (
              <span className="lead-map-tooltip__badge">✓ Vérifié</span>
            )}
            {lead.status === 'checking' && (
              <span className="lead-map-tooltip__badge lead-map-tooltip__badge--pending">
                Vérification…
              </span>
            )}
          </Tooltip>
        </Marker>
      ))}
    </>
  )
}

function DepartmentLayers({
  geojson,
  selectedDepartments,
  focusMode,
  interactive,
  onDepartmentToggle,
}: {
  geojson: GeoJSON.FeatureCollection
  selectedDepartments: string[]
  focusMode: MapFocusMode
  interactive?: boolean
  onDepartmentToggle?: (code: string) => void
}) {
  const selectedKey = selectedDepartments.slice().sort().join(',')
  const isFocused =
    selectedDepartments.length > 0 && focusMode !== 'idle'
  const isSearch = focusMode === 'search'

  const selectedGeoJson = useMemo(() => {
    const features = geojson.features.filter((f) =>
      isSelectedDept(featureDeptCode(f), selectedDepartments),
    )
    return { type: 'FeatureCollection' as const, features }
  }, [geojson, selectedKey, selectedDepartments])

  const getBaseStyle = useCallback(
    (feature?: GeoJSON.Feature, hovered = false) => {
      const code = feature ? featureDeptCode(feature) : ''
      const selected = isSelectedDept(code, selectedDepartments)

      if (isFocused) {
        if (selected) {
          return { fillOpacity: 0, opacity: 0, weight: 0 }
        }
        return {
          fillColor: '#060a10',
          fillOpacity: isSearch ? 0.72 : 0.58,
          color: '#101820',
          weight: 0.35,
        }
      }

      return {
        fillColor: selected ? '#2EE6A6' : hovered ? '#151c28' : '#0f141c',
        fillOpacity: selected ? 0.42 : hovered ? 0.94 : 0.9,
        color: selected ? '#2EE6A6' : hovered ? '#2EE6A6' : '#1e2a3a',
        weight: selected ? 1.3 : hovered ? 0.7 : 0.45,
      }
    },
    [selectedKey, isFocused, isSearch, selectedDepartments],
  )

  const baseStyle = useCallback(
    (feature?: GeoJSON.Feature) => getBaseStyle(feature),
    [getBaseStyle],
  )

  const onEachBaseFeature = useCallback(
    (feature: GeoJSON.Feature, layer: L.Layer) => {
      const code = featureDeptCode(feature)

      if (!interactive || !onDepartmentToggle || isSearch) return

      const path = layer as L.Path
      path.on({
        click: (e) => {
          L.DomEvent.stopPropagation(e)
          onDepartmentToggle(code)
        },
        mouseover: () => {
          if (!isFocused) path.setStyle(getBaseStyle(feature, true))
        },
        mouseout: () => {
          if (!isFocused) path.setStyle(getBaseStyle(feature))
        },
      })
    },
    [interactive, onDepartmentToggle, isSearch, isFocused, getBaseStyle],
  )

  return (
    <>
      <GeoJSON
        key={`base-${selectedKey}-${focusMode}`}
        data={geojson}
        style={baseStyle as never}
        onEachFeature={onEachBaseFeature}
      />
      {isFocused && selectedGeoJson.features.length > 0 && (
        <>
          <GeoJSON
            key={`glow-outer-${selectedKey}`}
            data={selectedGeoJson}
            pane="focusGlowPane"
            style={{
              fillOpacity: 0,
              color: '#2EE6A6',
              weight: isSearch ? 16 : 12,
              opacity: isSearch ? 0.28 : 0.18,
            }}
            interactive={false}
          />
          <GeoJSON
            key={`glow-mid-${selectedKey}`}
            data={selectedGeoJson}
            pane="focusGlowPane"
            style={{
              fillOpacity: 0,
              color: '#2EE6A6',
              weight: isSearch ? 8 : 6,
              opacity: isSearch ? 0.55 : 0.4,
            }}
            interactive={false}
          />
          <GeoJSON
            key={`focus-${selectedKey}`}
            data={selectedGeoJson}
            pane="focusPane"
            style={{
              fillColor: '#2EE6A6',
              fillOpacity: isSearch ? 0.22 : 0.16,
              color: '#2EE6A6',
              weight: isSearch ? 3 : 2.5,
              opacity: 1,
            }}
            interactive={false}
          />
        </>
      )}
    </>
  )
}

function FranceMapInner({
  selectedDepartments = [],
  leads = [],
  interactive = false,
  focusMode = 'idle',
  onDepartmentToggle,
  className,
  height = '280px',
}: FranceMapProps) {
  const [geojson, setGeojson] = useState<GeoJSON.FeatureCollection | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadGeojson() {
      for (const url of GEOJSON_URLS) {
        try {
          const res = await fetch(url)
          if (!res.ok) continue
          const data = (await res.json()) as GeoJSON.FeatureCollection
          if (!cancelled) {
            setGeojson(data)
            return
          }
        } catch {
          /* try next source */
        }
      }
    }

    void loadGeojson()
    return () => {
      cancelled = true
    }
  }, [])

  const isFocused =
    selectedDepartments.length > 0 && focusMode !== 'idle'
  const isSearch = focusMode === 'search'
  const canSelectDepts =
    interactive && Boolean(onDepartmentToggle) && !isFocused
  const showLeads = leads.length > 0

  return (
    <div
      className={cn(
        'france-map-shell overflow-hidden rounded-2xl border border-border/80 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]',
        interactive && 'france-map-shell--interactive',
        interactive && 'france-map-shell--blur-neighbors',
        isFocused && 'france-map-shell--focused',
        isSearch && 'france-map-shell--searching',
        showLeads && 'france-map-shell--has-leads',
        className,
      )}
      style={{ height }}
    >
      {interactive && (
        <div className="france-map-overlay" aria-hidden="true">
          {canSelectDepts ? (
            <span className="france-map-overlay__hint">
              Cliquez sur la carte pour sélectionner
            </span>
          ) : focusMode === 'search' ? (
            <span className="france-map-overlay__hint france-map-overlay__hint--live">
              <span className="pulse-dot" />
              Recherche en cours
              {showLeads && ` · ${leads.length} lead${leads.length > 1 ? 's' : ''}`}
            </span>
          ) : isFocused ? (
            <span className="france-map-overlay__hint france-map-overlay__hint--focus">
              Zone de recherche
            </span>
          ) : null}
        </div>
      )}

      <MapContainer
        center={FRANCE_VIEW.center}
        zoom={FRANCE_VIEW.zoom}
        style={{ height: '100%', width: '100%' }}
        zoomControl={interactive}
        attributionControl={false}
        scrollWheelZoom={false}
        minZoom={4.5}
        maxZoom={12}
      >
        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png" />
        <MapPanesSetup />
        <MapInteractionSetup interactive={interactive} />
        <MapHoverWheelZoom enabled={interactive} />
        <NeighboringCountriesLayer enabled={interactive} />
        <MapViewportController
          geojson={geojson}
          selectedDepartments={selectedDepartments}
          focusMode={focusMode}
        />
        {geojson ? (
          <DepartmentLayers
            geojson={geojson}
            selectedDepartments={selectedDepartments}
            focusMode={focusMode}
            interactive={interactive}
            onDepartmentToggle={onDepartmentToggle}
          />
        ) : null}
        <LeadMarkers leads={leads} />
      </MapContainer>
    </div>
  )
}

export const FranceMap = memo(FranceMapInner)
