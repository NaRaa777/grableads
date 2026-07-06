export type EmailStatus = 'pending' | 'checking' | 'verified' | 'invalid'
export type JobStatus = 'running' | 'done' | 'failed'
export type Plan = 'free' | 'starter' | 'pro' | 'enterprise'

export interface Profile {
  id: string
  email: string
  credits: number
  ai_credits: number
  plan: Plan
  email_verification_api_key: string | null
  created_at: string
}

export interface ScrapeJob {
  id: string
  user_id: string
  query: string
  departements: string[]
  status: JobStatus
  leads_found: number
  created_at: string
}

export interface Lead {
  id: string
  job_id: string
  user_id: string
  business_name: string
  email: string | null
  phone: string | null
  website: string | null
  address: string | null
  departement_code: string
  lat: number | null
  lng: number | null
  email_status: EmailStatus
  ai_score: number | null
  ai_score_reason: string | null
  ai_pitch: string | null
  ai_pitch_generated_at: string | null
  created_at: string
}

export interface CreditTransaction {
  id: string
  user_id: string
  delta: number
  reason: string
  created_at: string
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Partial<Profile> & { id: string; email: string }
        Update: Partial<Profile>
      }
      scrape_jobs: {
        Row: ScrapeJob
        Insert: Omit<ScrapeJob, 'id' | 'created_at' | 'leads_found' | 'status'> & {
          id?: string
          leads_found?: number
          status?: JobStatus
        }
        Update: Partial<ScrapeJob>
      }
      leads: {
        Row: Lead
        Insert: Omit<Lead, 'id' | 'created_at'> & { id?: string }
        Update: Partial<Lead>
      }
      credit_transactions: {
        Row: CreditTransaction
        Insert: Omit<CreditTransaction, 'id' | 'created_at'> & { id?: string }
        Update: Partial<CreditTransaction>
      }
      signup_codes: {
        Row: {
          code: string
          used_by: string | null
          expires_at: string | null
        }
        Insert: {
          code: string
          used_by?: string | null
          expires_at?: string | null
        }
        Update: Partial<{
          code: string
          used_by: string | null
          expires_at: string | null
        }>
      }
    }
  }
}
