import React, { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowRight, BadgeCheck, Building2, Check, ClipboardList, HardHat, House, MapPin, Phone, Ruler, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSEO } from '../hooks/useSEO.js'
import './SharmanshBuilders.css'

const PROJECTS = [
  { name: 'A home built around your family', type: 'Residential', detail: 'End-to-end home construction, planned around your plot and lifestyle.', image: 'photo-1600607687939-ce8a6c25118c' },
  { name: 'A thoughtful home refresh', type: 'Renovation', detail: 'Modernise rooms, improve layouts and make better use of existing space.', image: 'photo-1600566753086-00f18fb6b3ea' },
  { name: 'A welcoming work space', type: 'Commercial', detail: 'Functional spaces for offices, clinics, shops and growing businesses.', image: 'photo-1486406146926-c627a92ad1ab' },
  { name: 'From drawing to build plan', type: 'Architecture', detail: 'Bring your brief into focus with practical design and planning support.', image: 'photo-1511818966892-d7d671e672a2' },
]
const FILTERS = ['All', 'Residential', 'Renovation', 'Commercial', 'Architecture']
const SERVICES = [
  { icon: House, title: 'New home construction', text: 'Plan and build a home from the first site conversation through finishing and handover.' },
  { icon: Ruler, title: 'Design & planning', text: 'Make your requirements, space and budget work together before construction begins.' },
  { icon: Building2, title: 'Renovation & extensions', text: 'Refresh, extend or rework existing spaces with a coordinated construction plan.' },
  { icon: HardHat, title: 'Commercial projects', text: 'Build practical spaces for shops, offices and other small business needs.' },
]

export default function SharmanshBuilders() {
  const [activeFilter, setActiveFilter] = useState('All')
  const [form, setForm] = useState({ name: '', phone: '', project: 'New home construction', details: '' })
  const [notice, setNotice] = useState('')
  useSEO({ title: 'Sharmansh Builders | Home Construction in Lucknow', path: '/sharmansh-builders', description: 'Explore home construction, renovation and planning with Sharmansh Builders in Lucknow. Contact Deepak Sharma for a project discussion.' })
  const visibleProjects = useMemo(() => activeFilter === 'All' ? PROJECTS : PROJECTS.filter(project => project.type === activeFilter), [activeFilter])

  function submitEnquiry(event) {
    event.preventDefault()
    const subject = `Construction enquiry: ${form.project}`
    const body = [`Name: ${form.name}`, `Phone: ${form.phone}`, `Project: ${form.project}`, '', form.details].join('\n')
    setNotice('Your email app will open with the enquiry details addressed to Deepak Sharma.')
    window.location.href = `mailto:deepak@plutonea.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <main className="builder-page">
      <section className="builder-hero" aria-labelledby="builder-title">
        <div className="builder-container builder-hero__grid">
          <div className="builder-hero__copy">
            <div className="builder-eyebrow"><span /> Sharmansh Builders <i>·</i> Lucknow</div>
            <h1 id="builder-title">A better home starts with <em>a clear plan.</em></h1>
            <p>Thoughtful home construction, renovation and planning support—built around your plot, your needs and your budget.</p>
            <div className="builder-hero__actions">
              <a className="builder-button builder-button--dark" href="#project-enquiry">Discuss your project <ArrowRight size={18} /></a>
              <a className="builder-text-link" href="#our-work">Explore build ideas <ArrowDownRight size={18} /></a>
            </div>
            <div className="builder-hero__proof"><span><Check size={16} /> Clear project conversations</span><span><Check size={16} /> Local Lucknow contact</span></div>
          </div>
          <div className="builder-hero__visual">
            <img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85" alt="Contemporary home exterior surrounded by greenery" fetchpriority="high" />
            <div className="builder-hero__image-shade" />
            <div className="builder-hero__image-caption"><span>BUILDING A HOME</span><strong>From first plan to final details</strong></div>
            <div className="builder-floating-note"><span><MapPin size={17} /></span><div><small>Based in</small><strong>Lucknow, Uttar Pradesh</strong></div></div>
          </div>
        </div>
        <a className="builder-scroll-cue" href="#services"><span>Scroll to explore</span><ArrowDownRight size={16} /></a>
      </section>

      <section className="builder-trust" aria-label="Our approach">
        <div className="builder-container builder-trust__grid">
          <div><BadgeCheck size={20} /><span><strong>One point of contact</strong><small>Talk directly with the owner</small></span></div>
          <div><ClipboardList size={20} /><span><strong>Plan before you build</strong><small>Discuss scope and next steps</small></span></div>
          <div><MapPin size={20} /><span><strong>Lucknow based</strong><small>Gomti Nagar Extension</small></span></div>
        </div>
      </section>

      <section className="builder-section" id="services">
        <div className="builder-container">
          <div className="builder-section-heading"><div><span className="builder-kicker">WHAT WE CAN HELP WITH</span><h2>Construction made <em>clearer.</em></h2></div><p>Start with a conversation about your property, goals and budget. We’ll help you understand a practical way forward.</p></div>
          <div className="builder-services-grid">{SERVICES.map(({ icon: Icon, title, text }, index) => <article className="builder-service-card" key={title}><span className="builder-service-card__number">0{index + 1}</span><span className="builder-service-card__icon"><Icon size={23} strokeWidth={1.8} /></span><h3>{title}</h3><p>{text}</p><a href="#project-enquiry" aria-label={`Discuss ${title}`}>Discuss this service <ArrowRight size={16} /></a></article>)}</div>
        </div>
      </section>

      <section className="builder-work" id="our-work">
        <div className="builder-container">
          <div className="builder-section-heading builder-section-heading--work"><div><span className="builder-kicker">PROJECT INSPIRATION</span><h2>Imagine what we can <em>build.</em></h2></div><p>These are visual references to help you explore styles and project types—not a claim that these are completed Sharmansh Builders projects.</p></div>
          <div className="builder-project-filters" role="group" aria-label="Filter construction ideas">{FILTERS.map(filter => <button type="button" key={filter} className={activeFilter === filter ? 'active' : ''} aria-pressed={activeFilter === filter} onClick={() => setActiveFilter(filter)}>{filter}</button>)}</div>
          <div className="builder-project-grid">{visibleProjects.map(project => <article className="builder-project-card" key={project.name}><div className="builder-project-card__image"><img loading="lazy" src={`https://images.unsplash.com/${project.image}?auto=format&fit=crop&w=1000&q=80`} alt={`${project.type} construction inspiration`} /><span>{project.type}</span></div><div className="builder-project-card__body"><h3>{project.name}</h3><p>{project.detail}</p><a href="#project-enquiry">Plan a similar project <ArrowRight size={16} /></a></div></article>)}</div>
        </div>
      </section>

      <section className="builder-process">
        <div className="builder-container builder-process__layout"><div className="builder-process__intro"><span className="builder-kicker">A SIMPLE WAY TO BEGIN</span><h2>Good building begins with <em>good conversations.</em></h2><p>Understand the brief first, then agree the next practical steps together.</p><a className="builder-text-link" href="#project-enquiry">Start a conversation <ArrowRight size={18} /></a></div><div className="builder-steps"><article><span>01</span><div><h3>Share your idea</h3><p>Tell us about the property, location and what you want to achieve.</p></div></article><article><span>02</span><div><h3>Discuss the scope</h3><p>Talk through requirements, priorities, timeline and budget expectations.</p></div></article><article><span>03</span><div><h3>Agree next steps</h3><p>Move forward with a clear plan for the project discussions and site needs.</p></div></article></div></div>
      </section>

      <section className="builder-owner" id="about-builder">
        <div className="builder-container builder-owner__grid"><div className="builder-owner__mark"><span><HardHat size={32} /></span><Sparkles size={18} className="builder-owner__spark" /></div><div className="builder-owner__copy"><span className="builder-kicker">YOUR DIRECT CONTACT</span><h2>Meet <em>Deepak Sharma.</em></h2><p>Discuss your home construction or renovation plans directly with Deepak. Share your requirements and get in touch to take the first step.</p><strong className="builder-owner__name">Deepak Sharma <small>Owner · Sharmansh Builders</small></strong></div><div className="builder-contact-card"><h3>Let’s talk about your project</h3><a href="tel:+917007408621"><Phone size={17} /> +91 70074 08621</a><a href="mailto:deepak@plutonea.com">✉ <span>deepak@plutonea.com</span></a><address>Near STP Chauraha<br />Gomtinagar Extension<br />Lucknow – 226028, UP, India</address><a className="builder-contact-card__map" href="https://www.google.com/maps/search/?api=1&query=Near+STP+Chauraha+Gomtinagar+Extension+Lucknow+226028" target="_blank" rel="noreferrer">View location <ArrowRight size={15} /></a></div></div>
      </section>

      <section className="builder-enquiry" id="project-enquiry">
        <div className="builder-container builder-enquiry__grid"><div className="builder-enquiry__intro"><span className="builder-kicker">YOUR NEXT STEP</span><h2>Ready to talk about your <em>home?</em></h2><p>Send a short project note. Your email app will open with the details ready to send to Deepak Sharma.</p><div><Check size={17} /> No account required</div><div><Check size={17} /> Speak directly with the owner</div></div><form className="builder-enquiry-form" onSubmit={submitEnquiry}><label>Your name<input required autoComplete="name" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="Full name" /></label><label>Mobile number<input required type="tel" inputMode="tel" autoComplete="tel" pattern="[+0-9() -]{8,20}" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} placeholder="e.g. +91 98765 43210" /></label><label className="builder-enquiry-form__wide">What are you planning?<select value={form.project} onChange={event => setForm({ ...form, project: event.target.value })}><option>New home construction</option><option>Renovation or extension</option><option>Architecture and planning</option><option>Commercial construction</option><option>Other project</option></select></label><label className="builder-enquiry-form__wide">A few project details<textarea rows="4" value={form.details} onChange={event => setForm({ ...form, details: event.target.value })} placeholder="Location, plot size, requirements or questions" /></label><button className="builder-button builder-button--dark builder-enquiry-form__wide" type="submit">Prepare email enquiry <ArrowRight size={18} /></button>{notice && <p className="builder-enquiry-form__notice" role="status">{notice}</p>}</form></div>
      </section>
    </main>
  )
}
