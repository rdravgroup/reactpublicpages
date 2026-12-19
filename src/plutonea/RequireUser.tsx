import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, UserRound } from 'lucide-react'
import { useAuth } from './state'

type RequireUserProps = { children: ReactNode; roles?: string[] }

export function RequireUser({ children, roles }: RequireUserProps) {
  const { user, ready } = useAuth()
  const location = useLocation()
  const isAdmin = user?.role === 'Admin'

  if (!ready) return <div className="page-container"><div className="loading-panel" role="status"><span className="spinner" /> Checking your account…</div></div>
  if (!user) return <div className="page-container auth-required"><span className="empty-cart-icon"><UserRound /></span><h2>Sign in to continue</h2><p>This page is part of your Plutonea account.</p><Link className="button button-dark" to={`/login?return=${encodeURIComponent(location.pathname + location.search)}`}>Sign in <ArrowRight size={16} /></Link></div>

  const customerCapability = roles?.includes('Customer') && user.role === 'Professional'
  if (roles && !roles.includes(user.role) && !customerCapability && !(roles.includes('Admin') && isAdmin)) {
    return <div className="page-container"><div className="error-banner" role="alert">Your account does not have access to this area.</div></div>
  }

  if (!isAdmin && !user.profileComplete && location.pathname !== '/profile') {
    return <div className="page-container auth-required"><span className="empty-cart-icon"><UserRound /></span><h2>Finish setting up your profile</h2><p>Add your full name, mobile number, gender, and current location. Your verified sign-in email identifies your account.</p><Link className="button button-dark" to={`/profile?return=${encodeURIComponent(location.pathname + location.search)}`}>Complete profile <ArrowRight size={16} /></Link></div>
  }

  return <>{children}</>
}
