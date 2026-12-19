import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, CalendarDays, Check, CreditCard, MapPin, Plus, ShieldCheck, ShoppingBag, Sparkles, UserRound, X } from 'lucide-react'
import { endpoints, type Booking, type Category, type PartnerApplication, type PartnerListing, type ServiceSummary } from '../../plutonea/api'
import { useAuth } from '../../plutonea/state'
import { useLocationState } from '../../plutonea/context'
import { RequireUser } from '../../plutonea/RequireUser'
import { ErrorBanner, LoadingCard, PromiseItem, SectionHeading } from './CustomerPages'
const money=(amount:number)=>`₹${Math.round(amount).toLocaleString('en-IN')}`
export function PartnerPage() {
  const { user } = useAuth(); const { city } = useLocationState(); const [application, setApplication] = useState<PartnerApplication | null>(null); const [editingApplication, setEditingApplication] = useState<PartnerApplication | null>(null); const [hasServiceAddress, setHasServiceAddress] = useState<boolean | null>(null); const [listings, setListings] = useState<PartnerListing[]>([]); const [jobs, setJobs] = useState<Booking[]>([]); const [available, setAvailable] = useState(true); const [categories, setCategories] = useState<Category[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [editing, setEditing] = useState<PartnerListing | null>(null)
  const reload = async () => { setLoading(true); setError(''); try { if (user?.role === 'Professional') { const [posts, assigned, currentApplication] = await Promise.all([endpoints.myListings(), endpoints.partnerJobs(), endpoints.myApplication()]); setListings(posts); setJobs(assigned); setApplication(currentApplication) } else if (user?.role === 'Customer') setApplication(await endpoints.myApplication()) } catch (e) { setError((e as Error).message) } finally { setLoading(false) } }
  useEffect(() => {
    void reload()
    setHasServiceAddress(null)
    void endpoints.profileCompletion().then(profile => setHasServiceAddress(profile.hasAddress)).catch(e => { setHasServiceAddress(false); setError((e as Error).message) })
    void endpoints.cities().then(cities => { const selected = cities.find(c => c.id === city?.id) || cities.find(c => c.slug === 'mumbai') || cities[0]; return selected ? endpoints.categories(selected.slug) : [] }).then(setCategories).catch(e => setError((e as Error).message))
  }, [user?.id, city?.id])
  if (!user) return <RequireUser>{null}</RequireUser>
  if (user.role !== 'Professional') return <RequireUser roles={['Customer']}><div className="page-container partner-pending"><SectionHeading eyebrow="PARTNER ONBOARDING" title="Build your business with Plutonea." subtitle="Share your service with local customers. Our team reviews partner accounts before publishing." />
    {error && <ErrorBanner message={error} />}{loading ? <LoadingCard /> : application ? <><div className="application-status-card"><span className={`status-orb status-${application.status.toLowerCase()}`}><ShieldCheck /></span><div><span className="eyebrow">APPLICATION STATUS</span><h2>{application.status === 'Approved' ? 'You’re approved.' : application.status === 'Rejected' ? 'A little more information is needed.' : 'Your application is with our team.'}</h2><p>{application.reviewNote || (application.status === 'Approved' ? 'You can now create service listings for admin review.' : 'We’ll review your details and update this page when there’s news.')}</p>{application.status !== 'Rejected' && <PartnerApplicationSummary application={application} />}</div><span className={`status-pill status-${application.status.toLowerCase()}`}>{application.status}</span>{(application.status === 'Submitted' || application.status === 'UnderReview') && <button className="button button-outline" onClick={() => setEditingApplication(application)}>Edit application</button>}{application.status === 'Rejected' && <button className="button button-dark" onClick={() => setApplication(null)}>Update and resubmit <ArrowRight size={16} /></button>}{application.status === 'Approved' && <button className="button button-dark" onClick={() => window.location.reload()}>Open partner dashboard <ArrowRight size={16} /></button>}</div>{editingApplication && <PartnerSignupCard key={editingApplication.id} categories={categories} onSubmitted={async () => { setEditingApplication(null); await reload() }} hasServiceAddress={hasServiceAddress === true} prerequisiteLoading={hasServiceAddress === null} existingApplication={editingApplication} onCancel={() => setEditingApplication(null)} />}</> : <PartnerSignupCard categories={categories} onSubmitted={reload} hasServiceAddress={hasServiceAddress === true} prerequisiteLoading={hasServiceAddress === null} />}
    <div className="partner-benefits"><PromiseItem icon={<UserRound />} title="Reach nearby customers" text="Show approved services to people in your service city." /><PromiseItem icon={<CreditCard />} title="Manage your listings" text="Update descriptions, pricing and availability." /><PromiseItem icon={<ShieldCheck />} title="Work with trust" text="Every listing is reviewed before it goes live." /></div></div></RequireUser>
  const applicationApproved = application?.status === 'Approved'
  const approvedCategoryIds = applicationApproved ? readApplicationCategoryIds(application) : []
  const listingCategories = categories.filter(category => approvedCategoryIds.includes(category.id))
  const openListingEditor = () => {
    if (!listingCategories.length) {
      setError('No active category matches your approved partner profile. Please request a service category change and wait for admin approval.')
      return
    }
    const category = listingCategories[0]
    setEditing({ id: '', partnerUserId: '', partnerName: '', partnerEmail: '', categoryId: category.id, categoryName: category.name, title: '', description: '', price: 0, strikePrice: 0, durationMins: 60, status: 'Pending', createdAt: '' })
  }
  return <RequireUser roles={['Professional']}><div className="page-container dashboard-page partner-dashboard"><div className="dashboard-top"><SectionHeading eyebrow="PARTNER STUDIO" title={`Good to have you, ${user.fullName.split(' ')[0]}.`} subtitle="Manage your service listings and assigned jobs." /><button className="button button-dark" onClick={openListingEditor} disabled={!applicationApproved}><Plus size={16} /> Post a service</button></div>{error && <ErrorBanner message={error} />}{application && <div className="application-status-card"><span className={`status-orb status-${application.status.toLowerCase()}`}><ShieldCheck /></span><div><span className="eyebrow">{application.status === 'Approved' ? 'APPROVED SERVICE PROFILE' : 'PARTNER PROFILE · STATUS'}</span><h2>{application.status === 'Approved' ? 'Your service profile is approved.' : application.status === 'Rejected' ? 'Update your service profile and resubmit.' : 'Service profile changes are under review.'}</h2><p>{application.status === 'Approved' ? 'You can post service ads. If you change your main category or service, the new selection must be approved before you can post again.' : application.status === 'Rejected' ? (application.reviewNote || 'The admin requested changes. Update your service details and submit them again for review.') : 'New Home Service ads are paused until an admin approves your updated category and service.'}</p><PartnerApplicationSummary application={application} /></div><span className={`status-pill status-${application.status.toLowerCase()}`}>{application.status}</span>{application.status === 'Approved' && <button className="button button-outline" onClick={() => setEditingApplication(application)}>Request service change</button>}{(application.status === 'Submitted' || application.status === 'UnderReview' || application.status === 'Rejected') && <button className="button button-outline" onClick={() => setEditingApplication(application)}>{application.status === 'Rejected' ? 'Update and resubmit' : 'Edit pending changes'}</button>}</div>}{editingApplication && <PartnerSignupCard key={editingApplication.id} categories={categories} onSubmitted={async () => { setEditingApplication(null); await reload() }} hasServiceAddress={hasServiceAddress === true} prerequisiteLoading={hasServiceAddress === null} existingApplication={editingApplication} onCancel={() => setEditingApplication(null)} />}<div className="dashboard-stats"><Stat label="Service listings" value={`${listings.length}`} icon={<ShoppingBag />} /><Stat label="Live services" value={`${listings.filter(x => x.status === 'Approved').length}`} icon={<BadgeCheck />} /><Stat label="Assigned jobs" value={`${jobs.length}`} icon={<CalendarDays />} /></div><div className="panel-card dashboard-panel"><div className="panel-title-row"><div><span className="eyebrow">YOUR SERVICES</span><h2>Listings</h2></div><button className="button button-outline" onClick={openListingEditor} disabled={!applicationApproved}><Plus size={15} /> New listing</button></div>{!applicationApproved && <p className="profile-completion-note"><strong>Service ads are paused</strong><span>Wait for admin approval of your service profile changes before creating another listing.</span></p>}{loading ? <LoadingCard /> : listings.length ? <div className="table-wrap"><table><thead><tr><th>Service</th><th>Category</th><th>Price</th><th>Status</th><th>Admin note</th><th /></tr></thead><tbody>{listings.map(x => <tr key={x.id}><td><strong>{x.title}</strong><small>{x.description.slice(0, 72)}{x.description.length > 72 ? '…' : ''}</small></td><td>{x.categoryName}</td><td>{money(x.price)}</td><td><span className={`status-pill status-${x.status.toLowerCase()}`}>{x.status}</span></td><td>{x.reviewNote || '—'}</td><td>{applicationApproved && x.status !== 'Approved' && <button className="small-action" onClick={() => setEditing(x)}>Edit</button>}</td></tr>)}</tbody></table></div> : <div className="empty-inline"><ShoppingBag /><p>No listings yet. Post your first service.</p></div>}</div>
    <div className="panel-card dashboard-panel"><div className="panel-title-row"><div><span className="eyebrow">CUSTOMER APPOINTMENTS</span><h2>Assigned jobs</h2></div><span className="status-pill status-approved">{available ? 'Available' : 'Unavailable'}</span><button className="text-button" onClick={async () => { await endpoints.setPartnerAvailability(!available); setAvailable(!available) }}>Set {available ? 'unavailable' : 'available'}</button></div>{jobs.length ? jobs.map(job => <div className="job-row" key={job.id}><div><strong>{job.items?.map(i => i.serviceName).join(', ') || 'Service booking'}</strong><small>{job.bookingNo} · {new Date(job.scheduledAt).toLocaleString()}</small></div><span className={`status-pill status-${job.status.toLowerCase()}`}>{job.status}</span><JobAction job={job} onDone={reload} /></div>) : <div className="empty-inline"><CalendarDays /><p>No jobs assigned yet.</p></div>}</div>
  </div>{editing && <ListingEditor item={editing} categories={listingCategories} onClose={() => setEditing(null)} onSaved={async () => { setEditing(null); await reload() }} />}</RequireUser>
}

type PartnerApplicationSkill = { serviceId?: string; ServiceId?: string; serviceDescription?: string | null; ServiceDescription?: string | null }

function readApplicationSkills(application?: PartnerApplication | null): PartnerApplicationSkill[] {
  try { return application ? JSON.parse(application.skills) as PartnerApplicationSkill[] : [] } catch { return [] }
}

function readApplicationCategoryId(application?: PartnerApplication | null) {
  try { return (application ? JSON.parse(application.categoryIds) as string[] : [])[0] || '' } catch { return '' }
}

function readApplicationCategoryIds(application?: PartnerApplication | null): string[] {
  try {
    const ids = application ? JSON.parse(application.categoryIds) as unknown : []
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : []
  } catch { return [] }
}

export function PartnerApplicationSummary({ application }: { application: PartnerApplication }) {
  const skill = readApplicationSkills(application)[0]
  const otherService = skill?.serviceDescription || skill?.ServiceDescription
  return <><p className="partner-application-summary">{otherService ? <>Requested service: <strong>{otherService}</strong></> : 'Your selected service category and main service are saved in this application.'}</p>{application.applicantRemarks?.trim() && <div className="partner-applicant-remarks"><strong>Applicant remarks</strong><p>{application.applicantRemarks}</p></div>}{application.reviewNote && <p className="review-note"><strong>{application.status === 'Approved' ? 'Admin suggestion' : 'Admin feedback'}:</strong> {application.reviewNote}</p>}</>
}

function PartnerSignupCard({ categories, onSubmitted, hasServiceAddress, prerequisiteLoading, existingApplication, onCancel }: { categories: Category[]; onSubmitted: () => Promise<void>; hasServiceAddress: boolean; prerequisiteLoading: boolean; existingApplication?: PartnerApplication; onCancel?: () => void }) {
  const savedSkill = readApplicationSkills(existingApplication)[0]
  const savedServiceId = savedSkill?.serviceId || savedSkill?.ServiceId || ''
  const [categoryId, setCategoryId] = useState(() => readApplicationCategoryId(existingApplication))
  const [serviceId, setServiceId] = useState(savedServiceId)
  const [services, setServices] = useState<ServiceSummary[]>([])
  const [servicesLoading, setServicesLoading] = useState(false)
  const [otherServiceDescription, setOtherServiceDescription] = useState(savedSkill?.serviceDescription || savedSkill?.ServiceDescription || '')
  const [applicantRemarks, setApplicantRemarks] = useState(existingApplication?.applicantRemarks || '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!categories.length) { setCategoryId(''); return }
    if (!categoryId || !categories.some(category => category.id === categoryId)) setCategoryId(categories[0].id)
  }, [categories, categoryId])

  useEffect(() => {
    let alive = true
    const selected = categories.find(category => category.id === categoryId)
    setServices([]); setServiceId(''); setError('')
    if (!selected) return () => { alive = false }
    setServicesLoading(true)
    void endpoints.services(selected.slug).then(rows => {
      if (!alive) return
      setServices(rows || [])
      setServiceId(rows?.some(service => service.id === savedServiceId) ? savedServiceId : rows?.[0]?.id || '')
      if (!rows?.length) setError('No active services are available in this category yet. Choose another category or try again later.')
    }).catch(reason => { if (alive) setError((reason as Error).message) })
      .finally(() => { if (alive) setServicesLoading(false) })
    return () => { alive = false }
  }, [categoryId, categories, savedServiceId])

  const isOtherCategory = categories.find(category => category.id === categoryId)?.slug.startsWith('other-home-services') === true

  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError('')
    if (!hasServiceAddress) { setError('Add a Home Service address to your profile before submitting this application.'); return }
    if (!categoryId || !serviceId) { setError('Choose a service category and an active service.'); return }
    if (isOtherCategory && otherServiceDescription.trim().length < 8) { setError('Describe the home service you provide in at least 8 characters.'); return }
    setBusy(true)
    try {
      if (existingApplication) await endpoints.updatePartnerApplication(existingApplication.id, [categoryId], serviceId, isOtherCategory ? otherServiceDescription.trim() : undefined, applicantRemarks.trim() || undefined)
      else await endpoints.submitPartnerApplication([categoryId], serviceId, isOtherCategory ? otherServiceDescription.trim() : undefined, applicantRemarks.trim() || undefined)
      await onSubmitted()
    }
    catch (reason) { setError((reason as Error).message) }
    finally { setBusy(false) }
  }

  return <section className="partner-apply-card">
    <div className="partner-apply-illustration"><Sparkles size={30} /><span>Good work<br />gets noticed.</span><small>Partner with Plutonea</small></div>
    <div className="partner-apply-content"><span className="eyebrow">SERVICE PARTNER APPLICATION</span><h2>{existingApplication ? 'Update your application' : 'Tell us what service you provide.'}</h2><p>{existingApplication ? 'You can change the selected category or service while the application is awaiting approval. Saving your changes returns it to the review queue.' : 'Choose your main category and service. Our team will review your application before you can publish service listings.'}</p>
      <div className="partner-application-steps"><div className="partner-step-done"><Check size={15} /><span>Your account profile</span></div><div className={hasServiceAddress ? 'partner-step-done' : 'partner-step-needed'}>{hasServiceAddress ? <Check size={15} /> : <MapPin size={15} />}<span>Home Service address {hasServiceAddress ? 'added' : 'required'}</span>{!hasServiceAddress && <Link to="/profile">Add address</Link>}</div></div>
      {prerequisiteLoading && <p className="profile-help-text">Checking your profile and service address…</p>}
      <form className="partner-application-form" onSubmit={submit}>
        <label htmlFor="partner-category">Service category<select id="partner-category" value={categoryId} onChange={event => setCategoryId(event.target.value)} required disabled={!categories.length}><option value="">{categories.length ? 'Choose a category' : 'No categories available'}</option>{categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label htmlFor="partner-service">Your main service<select id="partner-service" value={serviceId} onChange={event => setServiceId(event.target.value)} required disabled={!categoryId || servicesLoading || !services.length}><option value="">{servicesLoading ? 'Loading services…' : services.length ? 'Choose a service' : 'No services available'}</option>{services.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        {isOtherCategory && <label className="partner-other-description" htmlFor="partner-other-service">Describe your home service<textarea id="partner-other-service" value={otherServiceDescription} onChange={event => setOtherServiceDescription(event.target.value)} minLength={8} maxLength={300} required rows={3} placeholder="What service do you provide? Include the main work you do." /></label>}
        <label className="partner-application-remarks" htmlFor="partner-remarks">Remarks for the review team <span className="optional-label">Optional</span><textarea id="partner-remarks" value={applicantRemarks} onChange={event => setApplicantRemarks(event.target.value)} maxLength={1000} rows={4} placeholder="Add context that may help us review your application, such as your experience, service coverage, or any special details." /><small>{applicantRemarks.length}/1000 characters</small></label>
        <p className="partner-form-hint">{servicesLoading ? 'Loading available services for this category.' : isOtherCategory ? 'Your description helps the team review this service correctly.' : 'You can add more services after your partner account is approved.'}</p>
        {error && <ErrorBanner message={error} />}
        <div className="partner-application-actions">{onCancel && <button className="button button-outline" type="button" onClick={onCancel} disabled={busy}>Cancel</button>}<button className="button button-dark" type="submit" disabled={busy || prerequisiteLoading || !hasServiceAddress || !serviceId || servicesLoading}>{busy ? 'Saving…' : existingApplication ? 'Save application changes' : 'Submit for review'} <ArrowRight size={16} /></button></div>
      </form>
    </div>
  </section>
}

function ListingEditor({ item, categories, onClose, onSaved }: { item: PartnerListing; categories: Category[]; onClose: () => void; onSaved: () => Promise<void> }) {
  const [categoryId, setCategoryId] = useState(item.categoryId || categories[0]?.id || ''); const [title, setTitle] = useState(item.title); const [description, setDescription] = useState(item.description); const [imageUrl, setImageUrl] = useState(item.imageUrl || ''); const [price, setPrice] = useState(String(item.price || '')); const [strikePrice, setStrikePrice] = useState(String(item.strikePrice || item.price || '')); const [duration, setDuration] = useState(String(item.durationMins || 60)); const [busy, setBusy] = useState(false); const [error, setError] = useState('')
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setError('')
    const offer = Number(price), list = strikePrice.trim() ? Number(strikePrice) : offer
    if (!Number.isFinite(offer) || offer <= 0) { setError('Enter an offer price greater than ₹0.'); return }
    if (!Number.isFinite(list) || list < offer) { setError('List price must be equal to or higher than the offer price.'); return }
    if (!categories.some(category => category.id === categoryId)) { setError('Choose a category from your approved partner profile.'); return }
    setBusy(true)
    const body = { categoryId, title, description, imageUrl: imageUrl || null, price: offer, strikePrice: list, durationMins: Number(duration) }
    try { if (item.id) await endpoints.updateListing(item.id, body); else await endpoints.createListing(body); await onSaved() } catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  const selectedCategory = categories.find(category => category.id === categoryId)
  return <div className="modal-scrim"><section className="modal-card form-modal"><div className="modal-heading"><div><span className="eyebrow">PARTNER LISTING</span><h2>{item.id ? 'Edit your service' : 'Post a service'}</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close listing form"><X /></button></div><p className="modal-subtitle">Choose a service in your approved category. Your listing goes live after an admin review.</p><form className="stack-form" onSubmit={submit}><label>Approved service category{categories.length === 1 ? <input value={selectedCategory?.name || ''} readOnly aria-label="Approved service category" /> : <select value={categoryId} onChange={e => setCategoryId(e.target.value)} required>{categories.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>}</label><label>Service title<input value={title} onChange={e => setTitle(e.target.value)} maxLength={150} required placeholder="e.g. Split AC deep clean" /></label><label>Description<textarea value={description} onChange={e => setDescription(e.target.value)} maxLength={2000} required rows={3} placeholder="Explain the service and what is included." /></label><label>Image URL (optional)<input type="url" value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="https://…" /></label><div className="form-inline"><label>Offer price (₹)<input type="number" min="1" step="1" value={price} onChange={e => setPrice(e.target.value)} required /></label><label>List price (₹)<input type="number" min={price || '1'} step="1" value={strikePrice} onChange={e => setStrikePrice(e.target.value)} placeholder={price || 'Optional'} /><small>Optional. If omitted, it will match the offer price.</small></label></div><label>Approximate duration (minutes)<input type="number" min="15" max="1440" step="15" value={duration} onChange={e => setDuration(e.target.value)} required /></label>{error && <ErrorBanner message={error} />}<button className="button button-dark button-full" disabled={busy || !categories.length}>{busy ? 'Submitting…' : item.id ? 'Save changes for review' : 'Submit listing for review'} <ArrowRight size={16} /></button></form></section></div>
}

export function Stat({ label, value, icon }: { label: string; value: string; icon: ReactNode }) { return <div className="stat-card"><span>{icon}</span><div><strong>{value}</strong><small>{label}</small></div></div> }

function JobAction({ job, onDone }: { job: Booking; onDone: () => Promise<void> }) {
  const next = job.status === 'Assigned' ? 'accept' : job.status === 'Confirmed' ? 'enroute' : job.status === 'EnRoute' ? 'start' : job.status === 'InProgress' ? 'complete' : null
  if (!next) return null
  return <button className="button button-outline button-small" onClick={async () => { await endpoints.updatePartnerJob(job.id, next); await onDone() }}>{next === 'start' ? 'Start service' : next === 'enroute' ? 'On my way' : next === 'complete' ? 'Complete job' : 'Accept job'} <ArrowRight size={14} /></button>
}
