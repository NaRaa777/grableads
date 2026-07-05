export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function translateAuthError(message: string): string {
  const lower = message.toLowerCase()

  if (
    lower.includes('invalid login credentials') ||
    lower.includes('invalid email or password')
  ) {
    return 'Email ou mot de passe incorrect'
  }

  if (lower.includes('user already registered')) {
    return 'Un compte existe déjà avec cet email'
  }

  if (lower.includes('password should be at least')) {
    return 'Le mot de passe doit contenir au moins 8 caractères'
  }

  if (lower.includes('signup requires a valid password')) {
    return 'Le mot de passe doit contenir au moins 8 caractères'
  }

  if (lower.includes('email not confirmed')) {
    return 'Veuillez confirmer votre email avant de vous connecter'
  }

  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Trop de tentatives. Réessayez dans quelques minutes.'
  }

  if (lower.includes('same password')) {
    return 'Le nouveau mot de passe doit être différent de l\'ancien'
  }

  return message
}

export type PasswordStrength = 'weak' | 'medium' | 'strong' | 'empty'

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) return 'empty'
  if (password.length < 8) return 'weak'

  let score = 0
  if (/[a-z]/.test(password)) score++
  if (/[A-Z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[^a-zA-Z0-9]/.test(password)) score++

  if (score >= 3 && password.length >= 10) return 'strong'
  if (score >= 2) return 'medium'
  return 'weak'
}

export const passwordStrengthLabel: Record<
  Exclude<PasswordStrength, 'empty'>,
  string
> = {
  weak: 'Faible',
  medium: 'Moyen',
  strong: 'Fort',
}

export function getPasswordResetRedirectUrl(): string {
  if (typeof window === 'undefined') {
    return 'https://scrapping-green.vercel.app/reinitialiser-mot-de-passe'
  }
  return `${window.location.origin}/reinitialiser-mot-de-passe`
}
