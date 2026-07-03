import { getDepartmentByCode } from '@/lib/departments'

export interface DemoLead {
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
  "cours de l'Intendance",
  'rue du Commerce',
  'avenue Jean Jaurès',
  'place de la République',
]

const LAST_NAMES = ['Martin', 'Dupont', 'Bernard', 'Petit', 'Moreau', 'Leroy']

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function jitter(coord: number, amount = 0.08): number {
  return coord + (Math.random() - 0.5) * amount
}

function generateBusinessName(query: string): string {
  const q = query.trim() || 'Entreprise'
  if (Math.random() > 0.5) {
    const titled = q
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
    return `${pick(PREFIXES)} ${titled} ${pick(SUFFIXES)}`
  }
  return `Dr ${pick(LAST_NAMES)} & Associés`
}

function generateEmail(businessName: string): string {
  const slug = slugify(businessName).slice(0, 20)
  return `${pick(['contact', 'info', 'cabinet', 'accueil', 'hello'])}@${slug}.fr`
}

function generatePhone(): string {
  const p = pick(['01', '02', '03', '04', '05', '06', '07', '09'])
  const n = () => String(Math.floor(Math.random() * 90) + 10).padStart(2, '0')
  return `${p} ${n()} ${n()} ${n()} ${n()}`
}

function deptCenter(code: string) {
  const dept = getDepartmentByCode(code)
  if (dept) return { lat: dept.lat, lng: dept.lng, city: dept.name }
  return {
    lat: 46.6 + (Math.random() - 0.5) * 4,
    lng: 2.5 + (Math.random() - 0.5) * 4,
    city: 'France',
  }
}

export async function* generateDemoLeads(
  query: string,
  departements: string[],
  maxLeads = 12,
): AsyncGenerator<DemoLead> {
  let count = 0

  while (count < maxLeads) {
    const batchSize = Math.min(
      maxLeads - count,
      Math.floor(Math.random() * 2) + 1,
    )

    for (let i = 0; i < batchSize; i++) {
      const dept = pick(departements)
      const center = deptCenter(dept)
      const businessName = generateBusinessName(query)
      const slug = slugify(businessName)

      yield {
        business_name: businessName,
        email: generateEmail(businessName),
        phone: generatePhone(),
        website: Math.random() > 0.25 ? `${slug}.fr` : null,
        address: `${Math.floor(Math.random() * 120) + 1} ${pick(STREETS)}, ${center.city}`,
        departement_code: dept,
        lat: jitter(center.lat),
        lng: jitter(center.lng),
      }
      count++
    }

    await sleep(500 + Math.random() * 400)
  }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}
