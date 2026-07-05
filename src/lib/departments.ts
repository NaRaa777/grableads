export interface Department {
  code: string
  name: string
  lat: number
  lng: number
}

export const DEPARTMENTS: Department[] = [
  { code: '01', name: 'Ain', lat: 46.2, lng: 5.22 },
  { code: '02', name: 'Aisne', lat: 49.56, lng: 3.62 },
  { code: '03', name: 'Allier', lat: 46.34, lng: 3.42 },
  { code: '04', name: 'Alpes-de-Haute-Provence', lat: 44.09, lng: 6.08 },
  { code: '05', name: 'Hautes-Alpes', lat: 44.66, lng: 6.08 },
  { code: '06', name: 'Alpes-Maritimes', lat: 43.7, lng: 7.27 },
  { code: '07', name: 'Ardèche', lat: 44.73, lng: 4.6 },
  { code: '08', name: 'Ardennes', lat: 49.77, lng: 4.72 },
  { code: '09', name: 'Ariège', lat: 42.97, lng: 1.61 },
  { code: '10', name: 'Aube', lat: 48.3, lng: 4.08 },
  { code: '11', name: 'Aude', lat: 43.21, lng: 2.35 },
  { code: '12', name: 'Aveyron', lat: 44.35, lng: 2.57 },
  { code: '13', name: 'Bouches-du-Rhône', lat: 43.3, lng: 5.37 },
  { code: '14', name: 'Calvados', lat: 49.18, lng: -0.37 },
  { code: '15', name: 'Cantal', lat: 45.04, lng: 2.66 },
  { code: '16', name: 'Charente', lat: 45.65, lng: 0.16 },
  { code: '17', name: 'Charente-Maritime', lat: 45.74, lng: -0.63 },
  { code: '18', name: 'Cher', lat: 47.08, lng: 2.4 },
  { code: '19', name: 'Corrèze', lat: 45.27, lng: 1.77 },
  { code: '21', name: "Côte-d'Or", lat: 47.32, lng: 5.04 },
  { code: '22', name: "Côtes-d'Armor", lat: 48.45, lng: -3.05 },
  { code: '23', name: 'Creuse', lat: 46.17, lng: 2.04 },
  { code: '24', name: 'Dordogne', lat: 45.18, lng: 0.72 },
  { code: '25', name: 'Doubs', lat: 47.24, lng: 6.02 },
  { code: '26', name: 'Drôme', lat: 44.73, lng: 5.22 },
  { code: '27', name: 'Eure', lat: 49.02, lng: 1.15 },
  { code: '28', name: 'Eure-et-Loir', lat: 48.45, lng: 1.49 },
  { code: '29', name: 'Finistère', lat: 48.39, lng: -4.49 },
  { code: '2A', name: 'Corse-du-Sud', lat: 41.92, lng: 8.74 },
  { code: '2B', name: 'Haute-Corse', lat: 42.4, lng: 9.2 },
  { code: '30', name: 'Gard', lat: 43.84, lng: 4.36 },
  { code: '31', name: 'Haute-Garonne', lat: 43.6, lng: 1.44 },
  { code: '32', name: 'Gers', lat: 43.65, lng: 0.59 },
  { code: '33', name: 'Gironde', lat: 44.84, lng: -0.58 },
  { code: '34', name: 'Hérault', lat: 43.61, lng: 3.88 },
  { code: '35', name: 'Ille-et-Vilaine', lat: 48.11, lng: -1.68 },
  { code: '36', name: 'Indre', lat: 46.81, lng: 1.69 },
  { code: '37', name: 'Indre-et-Loire', lat: 47.39, lng: 0.69 },
  { code: '38', name: 'Isère', lat: 45.19, lng: 5.72 },
  { code: '39', name: 'Jura', lat: 46.67, lng: 5.55 },
  { code: '40', name: 'Landes', lat: 43.89, lng: -0.5 },
  { code: '41', name: 'Loir-et-Cher', lat: 47.59, lng: 1.34 },
  { code: '42', name: 'Loire', lat: 45.44, lng: 4.39 },
  { code: '43', name: 'Haute-Loire', lat: 45.04, lng: 3.88 },
  { code: '44', name: 'Loire-Atlantique', lat: 47.22, lng: -1.55 },
  { code: '45', name: 'Loiret', lat: 47.9, lng: 1.9 },
  { code: '46', name: 'Lot', lat: 44.61, lng: 1.44 },
  { code: '47', name: 'Lot-et-Garonne', lat: 44.2, lng: 0.62 },
  { code: '48', name: 'Lozère', lat: 44.52, lng: 3.5 },
  { code: '49', name: 'Maine-et-Loire', lat: 47.47, lng: -0.55 },
  { code: '50', name: 'Manche', lat: 49.11, lng: -1.36 },
  { code: '51', name: 'Marne', lat: 49.04, lng: 4.36 },
  { code: '52', name: 'Haute-Marne', lat: 48.11, lng: 5.14 },
  { code: '53', name: 'Mayenne', lat: 48.07, lng: -0.77 },
  { code: '54', name: 'Meurthe-et-Moselle', lat: 48.69, lng: 6.18 },
  { code: '55', name: 'Meuse', lat: 49.12, lng: 5.38 },
  { code: '56', name: 'Morbihan', lat: 47.75, lng: -2.76 },
  { code: '57', name: 'Moselle', lat: 49.12, lng: 6.18 },
  { code: '58', name: 'Nièvre', lat: 47.13, lng: 3.16 },
  { code: '59', name: 'Nord', lat: 50.63, lng: 3.07 },
  { code: '60', name: 'Oise', lat: 49.44, lng: 2.41 },
  { code: '61', name: 'Orne', lat: 48.43, lng: 0.09 },
  { code: '62', name: 'Pas-de-Calais', lat: 50.29, lng: 2.78 },
  { code: '63', name: 'Puy-de-Dôme', lat: 45.78, lng: 3.08 },
  { code: '64', name: 'Pyrénées-Atlantiques', lat: 43.3, lng: -0.37 },
  { code: '65', name: 'Hautes-Pyrénées', lat: 43.23, lng: 0.07 },
  { code: '66', name: 'Pyrénées-Orientales', lat: 42.7, lng: 2.9 },
  { code: '67', name: 'Bas-Rhin', lat: 48.58, lng: 7.75 },
  { code: '68', name: 'Haut-Rhin', lat: 47.75, lng: 7.34 },
  { code: '69', name: 'Rhône', lat: 45.76, lng: 4.84 },
  { code: '70', name: 'Haute-Saône', lat: 47.64, lng: 6.15 },
  { code: '71', name: 'Saône-et-Loire', lat: 46.78, lng: 4.85 },
  { code: '72', name: 'Sarthe', lat: 48.0, lng: 0.2 },
  { code: '73', name: 'Savoie', lat: 45.57, lng: 6.08 },
  { code: '74', name: 'Haute-Savoie', lat: 46.2, lng: 6.14 },
  { code: '75', name: 'Paris', lat: 48.86, lng: 2.35 },
  { code: '76', name: 'Seine-Maritime', lat: 49.44, lng: 1.1 },
  { code: '77', name: 'Seine-et-Marne', lat: 48.62, lng: 2.95 },
  { code: '78', name: 'Yvelines', lat: 48.8, lng: 1.99 },
  { code: '79', name: 'Deux-Sèvres', lat: 46.32, lng: -0.46 },
  { code: '80', name: 'Somme', lat: 49.89, lng: 2.3 },
  { code: '81', name: 'Tarn', lat: 43.93, lng: 2.15 },
  { code: '82', name: 'Tarn-et-Garonne', lat: 44.04, lng: 1.34 },
  { code: '83', name: 'Var', lat: 43.12, lng: 6.07 },
  { code: '84', name: 'Vaucluse', lat: 43.95, lng: 5.13 },
  { code: '85', name: 'Vendée', lat: 46.67, lng: -1.43 },
  { code: '86', name: 'Vienne', lat: 46.58, lng: 0.34 },
  { code: '87', name: 'Haute-Vienne', lat: 45.83, lng: 1.26 },
  { code: '88', name: 'Vosges', lat: 48.17, lng: 6.45 },
  { code: '89', name: 'Yonne', lat: 47.8, lng: 3.57 },
  { code: '90', name: 'Territoire de Belfort', lat: 47.64, lng: 6.86 },
  { code: '91', name: 'Essonne', lat: 48.53, lng: 2.24 },
  { code: '92', name: 'Hauts-de-Seine', lat: 48.85, lng: 2.24 },
  { code: '93', name: 'Seine-Saint-Denis', lat: 48.91, lng: 2.44 },
  { code: '94', name: 'Val-de-Marne', lat: 48.79, lng: 2.47 },
  { code: '95', name: "Val-d'Oise", lat: 49.05, lng: 2.1 },
  { code: '971', name: 'Guadeloupe', lat: 16.27, lng: -61.55 },
  { code: '972', name: 'Martinique', lat: 14.64, lng: -61.02 },
  { code: '973', name: 'Guyane', lat: 4.94, lng: -52.33 },
  { code: '974', name: 'La Réunion', lat: -21.11, lng: 55.54 },
  { code: '976', name: 'Mayotte', lat: -12.83, lng: 45.17 },
]

export function normalizeDeptCode(code: string | number): string {
  const s = String(code).trim().toUpperCase()
  if (s === '2A' || s === '2B') return s
  if (/^\d+$/.test(s)) {
    const n = parseInt(s, 10)
    return n < 10 ? `0${n}` : String(n)
  }
  return s
}

export function isSameDeptCode(a: string, b: string): boolean {
  return normalizeDeptCode(a) === normalizeDeptCode(b)
}

export function getDepartmentByCode(code: string): Department | undefined {
  return DEPARTMENTS.find((d) => isSameDeptCode(d.code, code))
}

export function getDepartmentLabel(code: string): string {
  const dept = getDepartmentByCode(code)
  return dept ? `${dept.name} (${code})` : code
}
