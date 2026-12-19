import { createContext, useContext } from 'react'
import type { City, PlaceSearchResult } from './api'

export type LocationState = {
  city: City | null
  setCity: (city: City | null) => void
  locationLabel: string
  setLocationLabel: (value: string) => void
  selectedPlace: PlaceSearchResult | null
  setSelectedPlace: (place: PlaceSearchResult | null) => void
}

export const LocationContext = createContext<LocationState | null>(null)

export function useLocationState() {
  const value = useContext(LocationContext)
  if (!value) throw new Error('Location state missing')
  return value
}
