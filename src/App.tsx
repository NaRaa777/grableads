import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '@/hooks/useAuth'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { AppLayout } from '@/components/AppLayout'
import { LandingPage } from '@/pages/Landing'
import { ConnexionPage } from '@/pages/Connexion'
import { GetStartedPage } from '@/pages/GetStarted'
import { ConfidentialitePage } from '@/pages/Confidentialite'
import { DashboardPage } from '@/pages/app/Dashboard'
import { HistoriquePage } from '@/pages/app/Historique'
import { CreditsPage } from '@/pages/app/Credits'
import { ParametresPage } from '@/pages/app/Parametres'

import { CustomCursor } from '@/components/CustomCursor'

import { AuthRedirectHandler } from '@/components/AuthRedirectHandler'

export default function App() {
  return (
    <BrowserRouter>
      <CustomCursor />
      <AuthProvider>
        <AuthRedirectHandler />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/demarrer" element={<GetStartedPage />} />
          <Route path="/connexion" element={<ConnexionPage />} />
          <Route path="/confidentialite" element={<ConfidentialitePage />} />
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="historique" element={<HistoriquePage />} />
            <Route path="credits" element={<CreditsPage />} />
            <Route path="parametres" element={<ParametresPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
