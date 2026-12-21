import React, { useState, useEffect, useRef, useCallback } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { useTheme } from '../../context/ThemeContext.jsx'
import { endpoints, readSession } from '../../plutonea/api.ts'
import logoColor from '../../assets/plutonea-horizontal-color.svg'
import logoReverse from '../../assets/plutonea-horizontal-reverse.svg'
import './Navbar.css'

const INVOICE_URL = 'https://billing.plutonea.com/login?returnUrl=%2F'
const NEXT_DEAL_URL = '/classifieds'
const HOME_SERVICES_URL = '/home-services'

const THEMES = [
  { key: 'default', label: 'Deep Navy',     swatch: 'swatch--navy'   },
  { key: 'aurora',  label: 'Purple Aurora', swatch: 'swatch--aurora' },
  { key: 'arctic',  label: 'Arctic Light',  swatch: 'swatch--arctic' },
]

export default function Navbar() {
  const { theme, setTheme } = useTheme()
  const location = useLocation()
  const [scrolled,   setScrolled]   = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobSub,     setMobSub]     = useState(null)
  const [themeOpen,  setThemeOpen]  = useState(false)
  const [plutoneaUser, setPlutoneaUser] = useState(null)
  const themeRef = useRef(null)

  useEffect(() => {
    let alive = true
    const loadAccount = async () => {
      const session = readSession()
      if (!session?.accessToken) { if (alive) setPlutoneaUser(null); return }
      try {
        const profile = await endpoints.me()
        if (alive) setPlutoneaUser(profile)
      } catch {
        // Keep the header signed in during a brief profile API outage. The email
        // claim provides a useful display name until the profile endpoint recovers.
        try {
          const payload = session.accessToken.split('.')[1]
          const claims = payload ? JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) : {}
          const email = claims.email || claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || ''
          if (alive) setPlutoneaUser({ fullName: email ? String(email).split('@')[0].replace(/[._-]+/g, ' ') : 'My account' })
        } catch { if (alive) setPlutoneaUser({ fullName: 'My account' }) }
      }
    }
    void loadAccount()
    const onStorage = (event) => { if (!event.key || event.key === 'plutonea.session' || event.key === 'haven.session') void loadAccount() }
    const onSessionChange = () => void loadAccount()
    window.addEventListener('storage', onStorage)
    window.addEventListener('plutonea:session-changed', onSessionChange)
    return () => { alive = false; window.removeEventListener('storage', onStorage); window.removeEventListener('plutonea:session-changed', onSessionChange) }
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false); setMobSub(null); setThemeOpen(false)
    document.body.style.overflow = ''
  }, [location])

  useEffect(() => {
    const handler = (e) => {
      if (themeRef.current && !themeRef.current.contains(e.target)) setThemeOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const toggleMobile = useCallback(() => {
    setMobileOpen(prev => {
      document.body.style.overflow = prev ? '' : 'hidden'
      return !prev
    })
    setMobSub(null)
  }, [])

  const active = ({ isActive }) => isActive ? 'active' : undefined

  return (
    <>
      <nav className={`navbar${scrolled ? ' scrolled' : ''}`} aria-label="Main navigation">
        <div className="navbar__inner">

          {/* ── BRAND (margin-right:auto pushes everything else right) ── */}
          <Link to="/" className="navbar__brand" aria-label="plutonea home">
            <img src={theme === 'arctic' ? logoColor : logoReverse} alt="Plutonea" className="navbar__logo" />
          </Link>

          {/* ── DESKTOP MENU ── */}
          <ul className="navbar__menu" role="menubar">
            <li><NavLink to="/" end className={active}>Home</NavLink></li>

            <li>
              <NavLink to="/services" className={active}>Services <span className="chevron">▾</span></NavLink>
              <div className="dropdown dropdown--mega" role="menu">
                <div className="mega-col">
                  <div className="mega-heading">IT Services</div>
                  {[['💼','IT Consulting','Strategy & architecture','/services#consulting'],
                    ['⚙️','Software Engineering','Angular + .NET Core','/services#development'],
                    ['☁️','Cloud & DevOps','AWS, Azure, CI/CD','/services#cloud'],
                    ['🔒','Cybersecurity','Audits & compliance','/services#security'],
                  ].map(([i,l,d,to]) => (
                    <NavLink to={to} key={l}>
                      <span className="dd-icon">{i}</span>
                      <span><span className="dd-label">{l}</span><span className="dd-desc">{d}</span></span>
                    </NavLink>
                  ))}
                </div>
                <div className="mega-col">
                  <div className="mega-heading">Enterprise</div>
                  {[['🏢','ERP Solutions','Business management','/services#erp'],
                    ['🔗','API Integration','Connect your systems','/services#integration'],
                    ['🛡️','Managed Support','24/7 monitoring','/services#support'],
                    ['🎓','Training','Upskill your team','/services#training'],
                  ].map(([i,l,d,to]) => (
                    <NavLink to={to} key={l}>
                      <span className="dd-icon">{i}</span>
                      <span><span className="dd-label">{l}</span><span className="dd-desc">{d}</span></span>
                    </NavLink>
                  ))}
                </div>
              </div>
            </li>

            <li>
              <NavLink to="/products" className={active}>Products <span className="chevron">▾</span></NavLink>
              <div className="dropdown" style={{ minWidth: 260 }} role="menu">
                <a href={INVOICE_URL} target="_self" rel="noopener noreferrer">
                  <span className="dd-icon">🧾</span>
                  <span><span className="dd-label">Invoice Manager</span><span className="dd-desc">Live · Angular + .NET</span></span>
                </a>
                <Link to={NEXT_DEAL_URL}>
                  <span className="dd-icon">🏷️</span>
                  <span><span className="dd-label">Next Deal</span><span className="dd-desc">Buy and sell marketplace</span></span>
                </Link>
                <Link to={HOME_SERVICES_URL}>
                  <span className="dd-icon">🏠</span>
                  <span><span className="dd-label">Home Services</span><span className="dd-desc">Find local professionals</span></span>
                </Link>
                <Link to="/sharmansh-builders">
                  <span className="dd-icon">🏗️</span>
                  <span><span className="dd-label">Sharmansh Builders</span><span className="dd-desc">Home construction · Lucknow</span></span>
                </Link>
                <hr className="dd-divider" />
                {[['💍','Shadi Portal','/products#shadi'],['🚗','CX Ride','/products#ride'],
                  ['🏷️','CX Classifieds','/products#olex'],['🏠','CX Housing','/products#housing'],
                ].map(([i,l,to]) => (
                  <NavLink to={to} key={l}>
                    <span className="dd-icon">{i}</span>
                    <span><span className="dd-label">{l}</span><span className="dd-desc">Coming Soon</span></span>
                  </NavLink>
                ))}
              </div>
            </li>

            <li>
              <NavLink to="/study" className={active}>Study <span className="chevron">▾</span></NavLink>
              <div className="dropdown" style={{ minWidth: 300 }} role="menu">
                <NavLink to="/study/react">
                  <span className="dd-icon">⚛️</span>
                  <span><span className="dd-label">React</span><span className="dd-desc">Study guide and notes</span></span>
                </NavLink>
                <NavLink to="/study/dotnet">
                  <span className="dd-icon">🧩</span>
                  <span><span className="dd-label">.NET Core</span><span className="dd-desc">Web API &amp; Visual Studio</span></span>
                </NavLink>
              </div>
            </li>

            <li><NavLink to="/about"   className={active}>About</NavLink></li>
            <li><NavLink to="/blog"    className={active}>Blog</NavLink></li>
            <li><NavLink to="/contact" className={active}>Contact</NavLink></li>
          </ul>

          {/* ── DESKTOP ACTIONS (hidden ≤991px) ── */}
          <div className="navbar__actions">
              <Link to="/products" className="navbar__apps-link"><span aria-hidden="true">▦</span> Apps</Link>
              <Link to={plutoneaUser ? '/profile' : '/login?return=%2F'} className="navbar__login-link">{plutoneaUser ? `Hi, ${String(plutoneaUser.fullName || 'My account').trim().split(/\s+/)[0]}` : 'Sign in'}</Link>
              <div className="theme-switcher" ref={themeRef}>
              <button className="theme-toggle" onClick={() => setThemeOpen(o => !o)}
                aria-label="Change colour theme" aria-expanded={themeOpen}>🎨</button>
              {themeOpen && (
                <div className="theme-panel" role="listbox">
                  <div className="theme-panel__title">Choose Theme</div>
                  {THEMES.map(t => (
                    <button key={t.key}
                      className={`theme-btn${theme === t.key ? ' active' : ''}`}
                      onClick={() => { setTheme(t.key); setThemeOpen(false) }}
                      role="option" aria-selected={theme === t.key}>
                      <span className={`swatch ${t.swatch}`} />{t.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="navbar__mobile-right">
            <button
              className={'hamburger' + (mobileOpen ? ' open' : '')}
              onClick={toggleMobile}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-drawer"
              type="button"
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
      </nav>

      {/* ── MOBILE DRAWER ── */}
      <div id="mobile-drawer"
        className={`mobile-drawer${mobileOpen ? ' open' : ''}`}
        aria-hidden={!mobileOpen}>

        <NavLink to="/" className={({ isActive }) => `mob-link${isActive ? ' active' : ''}`}
          onClick={() => setMobileOpen(false)}>
          🏠 &nbsp;Home
        </NavLink>
        <NavLink to={plutoneaUser ? '/profile' : '/login?return=%2F'} className="mob-link" onClick={() => setMobileOpen(false)}>
          👤 &nbsp;{plutoneaUser ? `My account · ${String(plutoneaUser.fullName || 'My account').trim().split(/\s+/)[0]}` : 'Sign in to Plutonea'}
        </NavLink>

          {[
          { key:'services', label:'Services', links:[
            ['/services#consulting','💼','IT Consulting'],
            ['/services#development','⚙️','Software Engineering'],
            ['/services#cloud','☁️','Cloud & DevOps'],
            ['/services#erp','🏢','ERP Solutions'],
            ['/services#security','🔒','Cybersecurity'],
          ]},
          { key:'products', label:'Products', links:[
            [INVOICE_URL,'🧾','Invoice Manager',true],
            [NEXT_DEAL_URL,'🏷️','Next Deal'],
            [HOME_SERVICES_URL,'🏠','Home Services'],
            ['/sharmansh-builders','🏗️','Sharmansh Builders'],
            ['/products#shadi','💍','Shadi Portal'],
            ['/products#ride','🚗','CX Ride'],
            ['/products','📦','All Products'],
          ]},
          { key:'study', label:'Study', links:[
            ['/study/react','⚛️','React'],
            ['/study/dotnet','🧩','.NET Core'],
          ]},
        ].map(g => (
          <div className="mob-group" key={g.key}>
            <div className="mob-toggle"
              onClick={() => setMobSub(s => s === g.key ? null : g.key)}
              role="button" tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && setMobSub(s => s === g.key ? null : g.key)}
              aria-expanded={mobSub === g.key}>
              {g.label} <span>{mobSub === g.key ? '▴' : '▾'}</span>
            </div>
            <div className={`mob-sub${mobSub === g.key ? ' open' : ''}`}>
              {g.links.map(([href, icon, label, ext]) =>
                ext
                  ? <a key={label} href={href} target="_self" rel="noopener noreferrer"
                       onClick={() => setMobileOpen(false)}>
                      <span>{icon}</span> {label}
                    </a>
                  : <NavLink key={label} to={href} onClick={() => setMobileOpen(false)}>
                      <span>{icon}</span> {label}
                    </NavLink>
              )}
            </div>
          </div>
        ))}

        {[['/about','👥','About'],['/blog','📝','Blog'],['/contact','✉️','Contact']].map(([to,ic,lb]) => (
          <NavLink key={to} to={to}
            className={({ isActive }) => `mob-link${isActive ? ' active' : ''}`}
            onClick={() => setMobileOpen(false)}>
            {ic} &nbsp;{lb}
          </NavLink>
        ))}

        <hr className="divider" style={{ margin: '0.75rem 0' }} />

        {/* Theme switcher in drawer */}
        <div className="mob-theme-label">Choose Theme</div>
        <div className="mob-theme-row">
          {THEMES.map(t => (
            <button key={t.key}
              className={`theme-btn${theme === t.key ? ' active' : ''}`}
              onClick={() => setTheme(t.key)} aria-pressed={theme === t.key}>
              <span className={`swatch ${t.swatch}`} />
              {t.label.split(' ')[0]}
            </button>
          ))}
        </div>

      </div>

      {/* Backdrop */}
      {mobileOpen && (
        <div aria-hidden="true" onClick={toggleMobile} className="drawer-backdrop" />
      )}
    </>
  )
}
