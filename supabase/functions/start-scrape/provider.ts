export interface GeneratedLead {
  business_name: string
  email: string
  phone: string
  website: string | null
  address: string
  departement_code: string
  lat: number
  lng: number
}

const PREFIXES = [
  'Cabinet',
  'Clinique',
  'Centre',
  'Espace',
  'Studio',
  'Atelier',
  'Agence',
  'Dr',
]

const SUFFIXES = [
  'Lumière',
  'Éclat',
  'Harmonie',
  'Provence',
  'Nord',
  'Sud',
  'Premium',
  'Plus',
  'Associés',
  'Expert',
]

const STREETS = [
  'rue de Rivoli',
  'avenue des Champs-Élysées',
  'boulevard Haussmann',
  'place Bellecour',
  'cours de l\'Intendance',
  'rue du Commerce',
  'avenue Jean Jaurès',
  'place de la République',
]

const DEPT_CENTERS: Record<string, { lat: number; lng: number; city: string }> = {
  '75': { lat: 48.86, lng: 2.35, city: 'Paris' },
  '69': { lat: 45.76, lng: 4.84, city: 'Lyon' },
  '33': { lat: 44.84, lng: -0.58, city: 'Bordeaux' },
  '59': { lat: 50.63, lng: 3.07, city: 'Lille' },
  '13': { lat: 43.3, lng: 5.37, city: 'Marseille' },
  '44': { lat: 47.22, lng: -1.55, city: 'Nantes' },
  '31': { lat: 43.6, lng: 1.44, city: 'Toulouse' },
  '67': { lat: 48.58, lng: 7.75, city: 'Strasbourg' },
  '06': { lat: 43.7, lng: 7.27, city: 'Nice' },
  '38': { lat: 45.19, lng: 5.72, city: 'Grenoble' },
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function jitter(coord: number, amount = 0.08): number {
  return coord + (Math.random() - 0.5) * amount
}

function generateBusinessName(query: string): string {
  const q = query.trim()
  if (Math.random() > 0.5) {
    return `${randomItem(PREFIXES)} ${q.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')} ${randomItem(SUFFIXES)}`
  }
  return `Dr ${randomItem(['Martin', 'Dupont', 'Bernard', 'Petit', 'Moreau'])} & Associés`
}

function generateEmail(businessName: string): string {
  const slug = slugify(businessName).slice(0, 20)
  const prefixes = ['contact', 'info', 'cabinet', 'accueil', 'hello']
  return `${randomItem(prefixes)}@${slug}.fr`
}

function generatePhone(): string {
  const prefixes = ['01', '02', '03', '04', '05', '06', '07', '09']
  const p = randomItem(prefixes)
  const n = () => String(Math.floor(Math.random() * 90) + 10).padStart(2, '0')
  return `${p} ${n()} ${n()} ${n()} ${n()}`
}

export async function* fetchLeads(
  query: string,
  departements: string[],
  maxLeads = 50,
): AsyncGenerator<GeneratedLead> {
  let count = 0

  while (count < maxLeads) {
    const batchSize = Math.floor(Math.random() * 4) + 3
    for (let i = 0; i < batchSize && count < maxLeads; i++) {
      const dept = randomItem(departements)
      const center = DEPT_CENTERS[dept] ?? {
        lat: 46.6 + (Math.random() - 0.5) * 4,
        lng: 2.5 + (Math.random() - 0.5) * 4,
        city: 'France',
      }

      const businessName = generateBusinessName(query)
      const slug = slugify(businessName)

      yield {
        business_name: businessName,
        email: generateEmail(businessName),
        phone: generatePhone(),
        website: Math.random() > 0.2 ? `${slug}.fr` : null,
        address: `${Math.floor(Math.random() * 120) + 1} ${randomItem(STREETS)}, ${center.city}`,
        departement_code: dept,
        lat: jitter(center.lat),
        lng: jitter(center.lng),
      }
      count++
    }
    await new Promise((r) => setTimeout(r, 800 + Math.random() * 400))
  }
}
