import { useEffect, useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { endpoints, type AdminCatalogCategory, type AdminCatalogService, type City } from '../../plutonea/api'
import { ErrorBanner } from './CustomerPages'
export function AdminServiceCatalogPanel() {
  const [cities, setCities] = useState<City[]>([])
  const [cityId, setCityId] = useState('')
  const [categories, setCategories] = useState<AdminCatalogCategory[]>([])
  const [categoryId, setCategoryId] = useState('')
  const [services, setServices] = useState<AdminCatalogService[]>([])
  const [editingCategory, setEditingCategory] = useState<AdminCatalogCategory | null>(null)
  const [editingService, setEditingService] = useState<AdminCatalogService | null>(null)
  const [categoryName, setCategoryName] = useState('')
  const [categorySlug, setCategorySlug] = useState('')
  const [categoryIcon, setCategoryIcon] = useState('')
  const [categorySort, setCategorySort] = useState('1')
  const [categoryActive, setCategoryActive] = useState(true)
  const [serviceName, setServiceName] = useState('')
  const [serviceSlug, setServiceSlug] = useState('')
  const [serviceDescription, setServiceDescription] = useState('')
  const [serviceDuration, setServiceDuration] = useState('60')
  const [serviceCategoryId, setServiceCategoryId] = useState('')
  const [serviceActive, setServiceActive] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const refreshCategories = async (forCity = cityId) => {
    if (!forCity) { setCategories([]); setCategoryId(''); return }
    const rows = await endpoints.adminCatalogCategories(forCity)
    setCategories(rows || [])
    setCategoryId(current => rows?.some(row => row.id === current) ? current : rows?.[0]?.id || '')
  }
  const refreshServices = async (forCategory = categoryId) => {
    if (!forCategory) { setServices([]); return }
    setServices(await endpoints.adminCatalogServices(forCategory) || [])
  }
  useEffect(() => { void endpoints.cities().then(rows => { setCities(rows); if (rows.length) setCityId(current => current || rows[0].id) }).catch(e => setError((e as Error).message)) }, [])
  useEffect(() => { void refreshCategories().catch(e => setError((e as Error).message)) }, [cityId])
  useEffect(() => { setServiceCategoryId(categoryId); void refreshServices().catch(e => setError((e as Error).message)) }, [categoryId])

  const resetCategoryForm = () => { setEditingCategory(null); setCategoryName(''); setCategorySlug(''); setCategoryIcon(''); setCategorySort(String(categories.length + 1)); setCategoryActive(true) }
  const editCategory = (category: AdminCatalogCategory) => { setEditingCategory(category); setCategoryName(category.name); setCategorySlug(category.slug); setCategoryIcon(category.iconUrl || ''); setCategorySort(String(category.sortOrder)); setCategoryActive(category.isActive) }
  const saveCategory = async (event: FormEvent) => {
    event.preventDefault(); setError(''); setNotice(''); setBusy(true)
    const city = cities.find(row => row.id === cityId)
    const normalizedSlug = categorySlug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    try {
      if (editingCategory) await endpoints.updateCatalogCategory(editingCategory.id, { name: categoryName.trim(), slug: normalizedSlug, iconUrl: categoryIcon.trim() || null, sortOrder: Number(categorySort), isActive: categoryActive })
      else await endpoints.createCatalogCategory({ cityId, name: categoryName.trim(), slug: city?.slug === 'mumbai' ? normalizedSlug : `${normalizedSlug}-${city?.slug}`, iconUrl: categoryIcon.trim() || null, sortOrder: Number(categorySort) })
      await refreshCategories(); resetCategoryForm(); setNotice(editingCategory ? 'Category updated.' : 'Category added.')
    } catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  const saveService = async (event: FormEvent) => {
    event.preventDefault(); setError(''); setNotice(''); setBusy(true)
    const normalizedSlug = serviceSlug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const selectedCity = cities.find(city => city.id === cityId)
    const createServiceSlug = selectedCity?.slug === 'mumbai' ? normalizedSlug : `${normalizedSlug}-${selectedCity?.slug}`
    try {
      if (editingService) await endpoints.updateCatalogService(editingService.id, { categoryId: serviceCategoryId, name: serviceName.trim(), slug: normalizedSlug, description: serviceDescription.trim(), durationMins: Number(serviceDuration), isActive: serviceActive })
      else await endpoints.createCatalogService({ categoryId, name: serviceName.trim(), slug: createServiceSlug, description: serviceDescription.trim(), durationMins: Number(serviceDuration) })
      await refreshServices(); setEditingService(null); setServiceName(''); setServiceSlug(''); setServiceDescription(''); setServiceDuration('60'); setServiceActive(true); setNotice(editingService ? 'Main service updated.' : 'Main service added.')
    } catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  const deactivateCategory = async (category: AdminCatalogCategory) => {
    if (!window.confirm(`Deactivate “${category.name}”? It will remain in historical records and can be reactivated.`)) return
    setError(''); setNotice('')
    try { await endpoints.deleteCatalogCategory(category.id); await refreshCategories(); setNotice('Category deactivated.') } catch (e) { setError((e as Error).message) }
  }
  const deactivateService = async (service: AdminCatalogService) => {
    if (!window.confirm(`Deactivate “${service.name}”? Existing records will be preserved.`)) return
    setError(''); setNotice('')
    try { await endpoints.deleteCatalogService(service.id); await refreshServices(); setNotice('Main service deactivated.') } catch (e) { setError((e as Error).message) }
  }

  return <section className="panel-card dashboard-panel">
    <div className="panel-title-row"><div><span className="eyebrow">HOME SERVICE SETUP</span><h2>Service catalog</h2><p>Manage the categories applicants can choose and the main services within each category.</p></div><label>City<select value={cityId} onChange={event => setCityId(event.target.value)}>{cities.map(city => <option key={city.id} value={city.id}>{city.name}</option>)}</select></label></div>
    {error && <ErrorBanner message={error} />}{notice && <p className="success-note" role="status">{notice}</p>}
    <div className="catalog-admin-grid">
      <div className="catalog-admin-column"><div className="panel-title-row"><div><span className="eyebrow">MAIN CATEGORY</span><h3>Service categories</h3></div><button className="button button-outline" onClick={resetCategoryForm}><Plus size={15} /> Add category</button></div>
        <div className="catalog-admin-list">{categories.map(category => <article className={`catalog-admin-row ${category.id === categoryId ? 'catalog-admin-row-selected' : ''}`} key={category.id}><button className="catalog-admin-select" onClick={() => { setCategoryId(category.id); resetCategoryForm() }}><strong>{category.name}</strong><small>{category.slug}</small></button><span className={`status-pill ${category.isActive ? 'status-approved' : 'status-rejected'}`}>{category.isActive ? 'Active' : 'Inactive'}</span><button className="text-button" onClick={() => editCategory(category)}>Edit</button>{category.isActive && <button className="text-button danger-text" onClick={() => void deactivateCategory(category)}>Deactivate</button>}</article>)}{!categories.length && <p className="muted">No categories configured for this city.</p>}</div>
        <form className="stack-form catalog-admin-form" onSubmit={saveCategory}><h3>{editingCategory ? 'Edit category' : 'Add category'}</h3><label>Category name<input value={categoryName} onChange={event => { setCategoryName(event.target.value); if (!editingCategory) setCategorySlug(event.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) }} required maxLength={100} /></label><label>Slug<input value={categorySlug} onChange={event => setCategorySlug(event.target.value)} required maxLength={100} /><small>Must be unique across cities. New categories automatically include the city slug.</small></label><label>Icon URL (optional)<input value={categoryIcon} onChange={event => setCategoryIcon(event.target.value)} maxLength={500} /></label><label>Display order<input type="number" min="0" value={categorySort} onChange={event => setCategorySort(event.target.value)} required /></label>{editingCategory && <label className="catalog-active-toggle"><input type="checkbox" checked={categoryActive} onChange={event => setCategoryActive(event.target.checked)} /> Category is active</label>}<div className="partner-application-actions"><button type="button" className="button button-outline" onClick={resetCategoryForm}>Clear</button><button className="button button-dark" disabled={busy || !cityId}>{busy ? 'Saving…' : editingCategory ? 'Save category' : 'Add category'}</button></div></form>
      </div>
      <div className="catalog-admin-column"><div className="panel-title-row"><div><span className="eyebrow">MAIN SERVICE</span><h3>{categories.find(item => item.id === categoryId)?.name || 'Choose a category'}</h3><p>Main services shown to applicants in the selected category.</p></div><button className="button button-outline" onClick={() => { setEditingService(null); setServiceCategoryId(categoryId); setServiceName(''); setServiceSlug(''); setServiceDescription(''); setServiceDuration('60'); setServiceActive(true) }} disabled={!categoryId}><Plus size={15} /> Add service</button></div>
        <div className="catalog-admin-list">{services.map(service => <article className="catalog-admin-row" key={service.id}><button className="catalog-admin-select" onClick={() => { setEditingService(service); setServiceCategoryId(service.categoryId); setServiceName(service.name); setServiceSlug(service.slug); setServiceDescription(service.description); setServiceDuration(String(service.durationMins)); setServiceActive(service.isActive) }}><strong>{service.name}</strong><small>{service.slug} · {service.durationMins} min</small></button><span className={`status-pill ${service.isActive ? 'status-approved' : 'status-rejected'}`}>{service.isActive ? 'Active' : 'Inactive'}</span><button className="text-button" onClick={() => { setEditingService(service); setServiceCategoryId(service.categoryId); setServiceName(service.name); setServiceSlug(service.slug); setServiceDescription(service.description); setServiceDuration(String(service.durationMins)); setServiceActive(service.isActive) }}>Edit</button>{service.isActive && <button className="text-button danger-text" onClick={() => void deactivateService(service)}>Deactivate</button>}</article>)}{!services.length && <p className="muted">No main services exist in this category yet. Add one below.</p>}</div>
        <form className="stack-form catalog-admin-form" onSubmit={saveService}><h3>{editingService ? 'Edit main service' : 'Add main service'}</h3><label>Service category<select value={serviceCategoryId || categoryId} onChange={event => setServiceCategoryId(event.target.value)} required>{categories.filter(category => category.isActive).map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label>Main service name<input value={serviceName} onChange={event => { setServiceName(event.target.value); if (!editingService) setServiceSlug(event.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) }} required maxLength={150} placeholder="e.g. Women Haircut and Styling" /></label><label>Slug<input value={serviceSlug} onChange={event => setServiceSlug(event.target.value)} required maxLength={150} /><small>Must be unique across the catalog.</small></label><label>Description<textarea value={serviceDescription} onChange={event => setServiceDescription(event.target.value)} maxLength={2000} rows={3} /></label><label>Default duration (minutes)<input type="number" min="1" value={serviceDuration} onChange={event => setServiceDuration(event.target.value)} required /></label>{editingService && <label className="catalog-active-toggle"><input type="checkbox" checked={serviceActive} onChange={event => setServiceActive(event.target.checked)} /> Main service is active</label>}<div className="partner-application-actions"><button type="button" className="button button-outline" onClick={() => { setEditingService(null); setServiceName(''); setServiceSlug(''); setServiceDescription(''); setServiceDuration('60'); setServiceActive(true); setServiceCategoryId(categoryId) }}>Clear</button><button className="button button-dark" disabled={busy || !categoryId}>{busy ? 'Saving…' : editingService ? 'Save main service' : 'Add main service'}</button></div></form>
      </div>
    </div>
  </section>
}
