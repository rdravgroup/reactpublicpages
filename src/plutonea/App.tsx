import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeftRight, ArrowRight, BadgeCheck, Bell, CalendarDays, Check, ChevronDown, Heart, House, LogOut, MapPin, Menu, MessageCircle, Plus, Search, ShieldCheck, ShoppingBag, ShoppingCart, Sparkles, Star, Store, Trash2, UserRound, Wrench, X } from 'lucide-react'
import plutoneaLogo from '../assets/plutonea-horizontal-color.svg'
import plutoneaIcon from '../assets/plutonea-icon-color.svg'
import { endpoints, resolveGoogleSignInUrl, writeSession, type Address, type Booking, type City, type PartnerApplication, type PartnerListing, type PlaceSearchResult, type Service } from './api'
import { useAuth, useCart, useWishlist } from './state'
import { MarketplaceFavoritesPage, MarketplaceNotificationsPage, MarketplacePage, PostMarketplaceAdPage } from '../features/classifieds/NextDealPages'
import { MarketplaceDetailPage, MyMarketplaceAdsPage, MarketplaceAdminPanel, MarketplaceChatsPage, MarketplaceChatThreadPage } from '../features/classifieds/MarketplacePages'
import { AdminMobileVerificationPanel, ProfileMobileVerification } from './MobileVerification'
import { LocationContext, useLocationState } from './context'
import { HomePage, CategoryPage, ServicePage, CartPage, CheckoutPage, BookingsPage, SectionHeading, ErrorBanner, LocationFeedback, Empty, AddAddressModal } from '../features/home-services/CustomerPages'
import { PartnerPage, PartnerApplicationSummary, Stat } from '../features/home-services/PartnerPages'
import { AdminServiceCatalogPanel } from '../features/home-services/AdminServiceCatalogPanel'
import { RequireUser } from './RequireUser'

const money = (amount: number) => `₹${Math.round(amount).toLocaleString('en-IN')}`
const slugTitle = (value: string) => value.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())
const isAdmin = (role?: string) => role === 'Admin'
const distanceKm = (lat1: number, lng1: number, lat2: number, lng2: number) => { const rad = (n: number) => n * Math.PI / 180; const dLat = rad(lat2 - lat1); const dLng = rad(lng2 - lng1); const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2; return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) }

export default function App() {
  const auth = useAuth(); const navigate = useNavigate()
  useEffect(() => { if (!auth.ready || !auth.user) return; const target = sessionStorage.getItem('plutonea.post-oauth-path') || sessionStorage.getItem('haven.post-oauth-path'); if (target) { sessionStorage.removeItem('plutonea.post-oauth-path'); sessionStorage.removeItem('haven.post-oauth-path'); navigate(target, { replace: true }) } }, [auth.ready, auth.user, navigate])
  const [city, setCityState] = useState<City | null>(() => { try { return JSON.parse(localStorage.getItem('plutonea.city') || localStorage.getItem('haven.city') || 'null') } catch { return null } })
  const [locationLabel, setLocationLabelState] = useState(() => localStorage.getItem('plutonea.location') || localStorage.getItem('haven.location') || '')
  const [selectedPlace, setSelectedPlace] = useState<PlaceSearchResult | null>(() => { try { return JSON.parse(localStorage.getItem('plutonea.selected-place') || 'null') } catch { return null } })
  const setCity = (value: City | null) => { setCityState(value); if (value) localStorage.setItem('plutonea.city', JSON.stringify(value)); else localStorage.removeItem('plutonea.city'); localStorage.removeItem('haven.city') }
  const setLocationLabel = (value: string) => { setLocationLabelState(value); localStorage.setItem('plutonea.location', value); localStorage.removeItem('haven.location') }
  const savePlace = (place: PlaceSearchResult | null) => { setSelectedPlace(place); if (place) localStorage.setItem('plutonea.selected-place', JSON.stringify(place)); else localStorage.removeItem('plutonea.selected-place') }
  return <LocationContext.Provider value={{ city, setCity, locationLabel, setLocationLabel, selectedPlace, setSelectedPlace: savePlace }}><div className="plutonea-portal"><div className="app-shell"><Header /><LocationPermissionPrompt />{auth.user && auth.user.role !== 'Admin' && !auth.user.profileComplete && <ProfileCompletionBanner />}<main className="main-area"><Routes>
    <Route path="/" element={<Navigate to="/classifieds" replace />} /><Route path="/home-services" element={<HomePage />} /><Route path="/login" element={<AuthPage mode="login" />} /><Route path="/register" element={<AuthPage mode="register" />} />
    <Route path="/category/:categorySlug" element={<CategoryPage />} /><Route path="/service/:serviceSlug" element={<ServicePage />} />
    <Route path="/marketplace" element={<Navigate to="/classifieds" replace />} /><Route path="/classifieds" element={<MarketplacePage />} /><Route path="/classifieds/:categorySlug" element={<MarketplacePage />} /><Route path="/wishlist" element={<RequireUser><MarketplaceFavoritesPage /></RequireUser>} /><Route path="/notifications" element={<RequireUser><MarketplaceNotificationsPage /></RequireUser>} /><Route path="/chats" element={<RequireUser><MarketplaceChatsPage /></RequireUser>} /><Route path="/chats/:id" element={<RequireUser><MarketplaceChatThreadPage /></RequireUser>} />
    <Route path="/cars" element={<Navigate to="/classifieds" replace />} /><Route path="/buy-sell" element={<Navigate to="/classifieds" replace />} />
    <Route path="/marketplace/:adId" element={<MarketplaceDetailPage />} /><Route path="/sell" element={<RequireUser><PostMarketplaceAdPage /></RequireUser>} /><Route path="/my-listings" element={<RequireUser><MyMarketplaceAdsPage /></RequireUser>} />
    <Route path="/cart" element={<CartPage />} /><Route path="/checkout" element={<CheckoutPage />} /><Route path="/bookings" element={<BookingsPage />} />
    <Route path="/profile" element={<ProfilePage />} /><Route path="/partner" element={<RequireUser><PartnerPage /></RequireUser>} /><Route path="/admin" element={<AdminPage />} /><Route path="*" element={<NotFound />} />
  </Routes></main><MobileTabBar /></div></div></LocationContext.Provider>
}

function Header() {
  const { user, ready, logout } = useAuth(); const { count } = useCart(); const { city, locationLabel } = useLocationState()
  const wishlist = useWishlist()
  const [locationOpen, setLocationOpen] = useState(false); const [menuOpen, setMenuOpen] = useState(false); const [mobileOpen, setMobileOpen] = useState(false); const [portalMenuOpen, setPortalMenuOpen] = useState(false); const navigate = useNavigate(); const location = useLocation()
  const [chatUnreadCount, setChatUnreadCount] = useState(0); const [notificationCount, setNotificationCount] = useState(0)
  const countsLoading = useRef(false)
  const [switchingTo, setSwitchingTo] = useState<'next-deal' | 'home-services' | null>(null)
  const switchTimer = useRef<number | undefined>(undefined)
  const portalSwitcherRef = useRef<HTMLDivElement>(null)
  const isHomeServices = ['/home-services', '/category/', '/service/', '/cart', '/checkout', '/bookings', '/partner'].some(path => location.pathname === path || location.pathname.startsWith(path))
  const activeApp = isHomeServices ? 'home-services' : 'next-deal'
  useEffect(() => {
    if (!portalMenuOpen) return
    const closeOutside = (event: PointerEvent) => { if (event.target instanceof Node && !portalSwitcherRef.current?.contains(event.target)) setPortalMenuOpen(false) }
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setPortalMenuOpen(false) }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => { document.removeEventListener('pointerdown', closeOutside); document.removeEventListener('keydown', closeOnEscape) }
  }, [portalMenuOpen])
  useEffect(() => {
    let alive = true
    if (!user || activeApp !== 'next-deal') { setChatUnreadCount(0); setNotificationCount(0); return () => { alive = false } }
    const refreshCounts = async () => {
      if (countsLoading.current) return
      countsLoading.current = true
      try {
        const [unreadResult, requestResult] = await Promise.allSettled([endpoints.marketplaceUnreadCount(), endpoints.sellerTestDrives()])
        if (!alive) return
        const requests = requestResult.status === 'fulfilled' ? requestResult.value : []
        const unreadMessages = unreadResult.status === 'fulfilled' ? unreadResult.value : 0
        const pendingRequests = requests.filter(item => item.status === 'Pending').length
        setChatUnreadCount(unreadMessages)
        setNotificationCount(unreadMessages + pendingRequests)
      } finally { countsLoading.current = false }
    }
    void refreshCounts()
    const timer = window.setInterval(() => void refreshCounts(), 45000)
    const refreshOnAction = () => void refreshCounts()
    window.addEventListener('plutonea:header-counts-refresh', refreshOnAction)
    return () => { alive = false; window.clearInterval(timer); window.removeEventListener('plutonea:header-counts-refresh', refreshOnAction) }
  }, [user?.id, activeApp, location.pathname])
  const switchApp = (target: 'next-deal' | 'home-services') => {
    setPortalMenuOpen(false)
    if (switchingTo) return
    const path = location.pathname
    const alreadyInTarget = target === 'home-services'
      ? isHomeServices
      : ['/classifieds', '/marketplace', '/chats', '/wishlist', '/notifications', '/sell', '/my-listings'].some(route => path === route || path.startsWith(`${route}/`))
    // Shared pages (profile/admin/login) and the other app's pages should still
    // navigate to this app's landing page even when the switcher already marks it selected.
    if (target === activeApp && alreadyInTarget) return
    setSwitchingTo(target)
    switchTimer.current = window.setTimeout(() => {
      navigate(target === 'next-deal' ? '/classifieds' : '/home-services')
      setMobileOpen(false)
      setSwitchingTo(null)
    }, 460)
  }
  useEffect(() => () => { if (switchTimer.current !== undefined) window.clearTimeout(switchTimer.current) }, [])
  useEffect(() => { const openPicker = () => setLocationOpen(true); window.addEventListener('plutonea:open-location', openPicker); return () => window.removeEventListener('plutonea:open-location', openPicker) }, [])
  const dashboard = user ? isAdmin(user.role) ? '/admin' : user.role === 'Professional' ? '/partner' : '/bookings' : '/login'
  return <><header className={`site-header ${switchingTo ? 'site-header-switching' : ''}`}><div className="header-inner">
    <div className="header-topline">
      <Link to="/" className="brand" aria-label="Plutonea main page"><span className="brand-mark">p</span><span>plutonea<span className="brand-dot">.</span></span></Link>
      <div className="header-tools">
        <button className="location-trigger" onClick={() => setLocationOpen(true)}><MapPin size={18} /><span><small>{activeApp === 'next-deal' ? 'Next Deal area' : 'Service location'}</small><strong>{locationLabel || city?.name || 'Choose a location'}</strong></span><ChevronDown size={16} /></button>
        <button className="search-trigger" aria-label={activeApp === 'next-deal' ? 'Search Next Deal' : 'Search for a service'} onClick={() => { const market = activeApp === 'next-deal'; navigate(market ? '/classifieds' : '/home-services'); setTimeout(() => document.getElementById(market ? 'marketplace-search' : 'service-search')?.focus(), 80) }}><Search size={18} /><span>{activeApp === 'next-deal' ? 'Search Next Deal' : 'Search for a service'}</span></button>
      </div>
      <div className="header-actions">
        {!location.pathname.startsWith('/classifieds') && !location.pathname.startsWith('/chats') && !location.pathname.startsWith('/marketplace') && <Link to="/cart" className="icon-button cart-link" aria-label="Home services cart"><ShoppingCart size={20} />{count > 0 && <span className="cart-count">{count}</span>}</Link>}
        <div className="account-wrap">{!ready ? <button className="button button-outline session-account-check" type="button" disabled><span className="session-account-spinner" /> Checking account…</button> : user ? <button className="account-button" onClick={() => setMenuOpen(!menuOpen)}><span className="avatar">{user.fullName.slice(0, 1).toUpperCase()}</span><span className="account-name">{user.fullName.split(' ')[0]}</span><ChevronDown size={15} /></button> : <Link className="button button-dark sign-in" to={`/login?return=${encodeURIComponent(location.pathname + location.search)}`}>Sign in</Link>}
          {menuOpen && user && <div className="account-menu" aria-label="Your account menu">
            <div className="menu-email"><span className="account-menu-avatar"><UserRound size={16} /></span><span>{user.email}</span></div>
            <Link className="account-menu-item" to="/profile" onClick={() => setMenuOpen(false)}><UserRound size={17} /><span>My profile</span></Link>
            {user.role === 'Professional' && <>
              <div className="account-menu-label">Switch workspace</div>
              <Link className="account-menu-item" to="/home-services" onClick={() => setMenuOpen(false)}><House size={17} /><span>Customer mode</span></Link>
              <Link className="account-menu-item" to="/partner" onClick={() => setMenuOpen(false)}><Store size={17} /><span>Partner workspace</span></Link>
            </>}
            {!isAdmin(user.role) && <>
              <div className="account-menu-label">Next Deal</div>
              <Link className="account-menu-item" to="/my-listings" onClick={() => setMenuOpen(false)}><ShoppingBag size={17} /><span>My Next Deal ads</span></Link>
              <Link className="account-menu-item" to="/chats" onClick={() => setMenuOpen(false)}><MessageCircle size={17} /><span>My chats</span>{chatUnreadCount > 0 && <b className="account-menu-count">{chatUnreadCount > 99 ? '99+' : chatUnreadCount}</b>}</Link>
              {user.role !== 'Professional' && <Link className="account-menu-item" to="/partner" onClick={() => setMenuOpen(false)}><Wrench size={17} /><span>Become a service partner</span></Link>}
            </>}
            <div className="account-menu-label">Workspace</div>
            <Link className="account-menu-item" to={dashboard} onClick={() => setMenuOpen(false)}>{isAdmin(user.role) ? <ShieldCheck size={17} /> : user.role === 'Professional' ? <Wrench size={17} /> : <CalendarDays size={17} />}<span>{isAdmin(user.role) ? 'Admin workspace' : user.role === 'Professional' ? 'My partner jobs' : 'My bookings'}</span></Link>
            <div className="account-menu-divider" />
            <button className="account-menu-item account-menu-logout" onClick={async () => { await logout(); setMenuOpen(false); navigate('/classifieds') }}><LogOut size={17} /><span>Log out</span></button>
          </div>}
        </div>
        {user && isAdmin(user.role) && <button className="mobile-menu icon-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}><Menu size={21} /></button>}
        <div className="portal-switcher-wrap" ref={portalSwitcherRef}>
          <button type="button" className={`portal-switcher-trigger ${portalMenuOpen ? 'is-open' : ''}`} onClick={() => setPortalMenuOpen(open => !open)} aria-label={`Switch portal. Current portal: ${activeApp === 'next-deal' ? 'Next Deal' : 'Home Services'}`} aria-expanded={portalMenuOpen} aria-haspopup="menu">
            <ArrowLeftRight size={17} /><span className="portal-switcher-copy"><small>Switch portal</small><strong>{activeApp === 'next-deal' ? 'Next Deal' : 'Home Services'}</strong></span><span className="portal-switcher-mobile-label">Switch</span><ChevronDown size={15} />
          </button>
          {portalMenuOpen && <div className="portal-switcher-menu" role="menu" aria-label="Choose a Plutonea portal">
            <div className="portal-switcher-heading"><strong>Choose a portal</strong><small>One Plutonea account, two ways to get things done.</small></div>
            <button type="button" role="menuitemradio" aria-checked={activeApp === 'next-deal'} className={`portal-switcher-option ${activeApp === 'next-deal' ? 'selected' : ''}`} onClick={() => switchApp('next-deal')}>
              <span className="portal-switcher-option-icon"><Store size={18} /></span><span><strong>Next Deal</strong><small>Discover, list and chat about items</small></span>{activeApp === 'next-deal' && <Check size={17} />}
            </button>
            <button type="button" role="menuitemradio" aria-checked={activeApp === 'home-services'} className={`portal-switcher-option ${activeApp === 'home-services' ? 'selected' : ''}`} onClick={() => switchApp('home-services')}>
              <span className="portal-switcher-option-icon"><House size={18} /></span><span><strong>Home Services</strong><small>Find and book trusted local services</small></span>{activeApp === 'home-services' && <Check size={17} />}
            </button>
          </div>}
        </div>
      </div>
    </div>
    {user && isAdmin(user.role) && <nav aria-label="Main menu" className={`header-nav ${mobileOpen ? 'nav-open' : ''}`}><Link onClick={() => setMobileOpen(false)} to={dashboard}>Admin</Link></nav>}
    {activeApp === 'next-deal' && <div className="nextdeal-actions-bar" aria-label="Next Deal actions">
      <Link className="nextdeal-header-action" to={user ? '/wishlist' : `/login?return=${encodeURIComponent('/wishlist')}`} aria-label={`Wishlist${wishlist.count ? `, ${wishlist.count} saved` : ''}`}><span className="nextdeal-action-icon"><Heart size={19} />{wishlist.count > 0 && <b className="header-action-count">{wishlist.count > 99 ? '99+' : wishlist.count}</b>}</span><span>Wishlist</span></Link>
      <Link className="nextdeal-header-action" to={user ? '/chats' : `/login?return=${encodeURIComponent('/chats')}`} aria-label={`Chats${chatUnreadCount ? `, ${chatUnreadCount} unread messages` : ''}`}><span className="nextdeal-action-icon"><MessageCircle size={19} />{chatUnreadCount > 0 && <b className="header-action-count">{chatUnreadCount > 99 ? '99+' : chatUnreadCount}</b>}</span><span>Chats</span></Link>
      <Link className="nextdeal-header-action nextdeal-post-action" to="/sell"><span className="nextdeal-action-icon"><Plus size={19} /></span><span>Post ad</span></Link>
      {user && <Link className="nextdeal-header-action" to="/notifications" aria-label={`Notifications${notificationCount ? `, ${notificationCount} new` : ''}`}><span className="nextdeal-action-icon"><Bell size={19} />{notificationCount > 0 && <b className="header-action-count">{notificationCount > 99 ? '99+' : notificationCount}</b>}</span><span>Notifications</span></Link>}
    </div>}
  </div>{switchingTo && <div className="app-switch-progress" role="status" aria-live="polite"><span />Switching to {switchingTo === 'next-deal' ? 'Plutonea Next Deal' : 'Home Services'}…</div>}</header>{locationOpen && <LocationDialog onClose={() => setLocationOpen(false)} />}{!ready && <div className="session-progress" />}</>
}

function ProfileCompletionBanner() {
  const location = useLocation()
  if (location.pathname === '/profile') return null
  return <div className="profile-completion-banner"><UserRound size={17} /><span>Complete your profile to post ads and contact sellers.</span><Link to="/profile">Complete profile <ArrowRight size={15} /></Link></div>
}
function LocationPermissionPrompt() {
  const auth = useAuth(); const location = useLocation(); const { city, setCity, setLocationLabel, setSelectedPlace } = useLocationState()
  const [open, setOpen] = useState(false); const [manual, setManual] = useState(false); const [cities, setCities] = useState<City[]>([]); const [selectedCityId, setSelectedCityId] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false)
  const syncedPreference = useRef('')
  const homeServicesRoute = location.pathname === '/home-services' || location.pathname.startsWith('/category/') || location.pathname.startsWith('/service/')
  useEffect(() => {
    const status = localStorage.getItem('plutonea.location-permission-status')
    const key = `${auth.user?.id || ''}:${status || ''}`
    if (!auth.user || auth.user.locationPermissionStatus || !status || syncedPreference.current === key) return
    syncedPreference.current = key
    const selectedCityId = status === 'Manual' || status === 'Granted' ? city?.id || null : null
    const clearCity = !selectedCityId && (status === 'Manual' || status === 'Granted')
    void endpoints.updateLocationPreference(status as 'Granted' | 'Denied' | 'Dismissed' | 'Manual', selectedCityId, clearCity)
      .then(() => auth.refreshUser())
      .catch(() => { syncedPreference.current = '' })
  }, [auth.user?.id, auth.user?.locationPermissionStatus, city?.id])
  useEffect(() => {
    if (!homeServicesRoute) { setOpen(false); return }
    if (!auth.ready) return
    const serverChoice = auth.user?.locationPermissionStatus
    const localChoice = localStorage.getItem('plutonea.location-permission-status')
    if (serverChoice || localChoice) { setOpen(false); return }
    setOpen(true)
    void endpoints.cities().then(rows => { setCities(rows); setSelectedCityId(city?.id || rows[0]?.id || '') }).catch(e => setMessage(e.message))
  }, [homeServicesRoute, auth.ready, auth.user?.id, auth.user?.locationPermissionStatus, city?.id])

  const saveChoice = async (status: 'Granted' | 'Denied' | 'Dismissed' | 'Manual', selected?: City) => {
    localStorage.setItem('plutonea.location-permission-status', status)
    if (selected) { setCity(selected); setSelectedPlace(null); setLocationLabel(status === 'Granted' ? `Near you · ${selected.name}` : selected.name) }
    if (auth.user) {
      try { await endpoints.updateLocationPreference(status, selected?.id || null); await auth.refreshUser() }
      catch (e) { setMessage(`Location choice saved on this device. Account sync failed: ${(e as Error).message}`) }
    }
  }
  const chooseManually = async () => {
    const selected = cities.find(x => x.id === selectedCityId)
    if (!selected) { setMessage('Choose a city to continue.'); setManual(true); return }
    await saveChoice('Manual', selected); setOpen(false)
  }
  const requestLocation = () => {
    if (!navigator.geolocation) { setManual(true); setMessage('Location access is unavailable in this browser. Choose your city instead.'); return }
    setBusy(true); setMessage('Waiting for your browser’s location permission…')
    navigator.geolocation.getCurrentPosition(async position => {
      try {
        const nearest = cities.map(candidate => ({ city: candidate, distance: distanceKm(position.coords.latitude, position.coords.longitude, candidate.centerLat, candidate.centerLng) })).sort((a, b) => a.distance - b.distance)[0]
        if (nearest && nearest.distance <= 50) { await saveChoice('Granted', nearest.city); const place: PlaceSearchResult = { displayName: `Near you · ${nearest.city.name}`, lat: position.coords.latitude, lng: position.coords.longitude }; setSelectedPlace(place); setLocationLabel(place.displayName); setMessage(`Home service area selected: ${nearest.city.name}.`); setOpen(false) }
        else { const place: PlaceSearchResult = { displayName: 'Current location', lat: position.coords.latitude, lng: position.coords.longitude }; setCity(null); setSelectedPlace(place); setLocationLabel(place.displayName); localStorage.setItem('plutonea.location-permission-status', 'Granted'); if (auth.user) { await endpoints.updateLocationPreference('Granted', null, true); await auth.refreshUser() } setManual(true); setMessage('Location selected. Home Services are not configured within 50 km yet. Search a landmark or choose a service city; Next Deal remains available across India.') }
      } catch (e) { setMessage((e as Error).message) }
      finally { setBusy(false) }
    }, async error => {
      const denied = error.code === error.PERMISSION_DENIED
      await saveChoice(denied ? 'Denied' : 'Dismissed')
      setBusy(false); setManual(true)
      setMessage(denied ? 'Location was blocked in your browser. You can still choose a city manually.' : 'Could not read your location. Choose a city manually instead.')
    }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 })
  }
  const defer = async () => { await saveChoice('Dismissed'); setOpen(false) }
  if (!open) return null
  return <div className="modal-scrim location-permission-scrim"><section className="modal-card location-permission-card" role="dialog" aria-modal="true" aria-labelledby="location-permission-title">
    <div className="location-permission-icon"><MapPin size={26} /></div><span className="eyebrow">HOME SERVICES FOR YOUR AREA</span><h2 id="location-permission-title">Check services near you</h2><p>Allow location access to select the closest Plutonea service city. Your exact location stays on this device unless you choose to save it as an address. You can also search for a landmark or choose a city.</p>
    <button className="button button-dark button-full" onClick={requestLocation} disabled={busy}>{busy ? 'Checking location…' : 'Use my current location'} <ArrowRight size={16} /></button>
    <button className="text-button location-manual-toggle" onClick={() => setManual(!manual)}>{manual ? 'Hide city choices' : 'Choose a city instead'}</button>
    {manual && <div className="location-manual-picker"><label htmlFor="location-city-select">Browse in</label><select id="location-city-select" value={selectedCityId} onChange={e => setSelectedCityId(e.target.value)}><option value="">Select city</option>{cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select><button className="button button-outline button-full" onClick={() => void chooseManually()}>Continue with this city</button></div>}
    <button className="text-button location-manual-toggle" onClick={async () => { await saveChoice('Dismissed'); setOpen(false); window.dispatchEvent(new Event('plutonea:open-location')) }}>Search a landmark or exact address</button>
    {message && <LocationFeedback message={message} />}<button className="location-not-now" onClick={() => void defer()}>Not now</button>
  </section></div>
}


function MobileTabBar() {
  const { user } = useAuth(); const location = useLocation(); const admin = isAdmin(user?.role)
  const tabs = admin
    ? [{ to: '/classifieds', label: 'Next Deal', icon: <Store /> }, { to: '/home-services', label: 'Home', icon: <House /> }, { to: '/admin', label: 'Admin', icon: <ShieldCheck /> }, { to: '/chats', label: 'Chats', icon: <MessageCircle /> }, { to: '/profile', label: 'Profile', icon: <UserRound /> }]
    : [{ to: '/classifieds', label: 'Next Deal', icon: <Store /> }, { to: '/home-services', label: 'Home', icon: <House /> }, { to: '/cart', label: 'Cart', icon: <ShoppingCart /> }, { to: user ? '/chats' : '/login', label: 'Chats', icon: <MessageCircle /> }, { to: user ? '/profile' : '/login', label: user ? 'Profile' : 'Sign in', icon: <UserRound /> }]
  return <nav className="mobile-tabbar" aria-label="Main navigation">{tabs.map(tab => {
    const active = tab.to !== '/login' && location.pathname.startsWith(tab.to)
    return <Link key={tab.label} to={tab.to} className={`mobile-tab ${active ? 'mobile-tab-active' : ''}`} aria-current={active ? 'page' : undefined}>{tab.icon}<span>{tab.label}</span></Link>
  })}</nav>
}

function LocationDialog({ onClose }: { onClose: () => void }) {
  const { city, setCity, setLocationLabel, setSelectedPlace } = useLocationState(); const auth = useAuth(); const { user } = auth
  const [cities, setCities] = useState<City[]>([]); const [addresses, setAddresses] = useState<Address[]>([]); const [query, setQuery] = useState(''); const [results, setResults] = useState<PlaceSearchResult[]>([]); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false); const [searched, setSearched] = useState(false)
  useEffect(() => { void endpoints.cities().then(setCities).catch(e => setMessage(e.message)); if (user) void endpoints.addresses().then(setAddresses).catch(() => undefined) }, [user])
  const nearestCity = (lat: number, lng: number) => cities.map(candidate => ({ city: candidate, distance: distanceKm(lat, lng, candidate.centerLat, candidate.centerLng) })).sort((a, b) => a.distance - b.distance)[0]
  const persist = async (status: 'Granted' | 'Manual', selectedCity: City | null, clearCity = false) => { localStorage.setItem('plutonea.location-permission-status', status); if (user) { try { await endpoints.updateLocationPreference(status, selectedCity?.id || null, clearCity); await auth.refreshUser() } catch (e) { setMessage(`Saved on this device. Account sync failed: ${(e as Error).message}`) } } }
  const choose = async (next: City, label = next.name) => { setCity(next); setSelectedPlace(null); setLocationLabel(label); window.dispatchEvent(new CustomEvent('plutonea:location-selected', { detail: label })); await persist(label.startsWith('Near you') ? 'Granted' : 'Manual', next); onClose() }
  const choosePlace = async (place: PlaceSearchResult, status: 'Granted' | 'Manual' = 'Manual') => {
    const nearest = nearestCity(place.lat, place.lng); const serviceCity = nearest && nearest.distance <= 50 ? nearest.city : null
    setCity(serviceCity); setSelectedPlace(place); setLocationLabel(place.displayName); window.dispatchEvent(new CustomEvent('plutonea:location-selected', { detail: place.displayName })); await persist(status, serviceCity, !serviceCity)
    if (!serviceCity) setMessage(`Location selected: ${place.displayName}. Home Services are not configured within 50 km yet. Next Deal remains available across India.`)
    onClose()
  }
  const search = async (event: FormEvent) => { event.preventDefault(); if (query.trim().length < 3) { setMessage('Enter at least 3 characters to search a place.'); return } setBusy(true); setMessage(''); setSearched(true); try { const found = await endpoints.searchPlaces(query.trim()); setResults(found); if (!found.length) setMessage(`No map result found for “${query.trim()}”. Try adding the city, district, or PIN code.`) } catch (e) { setMessage((e as Error).message) } finally { setBusy(false) } }
  const current = () => { if (!navigator.geolocation) { setMessage('Location access is not available in this browser. Search for a landmark or choose a city.'); return } setBusy(true); setMessage('Waiting for your browser’s location permission…'); navigator.geolocation.getCurrentPosition(async p => { const coords = { lat: p.coords.latitude, lng: p.coords.longitude }; const nearest = nearestCity(coords.lat, coords.lng); const place: PlaceSearchResult = { displayName: nearest && nearest.distance <= 50 ? `Near you · ${nearest.city.name}` : 'Current location', ...coords }; try { await choosePlace(place, 'Granted') } finally { setBusy(false) } }, e => { setMessage(e.code === 1 ? 'Allow location access in your browser, or search for a place manually.' : 'Could not read your location. Search for a landmark or city instead.'); setBusy(false) }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 300000 }) }
  const useAddress = async (a: Address) => { const place: PlaceSearchResult = { displayName: [a.line1, a.line2, a.pincode].filter(Boolean).join(', '), lat: a.lat, lng: a.lng, postcode: a.pincode }; await choosePlace(place) }
  const filtered = cities.filter(c => c.name.toLowerCase().includes(query.toLowerCase()) || c.slug.includes(query.toLowerCase()))
  return <div className="modal-scrim" onMouseDown={e => e.target === e.currentTarget && onClose()}><section className="location-dialog modal-card" role="dialog" aria-modal="true" aria-labelledby="location-dialog-title"><div className="modal-heading"><div><span className="eyebrow">YOUR LOCATION</span><h2 id="location-dialog-title">Where do you need service?</h2></div><button className="icon-button" onClick={onClose} aria-label="Close location picker"><X size={20} /></button></div>
    <form className="location-search-form" onSubmit={search}><div className="location-search"><Search size={18} /><input autoFocus value={query} onChange={e => { setQuery(e.target.value); setSearched(false); setResults([]) }} placeholder="Search a landmark, area, city or PIN code" aria-label="Search a place" /><button type="submit" className="location-search-submit" disabled={busy}>{busy ? 'Searching…' : 'Search'}</button></div></form>
    <button className="current-location" onClick={current} disabled={busy}><span className="location-pin"><MapPin size={18} /></span><span><strong>{busy ? 'Finding your location…' : 'Use my current location'}</strong><small>Allow your browser to identify the nearest place</small></span><ArrowRight size={17} /></button>
    {message && <LocationFeedback message={message} />}
    {results.length > 0 && <><div className="section-caption">Places matching “{query.trim()}”</div><div className="place-results">{results.map((place, i) => <button type="button" className="place-result" key={`${place.lat}-${place.lng}-${i}`} onClick={() => void choosePlace(place)}><MapPin size={19} /><span><strong>{place.displayName}</strong><small>{[place.city, place.state, place.postcode].filter(Boolean).join(' · ') || 'India'}</small></span><ArrowRight size={16} /></button>)}</div></>}
    {addresses.length > 0 && <><div className="section-caption">Saved addresses</div>{addresses.map(a => <button className="saved-location" key={a.id} onClick={() => void useAddress(a)}><MapPin size={18} /><span><strong>{a.label}</strong><small>{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.pincode}</small></span></button>)}</>}
    <div className="section-caption">{query ? 'Configured service cities' : 'Popular service cities'}</div><div className="city-results">{filtered.slice(0, 10).map(c => <button key={c.id} className={`city-option ${city?.id === c.id ? 'selected' : ''}`} onClick={() => void choose(c)}><MapPin size={17} /><span>{c.name}</span>{city?.id === c.id && <Check size={17} />}</button>)}{!filtered.length && searched && <p className="muted empty-small">No configured city matches. Search above looks for exact places across India.</p>}</div>
    <p className="dialog-footnote">Place search data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>. Exact locations are kept on this device; only your selected service city is saved to your profile.</p>
  </section></div>
}

function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const location = useLocation()
  const navigate = useNavigate()
  const auth = useAuth()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [showEmailLogin, setShowEmailLogin] = useState(false)
  const [codeSent, setCodeSent] = useState(false)
  const [authBusy, setAuthBusy] = useState(false)
  const [authFeedback, setAuthFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [policy, setPolicy] = useState<'terms' | 'privacy' | null>(() => location.hash === '#terms' || location.hash === '#privacy' ? location.hash.slice(1) as 'terms' | 'privacy' : null)
  const policyCloseRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!policy) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    policyCloseRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') closePolicy() }
    window.addEventListener('keydown', onKeyDown)
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown) }
  }, [policy])
  const closePolicy = () => { setPolicy(null); window.history.replaceState(null, '', `${location.pathname}${location.search}`) }
  const oauthError = new URLSearchParams(location.search).get('oauth_error')
  const message = oauthError ? 'Google sign-in could not be completed. Please try again.' : ''
  const beginOAuth = async () => {
    sessionStorage.setItem('plutonea.post-oauth-path', new URLSearchParams(location.search).get('return') || (mode === 'register' ? '/profile' : '/'))
    sessionStorage.removeItem('haven.post-oauth-path')
    try { window.location.assign(await resolveGoogleSignInUrl()) }
    catch (error) { setAuthFeedback({ kind: 'error', text: error instanceof Error ? error.message : 'Google sign-in is temporarily unavailable.' }) }
  }
  const requestEmailCode = async (event: FormEvent) => {
    event.preventDefault()
    setAuthBusy(true)
    setAuthFeedback(null)
    try {
      const result = await endpoints.requestEmailLoginCode(email.trim())
      setCodeSent(true)
      setAuthFeedback({ kind: 'success', text: result.message || 'Check your inbox for a sign-in code.' })
    } catch (error) {
      setAuthFeedback({ kind: 'error', text: error instanceof Error ? error.message : 'Could not send a sign-in code. Please try again.' })
    } finally { setAuthBusy(false) }
  }
  const verifyEmailCode = async (event: FormEvent) => {
    event.preventDefault()
    setAuthBusy(true)
    setAuthFeedback(null)
    try {
      await endpoints.verifyEmailLoginCode(email.trim(), code)
      await auth.refreshUser()
      const target = new URLSearchParams(location.search).get('return') || (mode === 'register' ? '/profile' : '/')
      navigate(target.startsWith('/') ? target : '/', { replace: true })
    } catch (error) {
      setAuthFeedback({ kind: 'error', text: error instanceof Error ? error.message : 'That code could not be verified. Request a new one and try again.' })
    } finally { setAuthBusy(false) }
  }
  return <div className="auth-page">
    <section className="auth-story" aria-labelledby="auth-story-title">
      <Link to="/" className="auth-logo-link"><img className="auth-logo" src={plutoneaLogo} alt="Plutonea" /></Link>
      <span className="eyebrow">ONE PLUTONEA PLATFORM</span>
      <h1 id="auth-story-title">One place.<br />More possibilities.</h1>
      <p className="auth-story-intro">A connected digital platform that brings useful tools and services together, with one account to access them.</p>
      <div className="auth-platform-visual" aria-hidden="true">
        <div className="auth-platform-orbit orbit-one" /><div className="auth-platform-orbit orbit-two" />
        <div className="auth-platform-core"><img src={plutoneaIcon} alt="" /></div>
        <span className="auth-platform-node node-one"><Sparkles size={17} /></span>
        <span className="auth-platform-node node-two"><ArrowLeftRight size={17} /></span>
        <span className="auth-platform-node node-three"><ShieldCheck size={17} /></span>
      </div>
      <div className="auth-story-bottom"><span>One account. A growing Plutonea experience.</span></div>
    </section>
    <section className="auth-form-side" aria-label="Sign in and Plutonea information"><div className="auth-box">
      <Link to="/" className="mobile-auth-brand"><img src={plutoneaLogo} alt="Plutonea" /></Link>
      <span className="eyebrow">{mode === 'login' ? 'WELCOME TO PLUTONEA' : 'CREATE YOUR PLUTONEA ACCOUNT'}</span>
      <h2>{mode === 'login' ? 'One account for it all.' : 'Get started securely.'}</h2>
      <p className="auth-intro">Choose how you would like to sign in to your Plutonea account.</p>
      {message && <ErrorBanner message={message} />}
      <button type="button" className="button button-dark button-full" onClick={beginOAuth}><span className="google-g">G</span> Continue with Google <ArrowRight size={16} /></button>
      {!showEmailLogin && <button type="button" className="auth-email-entry" onClick={() => { setShowEmailLogin(true); setAuthFeedback(null) }}>Use email and a one-time code instead</button>}
      {showEmailLogin && <>
      <div className="auth-method-divider"><span>email verification</span></div>
      <form className="auth-otp-form" onSubmit={codeSent ? verifyEmailCode : requestEmailCode}>
        <label htmlFor="auth-email">Email address</label>
        <input id="auth-email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" disabled={codeSent || authBusy} />
        {codeSent && <>
          <label htmlFor="auth-email-code">6-digit sign-in code</label>
          <input id="auth-email-code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Enter code from email" />
        </>}
        {authFeedback && <p className={`auth-otp-feedback ${authFeedback.kind}`} role="status">{authFeedback.text}</p>}
        <button className="button button-outline button-full" type="submit" disabled={authBusy || !email.trim() || (codeSent && code.length !== 6)}>{authBusy ? 'Please wait…' : codeSent ? 'Verify code and sign in' : 'Send sign-in code'} <ArrowRight size={16} /></button>
        {codeSent && <button className="auth-otp-change" type="button" disabled={authBusy} onClick={() => { setCodeSent(false); setCode(''); setAuthFeedback(null) }}>Use a different email</button>}
      </form>
      <button type="button" className="auth-email-entry auth-email-back" onClick={() => { setShowEmailLogin(false); setCodeSent(false); setCode(''); setAuthFeedback(null) }}>Back to Google sign-in</button>
      </>}
      <div className="auth-trust-note"><ShieldCheck size={16} /><span>Secure sign-in to your Plutonea account</span></div>
      <p className="auth-terms">By continuing, you agree to the <a href="#terms" onClick={() => setPolicy('terms')}>Terms</a> and acknowledge the <a href="#privacy" onClick={() => setPolicy('privacy')}>Privacy Policy</a>.</p>
    </div></section>
    {policy && <div className="modal-scrim auth-policy-scrim" role="presentation" onClick={event => { if (event.target === event.currentTarget) closePolicy() }}><section className="modal-card auth-policy-modal" role="dialog" aria-modal="true" aria-labelledby="auth-policy-title" aria-describedby="auth-policy-intro"><div className="modal-heading"><div><span className="eyebrow">PLUTONEA · {policy === 'terms' ? 'TERMS OF USE' : 'PRIVACY'}</span><h2 id="auth-policy-title">{policy === 'terms' ? 'Terms of Use' : 'Privacy Policy'}</h2></div><button ref={policyCloseRef} type="button" className="icon-button" onClick={closePolicy} aria-label="Close policy"><X /></button></div>
      <div className="auth-policy-content" id="auth-policy-intro">{policy === 'terms' ? <>
        <p className="auth-policy-lead">Plutonea brings Home Services and Next Deal together. These terms explain the basic rules for using both parts of the platform.</p>
        <h3>1. Your account</h3><p>Sign in with your own Google account or verify an email address using a one-time code. Keep your profile information accurate. You are responsible for activity carried out through your account. Do not impersonate another person or use the platform to break the law or harm others.</p>
        <h3>2. Home Services</h3><p>Plutonea helps customers discover and book services offered by service partners. Review the service, price, schedule, address, and any displayed cancellation terms before confirming a booking. Partners are responsible for the services they provide; Plutonea may review partner applications and service listings before making them available.</p>
        <h3>3. Next Deal listings and chats</h3><p>Users may post genuine, lawful ads and contact other users through chat. Provide accurate descriptions and images, and only post content you have the right to share. Buyers and sellers arrange item inspection, test drives, payment, and handover directly with each other. Plutonea does not collect payment for Next Deal transactions.</p>
        <h3>4. Safety and moderation</h3><p>Do not post misleading, unlawful, abusive, or unsafe content. Plutonea may review, limit, or remove content or access when needed to protect users, enforce these terms, or comply with law.</p>
        <h3>5. Platform availability</h3><p>We work to keep Plutonea available and useful, but some features may change or be temporarily unavailable for maintenance, security, or operational reasons.</p>
      </> : <>
        <p className="auth-policy-lead">This policy describes the information Plutonea uses to provide Home Services and Next Deal features.</p>
        <h3>1. Information you provide</h3><p>When you sign in with Google, Google shares basic account information such as your name, email address, and profile image. When you choose email sign-in, Plutonea uses your email address to send a one-time verification code. You may also provide a phone number, service address, booking details, ad text and images, and chat messages.</p>
        <h3>2. How information is used</h3><p>We use this information to create and secure your account, show services and ads for your selected area, manage bookings, publish and moderate listings, enable chats, and provide support and platform safety.</p>
        <h3>3. Who may receive information</h3><p>Information is shared as needed to provide a feature you use: a service partner receives relevant booking details; chat participants see messages exchanged in that conversation; and a payment provider processes Home Services payments when applicable. Next Deal payments are arranged directly between buyers and sellers and are not processed by Plutonea.</p>
        <h3>4. Location and public content</h3><p>Your selected city and service address help with local discovery and bookings. Ads and images you submit may be visible to other users. Avoid including private or sensitive information in public listings.</p>
        <h3>5. Retention and your choices</h3><p>We keep information for as long as needed to operate the platform, maintain account and transaction records, resolve disputes, and meet legal obligations. You can review or update available profile information in the app. Some records may need to be retained where required for legitimate operational or legal reasons.</p>
        <h3>6. Security and questions</h3><p>We use safeguards designed to protect account and platform information. No online service can guarantee absolute security. For a privacy request or question, contact Plutonea using the support contact published for the service.</p>
      </>}</div>
      <p className="auth-policy-footnote">Plutonea may update these terms and notices as the service evolves. Check this page for the current version.</p>
    </section></div>}
  </div>
}

function ProfilePage() {
  const auth = useAuth(); const { user } = auth; const navigate = useNavigate(); const route = useLocation()
  const { city, locationLabel } = useLocationState()
  const [name, setName] = useState(user?.fullName || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [gender, setGender] = useState(user?.gender || '')
  const [currentLocation, setCurrentLocation] = useState(user?.currentLocation || locationLabel || city?.name || '')
  const [addresses, setAddresses] = useState<Address[]>([])
  const [addressError, setAddressError] = useState('')
  const [message, setMessage] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [adding, setAdding] = useState(false)
  const loadAddresses = async () => {
    try { setAddresses(await endpoints.addresses()); setAddressError('') }
    catch (e) { setAddressError((e as Error).message) }
  }
  useEffect(() => {
    if (!user) return
    setName(user.fullName || ''); setPhone(user.phone || ''); setGender(user.gender || '')
    setCurrentLocation(user.currentLocation || locationLabel || city?.name || '')
    void loadAddresses()
  }, [user?.id, user?.phone])
  const setField = (field: string, setter: (value: string) => void, value: string) => {
    setter(value)
    setFieldErrors(previous => ({ ...previous, [field]: '' }))
    setMessage('')
  }
  useEffect(() => {
    const onLocationSelected = (event: Event) => {
      const place = (event as CustomEvent<string>).detail
      if (place) setField('currentLocation', setCurrentLocation, place)
    }
    window.addEventListener('plutonea:location-selected', onLocationSelected)
    return () => window.removeEventListener('plutonea:location-selected', onLocationSelected)
  }, [])
  const validate = () => {
    const errors: Record<string, string> = {}
    const cleanName = name.trim()
    const cleanPhone = phone.trim().replace(/[\s()-]/g, '')
    const cleanLocation = currentLocation.trim()
    if (cleanName.length < 2) errors.name = 'Enter your full name (at least 2 characters).'
    else if (cleanName.length > 150) errors.name = 'Name must be 150 characters or fewer.'
    if (!/^\+?[1-9]\d{9,14}$/.test(cleanPhone)) errors.phone = 'Enter a valid number with country code, for example +919876543210.'
    if (!['Male', 'Female', 'Other', 'Prefer not to say'].includes(gender)) errors.gender = 'Choose an option to continue.'
    if (cleanLocation.length < 3) errors.currentLocation = 'Enter an area, locality, or city (at least 3 characters).'
    else if (cleanLocation.length > 300) errors.currentLocation = 'Location must be 300 characters or fewer.'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }
  const saveProfile = async (e: FormEvent) => {
    e.preventDefault(); setMessage('')
    if (!validate()) { setMessage('Please fix the highlighted fields.'); return }
    setSaving(true)
    try {
      const cleanPhone = phone.trim().replace(/[\s()-]/g, '')
      await endpoints.updateProfile({ fullName: name.trim(), phone: cleanPhone, gender, currentLocation: currentLocation.trim(), cityId: city?.id || user?.cityId || null })
      await auth.refreshUser()
      const returnTo = new URLSearchParams(route.search).get('return')
      setMessage(user?.emailVerified === false ? 'Profile saved. Verify your sign-in email before continuing.' : !user?.phoneVerified ? 'Profile saved. Verify your mobile number below before applying as a Partner or posting ads.' : 'Profile saved. Your verified profile is ready.')
      if (user?.emailVerified && returnTo?.startsWith('/') && !returnTo.startsWith('//')) navigate(returnTo)
    } catch (e) { setMessage((e as Error).message) } finally { setSaving(false) }
  }
  const missingItems = [
    !user?.emailVerified && 'Verified sign-in email', !name.trim() && 'Full name',
    !phone.trim() && 'Mobile number', phone.trim() && !user?.phoneVerified && 'Verified mobile number', !gender && 'Gender', !currentLocation.trim() && 'Current location'
  ].filter(Boolean) as string[]
  const fieldError = (field: string) => fieldErrors[field] ? <span className="profile-field-error" id={`profile-${field}-error`} role="alert">{fieldErrors[field]}</span> : null
  return <RequireUser><div className="page-container profile-page"><SectionHeading eyebrow="YOUR PLUTONEA ACCOUNT" title="My profile" subtitle="Add a few details once to post ads, contact sellers, and book services." /><div className="profile-grid"><section className="panel-card profile-main-card"><div className="panel-heading"><div className="large-avatar">{(user?.fullName || 'P').slice(0, 1).toUpperCase()}</div><div><h2>{user?.fullName || 'Your profile'}</h2><p>{user?.email}</p></div><span className={`status-pill ${user?.profileComplete && user?.phoneVerified ? 'status-approved' : 'status-pending'}`}>{user?.profileComplete && user?.phoneVerified ? 'Ready to post' : 'Profile action needed'}</span></div>
    {(!user?.profileComplete || !user?.phoneVerified) && <div className="profile-completion-note"><strong>Complete your profile to unlock posting</strong><span>{missingItems.length ? `Still needed: ${missingItems.join(', ')}.` : 'Save your details to continue.'}</span></div>}
    <form className="stack-form profile-completion-form" onSubmit={saveProfile} noValidate>
      <label htmlFor="profile-name">Full name</label><input id="profile-name" value={name} onChange={e => setField('name', setName, e.target.value)} maxLength={150} autoComplete="name" placeholder="Enter your full name" required aria-invalid={!!fieldErrors.name} aria-describedby={fieldErrors.name ? 'profile-name-error' : undefined} />{fieldError('name')}
      <label htmlFor="profile-email">Email address</label><input id="profile-email" value={user?.email || ''} disabled /><small className="profile-help-text">This sign-in email identifies your Plutonea account.</small>
      <label htmlFor="profile-phone">Mobile number</label><input id="profile-phone" type="tel" inputMode="tel" value={phone} onChange={e => setField('phone', setPhone, e.target.value)} placeholder="+919876543210" autoComplete="tel" maxLength={20} required aria-invalid={!!fieldErrors.phone} aria-describedby={fieldErrors.phone ? 'profile-phone-error' : 'profile-phone-help'} />{fieldError('phone')}<small className="profile-help-text" id="profile-phone-help">Include country code. Save this number, then verify it below to apply as a Partner or post ads.</small>
      <label htmlFor="profile-gender">Gender</label><select id="profile-gender" value={gender} onChange={e => setField('gender', setGender, e.target.value)} required aria-invalid={!!fieldErrors.gender} aria-describedby={fieldErrors.gender ? 'profile-gender-error' : undefined}><option value="">Select an option</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option><option value="Prefer not to say">Prefer not to say</option></select>{fieldError('gender')}
      <div className="profile-location-label"><label htmlFor="profile-location">Current location / area</label><button type="button" className="profile-location-select" onClick={() => window.dispatchEvent(new Event('plutonea:open-location'))}><MapPin size={15} /> Choose location</button></div>
      <input id="profile-location" value={currentLocation} onChange={e => setField('currentLocation', setCurrentLocation, e.target.value)} maxLength={300} autoComplete="street-address" placeholder="Area, city, state" required aria-invalid={!!fieldErrors.currentLocation} aria-describedby={fieldErrors.currentLocation ? 'profile-currentLocation-error' : 'profile-location-help'} />{fieldError('currentLocation')}
      <small className="profile-help-text" id="profile-location-help">Choose a place to fill this field automatically, or type your area and city.</small>
      <button className="button button-dark profile-save-button" disabled={saving}>{saving ? 'Saving profile…' : 'Save profile'} <Check size={16} /></button>
      {message && <p className={message.startsWith('Profile saved') ? 'success-note' : 'error-banner'} role={message.startsWith('Profile saved') ? 'status' : 'alert'}>{message}</p>}
    </form>
  </section><ProfileMobileVerification /><section className="panel-card profile-address-card"><div className="panel-title-row"><div><span className="eyebrow">DELIVERY DETAILS</span><h2>Saved addresses</h2><p className="profile-help-text">Useful for faster Home Service bookings.</p></div><button className="button button-outline" onClick={() => setAdding(true)}><Plus size={16} /> Add address</button></div>{addressError && <ErrorBanner message={`Could not load saved addresses: ${addressError}`} />}{addresses.length ? <div className="profile-addresses">{addresses.map(a => <div className="profile-address" key={a.id}><span className="address-icon"><MapPin /></span><div><strong>{a.label}{a.isDefault && <em>DEFAULT</em>}</strong><p>{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.pincode}</p></div><button className="icon-button danger-icon" aria-label="Remove address" onClick={async () => { try { await endpoints.deleteAddress(a.id); await loadAddresses() } catch (e) { setAddressError((e as Error).message) } }}><Trash2 size={16} /></button></div>)}</div> : !addressError && <p className="muted">No saved addresses yet. You can add one when you book a Home Service.</p>}</section></div>{adding && <AddAddressModal city={city} onClose={() => setAdding(false)} onSaved={async () => { await loadAddresses(); setAdding(false) }} />}</div></RequireUser>
}

type PartnerApplicationSkill = { serviceId?: string; ServiceId?: string; serviceDescription?: string | null; ServiceDescription?: string | null }

function AdminPage() {
  const [tab, setTab] = useState<'listings' | 'partners' | 'bookings' | 'catalog' | 'classifieds' | 'verification'>('classifieds'); const [listings, setListings] = useState<PartnerListing[]>([]); const [applications, setApplications] = useState<PartnerApplication[]>([]); const [bookings, setBookings] = useState<Booking[]>([]); const [serviceStatus, setServiceStatus] = useState(''); const [partnerStatus, setPartnerStatus] = useState(''); const [bookingStatus, setBookingStatus] = useState(''); const [error, setError] = useState(''); const [busyId, setBusyId] = useState(''); const [reviewingPartner, setReviewingPartner] = useState<{ application: PartnerApplication; approve: boolean } | null>(null)
  const load = async () => { setError(''); try { const [ads, apps, orders] = await Promise.all([endpoints.adminListings(), endpoints.adminApplications(), endpoints.adminBookings()]); setListings(ads || []); setApplications(apps || []); setBookings(orders?.items || []) } catch (e) { setError((e as Error).message) } }
  useEffect(() => { void load() }, [])
  const reviewAd = async (id: string, approve: boolean) => { setBusyId(id); try { await endpoints.reviewListing(id, approve, approve ? undefined : 'Please update the listing details and resubmit.'); await load() } catch (e) { setError((e as Error).message) } finally { setBusyId('') } }
  const reviewPartner = async (id: string, approve: boolean, feedback: string) => { setBusyId(id); try { if (approve) await endpoints.approveApplication(id, feedback); else await endpoints.rejectApplication(id, feedback); setReviewingPartner(null); await load() } catch (e) { setError((e as Error).message) } finally { setBusyId('') } }
  const pendingAds = listings.filter(x => x.status === 'Pending'); const pendingApps = applications.filter(x => x.status === 'Submitted' || x.status === 'UnderReview'); const visibleListings = listings.filter(x => !serviceStatus || x.status === serviceStatus); const visibleApplications = applications.filter(x => !partnerStatus || x.status === partnerStatus); const visibleBookings = bookings.filter(x => !bookingStatus || x.status === bookingStatus)
  return <RequireUser roles={['Admin']}><div className="page-container dashboard-page"><SectionHeading eyebrow="PLUTONEA OPERATIONS" title="Admin workspace" subtitle="Manage Home Services and Next Deal from one workspace." />{error && <ErrorBanner message={error} />}<div className="dashboard-stats"><Stat label="Pending service posts" value={`${pendingAds.length}`} icon={<ShoppingBag />} /><Stat label="Partner applications" value={`${pendingApps.length}`} icon={<UserRound />} /><Stat label="Bookings to date" value={`${bookings.length}`} icon={<CalendarDays />} /></div><div className="admin-tabs" role="tablist" aria-label="Admin workspaces">
    <button role="tab" aria-selected={tab === 'classifieds'} className={tab === 'classifieds' ? 'tab-active' : ''} onClick={() => setTab('classifieds')}><Store size={16}/>Next Deal</button>
    <button role="tab" aria-selected={tab === 'listings'} className={tab === 'listings' ? 'tab-active' : ''} onClick={() => setTab('listings')}><House size={16}/>Home Services</button>
    <button role="tab" aria-selected={tab === 'partners'} className={tab === 'partners' ? 'tab-active' : ''} onClick={() => setTab('partners')}><UserRound size={16}/>Service Partners <span>{pendingApps.length}</span></button>
    <button role="tab" aria-selected={tab === 'bookings'} className={tab === 'bookings' ? 'tab-active' : ''} onClick={() => setTab('bookings')}><CalendarDays size={16}/>Bookings</button>
    <button role="tab" aria-selected={tab === 'catalog'} className={tab === 'catalog' ? 'tab-active' : ''} onClick={() => setTab('catalog')}><Wrench size={16}/>Service catalog</button>
    <button role="tab" aria-selected={tab === 'verification'} className={tab === 'verification' ? 'tab-active' : ''} onClick={() => setTab('verification')}><ShieldCheck size={16}/>Mobile verification</button>  </div>
    {tab === 'listings' && <section className="panel-card dashboard-panel"><div className="panel-title-row"><div><span className="eyebrow">CONTENT MODERATION</span><h2>Partner service posts</h2><p>Review partner offers before they appear to customers.</p></div><div className="admin-panel-tools"><label>Show<select value={serviceStatus} onChange={e => setServiceStatus(e.target.value)}><option value="">All statuses</option>{['Pending','Approved','Rejected'].map(x => <option key={x}>{x}</option>)}</select></label><button className="text-button" onClick={() => void load()}>Refresh</button></div></div>{visibleListings.length ? <div className="review-list">{visibleListings.map(x => <article className="review-card" key={x.id}><div className="review-card-top"><div className="review-title"><span className="review-service-icon"><Sparkles /></span><div><span className="listing-category">{x.categoryName}</span><h3>{x.title}</h3><p>Submitted by {x.partnerName} · {x.partnerEmail}</p></div></div><span className={`status-pill status-${x.status.toLowerCase()}`}>{x.status}</span></div><p className="review-description">{x.description}</p><div className="review-meta"><span>Price <strong>{money(x.price)}</strong>{x.strikePrice > x.price && <del>{money(x.strikePrice)}</del>}</span><span>Duration <strong>{x.durationMins} min</strong></span><span>Submitted <strong>{new Date(x.createdAt).toLocaleDateString()}</strong></span></div>{x.reviewNote && <p className="review-note"><strong>Previous note:</strong> {x.reviewNote}</p>}{x.status === 'Pending' && <div className="review-actions"><button className="button button-outline" disabled={busyId === x.id} onClick={() => void reviewAd(x.id, false)}>Request changes</button><button className="button button-dark" disabled={busyId === x.id} onClick={() => void reviewAd(x.id, true)}>{busyId === x.id ? 'Saving…' : 'Approve and publish'} <Check size={15} /></button></div>}</article>)}</div> : <div className="empty-inline"><BadgeCheck /><p>{listings.length ? 'No service posts match this status.' : 'No service listings have been posted.'}</p></div>}</section>}
    {tab === 'partners' && <section className="panel-card dashboard-panel"><div className="panel-title-row"><div><span className="eyebrow">PARTNER REVIEW</span><h2>Applications</h2><p>Review applicant details and request any missing information before approving.</p></div><div className="admin-panel-tools"><label>Show<select value={partnerStatus} onChange={e => setPartnerStatus(e.target.value)}><option value="">All applications</option>{['Submitted','UnderReview','Approved','Rejected'].map(x => <option key={x} value={x}>{x === 'UnderReview' ? 'Under review' : x}</option>)}</select></label><button className="text-button" onClick={() => void load()}>Refresh</button></div></div>{visibleApplications.length ? <div className="review-list">{visibleApplications.map(x => <article className="review-card partner-review-card" key={x.id}><div className="review-card-top"><div className="review-title"><span className="large-avatar">{x.applicantName?.slice(0, 1).toUpperCase()}</span><div><span className="listing-category">PARTNER APPLICATION</span><h3>{x.applicantName}</h3><p>{x.applicantEmail}</p></div></div><span className={`status-pill status-${x.status.toLowerCase()}`}>{x.status}</span></div><div className="review-meta"><span>Application <strong>{x.id.slice(0, 8)}</strong></span><span>Submitted <strong>{x.submittedAt ? new Date(x.submittedAt).toLocaleDateString() : '—'}</strong></span><span>Mobile <strong>{x.applicantPhone || 'Not provided'}</strong></span></div><PartnerApplicationSummary application={x} /><div className="review-actions">{(x.status === 'Submitted' || x.status === 'UnderReview') && <><button className="button button-outline" disabled={busyId === x.id} onClick={() => setReviewingPartner({ application: x, approve: false })}>Reject</button><button className="button button-dark" disabled={busyId === x.id} onClick={() => setReviewingPartner({ application: x, approve: true })}>{busyId === x.id ? 'Saving…' : 'Confirm & approve partner'} <Check size={15} /></button></>}</div></article>)}</div> : <div className="empty-inline"><UserRound /><p>{applications.length ? 'No partner applications match this status.' : 'No partner applications yet.'}</p></div>}</section>}
    {tab === 'bookings' && <section className="panel-card dashboard-panel"><div className="panel-title-row"><div><span className="eyebrow">SERVICE OPERATIONS</span><h2>Recent bookings</h2><p>Track customer appointments and payment totals.</p></div><div className="admin-panel-tools"><label>Show<select value={bookingStatus} onChange={e => setBookingStatus(e.target.value)}><option value="">All bookings</option>{[...new Set(bookings.map(x => x.status))].map(x => <option key={x}>{x}</option>)}</select></label><button className="text-button" onClick={() => void load()}>Refresh</button></div></div>{visibleBookings.length ? <div className="table-wrap"><table><thead><tr><th>Booking</th><th>Service</th><th>Appointment</th><th>Status</th><th>Total</th></tr></thead><tbody>{visibleBookings.map(x => <tr key={x.id}><td><strong>{x.bookingNo}</strong></td><td>{x.items?.map(i => i.serviceName).join(', ') || 'Home service'}</td><td>{new Date(x.scheduledAt).toLocaleString()}</td><td><span className={`status-pill status-${x.status.toLowerCase()}`}>{x.status}</span></td><td>{money(x.total)}</td></tr>)}</tbody></table></div> : <div className="empty-inline"><CalendarDays /><p>{bookings.length ? 'No bookings match this status.' : 'No bookings to show.'}</p></div>}</section>}
     {tab === 'catalog' && <AdminServiceCatalogPanel />}
     {tab === 'classifieds' && <MarketplaceAdminPanel />}
     {tab === 'verification' && <AdminMobileVerificationPanel />}
     {reviewingPartner && <PartnerReviewModal application={reviewingPartner.application} approve={reviewingPartner.approve} busy={busyId === reviewingPartner.application.id} onClose={() => setReviewingPartner(null)} onSubmit={feedback => reviewPartner(reviewingPartner.application.id, reviewingPartner.approve, feedback)} />}
  </div></RequireUser>
}

function PartnerReviewModal({ application, approve, busy, onClose, onSubmit }: { application: PartnerApplication; approve: boolean; busy: boolean; onClose: () => void; onSubmit: (feedback: string) => Promise<void> }) {
  const [feedback, setFeedback] = useState('')
  const [validationError, setValidationError] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const message = feedback.trim()
    if (!approve && message.length < 10) { setValidationError('Please provide a clear rejection reason of at least 10 characters.'); return }
    if (message.length > 1000) { setValidationError('Feedback must be 1,000 characters or fewer.'); return }
    setValidationError('')
    await onSubmit(message)
  }
  return <div className="modal-scrim" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !busy) onClose() }}><section className="modal-card form-modal partner-review-modal" role="dialog" aria-modal="true" aria-labelledby="partner-review-title"><div className="modal-heading"><div><span className="eyebrow">PARTNER APPLICATION REVIEW</span><h2 id="partner-review-title">{approve ? 'Approve application' : 'Reject application'}</h2></div><button className="icon-button" type="button" onClick={onClose} disabled={busy} aria-label="Close review dialog"><X /></button></div><p className="modal-subtitle">{application.applicantName} · {application.applicantEmail}</p><form className="stack-form" onSubmit={submit} noValidate><label htmlFor="partner-review-feedback">{approve ? 'Suggestion or welcome note' : 'Reason for rejection'} {!approve && <span className="required-label">Required</span>}</label><textarea id="partner-review-feedback" value={feedback} onChange={event => setFeedback(event.target.value)} maxLength={1000} minLength={approve ? undefined : 10} rows={5} required={!approve} placeholder={approve ? 'Optional: share a helpful suggestion or next step for the partner.' : 'Explain what needs to be corrected and how the applicant can resubmit.'} aria-invalid={!!validationError} aria-describedby={validationError ? 'partner-review-feedback-error' : 'partner-review-feedback-help'} />{validationError ? <span id="partner-review-feedback-error" className="profile-field-error" role="alert">{validationError}</span> : <small id="partner-review-feedback-help" className="profile-help-text">{approve ? 'This note will be shown to the partner with the approval.' : 'Be specific and constructive. The partner will see this note and can update and resubmit.'} · {feedback.length}/1000</small>}<div className="partner-application-actions"><button className="button button-outline" type="button" onClick={onClose} disabled={busy}>Cancel</button><button className="button button-dark" type="submit" disabled={busy || (!approve && feedback.trim().length < 10)}>{busy ? 'Saving…' : approve ? 'Approve and send note' : 'Reject and send reason'}</button></div></form></section></div>
}

function NotFound() { return <div className="page-container"><Empty title="We can’t find that page." text="The link may be old, or the page may have moved." /></div> }








