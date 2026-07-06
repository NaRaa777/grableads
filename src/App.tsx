import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '@/hooks/useAuth'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { AppLayout } from '@/components/AppLayout'
import { LandingPage } from '@/pages/Landing'
import { ConnexionPage } from '@/pages/Connexion'
import { InscriptionPage } from '@/pages/Inscription'
import { MotDePasseOubliePage } from '@/pages/MotDePasseOublie'
import { ReinitialiserMotDePassePage } from '@/pages/ReinitialiserMotDePasse'
import { GetStartedPage } from '@/pages/GetStarted'
import { ConfidentialitePage } from '@/pages/Confidentialite'
import { DashboardPage } from '@/pages/app/Dashboard'
import { HistoriquePage } from '@/pages/app/Historique'
import { CreditsPage } from '@/pages/app/Credits'
import { ParametresPage } from '@/pages/app/Parametres'
import { ProspectsPage } from '@/pages/app/Prospects'
import { CustomCursor } from '@/components/CustomCursor'
import { ScrollToTop } from '@/components/ScrollToTop'
import { ToastProvider } from '@/components/Toast'

export default function App() {
  return (
    <BrowserRouter>
      <CustomCursor />
      <AuthProvider>
        <ToastProvider>
          <ScrollToTop />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/demarrer" element={<GetStartedPage />} />
          <Route path="/connexion" element={<ConnexionPage />} />
          <Route path="/inscription" element={<InscriptionPage />} />
          <Route path="/mot-de-passe-oublie" element={<MotDePasseOubliePage />} />
          <Route
            path="/reinitialiser-mot-de-passe"
            element={<ReinitialiserMotDePassePage />}
          />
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
            <Route path="prospects" element={<ProspectsPage />} />
            <Route path="historique" element={<HistoriquePage />} />
            <Route path="credits" element={<CreditsPage />} />
            <Route path="parametres" element={<ParametresPage />} />
          </Route>
        </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
