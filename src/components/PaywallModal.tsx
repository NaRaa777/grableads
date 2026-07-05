import { Link } from 'react-router-dom'
import * as Dialog from '@radix-ui/react-dialog'
import { Lock, X } from 'lucide-react'
import { FREE_WELCOME_CREDITS } from '@/lib/pricing'

interface PaywallModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  field?: string
}

export function PaywallModal({ open, onOpenChange, field }: PaywallModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="card-premium card-glow fixed inset-x-0 bottom-0 z-50 max-h-[90dvh] overflow-y-auto rounded-t-3xl p-6 shadow-2xl focus:outline-none sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl">
          <Dialog.Close className="absolute right-4 top-4 rounded-lg p-1 text-muted hover:bg-surface-2 hover:text-text">
            <X className="h-4 w-4" />
            <span className="sr-only">Fermer</span>
          </Dialog.Close>

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15">
            <Lock className="h-6 w-6 text-accent" />
          </div>

          <Dialog.Title className="mt-4 font-display text-xl font-bold">
            Débloquez {field ? `le ${field}` : 'les coordonnées'}
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-muted">
            Les emails, numéros et sites sont réservés aux comptes GrabLeads.
            Créez un compte gratuit — {FREE_WELCOME_CREDITS} crédits offerts, sans carte bancaire.
          </Dialog.Description>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Link
              to="/inscription"
              className="btn-primary flex-1 text-center"
              onClick={() => onOpenChange(false)}
            >
              {FREE_WELCOME_CREDITS} crédits gratuits
            </Link>
            <Link
              to="/demarrer"
              className="btn-outline flex-1 text-center"
              onClick={() => onOpenChange(false)}
            >
              Voir les offres
            </Link>
          </div>

          <p className="mt-4 text-center text-xs text-muted">
            1 crédit = 1 lead avec email vérifié
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
