import { useState, useMemo, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchVehicles } from '@/api/vehicles'
import { VehicleItem } from '@/components/VehicleItem'
import { AddVehicleForm } from '@/components/AddVehicleForm'
import { VehicleMap } from '@/components/VehicleMap'
import type { Vehicle } from '@/types/vehicle'
import sortingIcon from '@/assets/sorting-desc.svg'
import './App.css'

type SortKey = 'year' | 'price'
type SortDirection = 'asc' | 'desc' | 'none'

interface SortConfig {
  key: SortKey | null
  direction: SortDirection
}

function App() {
  const {
    data: initialData,
    isFetching,
    error,
  } = useQuery({
    queryKey: ['vehicles'],
    queryFn: fetchVehicles,
  })

  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [notification, setNotification] = useState<string | null>(null)
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'none' })

  useEffect(() => {
    if (initialData && vehicles.length === 0) {
      setTimeout(() => {
        setVehicles(initialData)
      }, 0)
    }
  }, [initialData, vehicles.length])

  const sortedVehicles = useMemo(() => {
    if (!sortConfig.key || sortConfig.direction === 'none') {
      return vehicles
    }
    return [...vehicles].sort((a, b) => {
      const aValue = a[sortConfig.key!]
      const bValue = b[sortConfig.key!]
      if (sortConfig.direction === 'asc') return aValue - bValue
      return bValue - aValue
    })
  }, [vehicles, sortConfig])

  const handleSort = (key: SortKey) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        if (prev.direction === 'asc') return { key, direction: 'desc' }
        if (prev.direction === 'desc') return { key: null, direction: 'none' }
      }
      return { key, direction: 'asc' }
    })
  }

  const getSortIcon = (key: SortKey) => {
    if (sortConfig.key !== key) return null
    return (
      <img
        src={sortingIcon}
        alt="sort"
        className={`sort-icon ${sortConfig.direction === 'asc' ? 'asc' : ''}`}
      />
    )
  }

  const handleAdd = (newVehicle: Omit<Vehicle, 'id'>) => {
    const vehicleWithId = { ...newVehicle, id: Date.now() }
    setVehicles((prev) => [...prev, vehicleWithId])
    setNotification('new vehicle added')
    window.setTimeout(() => setNotification(null), 3000)
  }

  const handleDelete = (id: number) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id))
  }

  const handleUpdate = (id: number, updates: Partial<Vehicle>) => {
    setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, ...updates } : v)))
  }

  return (
    <main className="app-container">
      <h1>Vehicle Tracker</h1>

      {/* transient notification */}
      {notification && (
        <div className="notification" role="status" aria-live="polite">
          {notification}
        </div>
      )}

      <VehicleMap vehicles={vehicles} />

      {error && !isFetching && <div className="error-text">Error: {error.message}</div>}
      {!error && isFetching && (
        <div className="loading-dots" aria-live="polite" aria-atomic="true">
          <span className="loading-text">Loading</span>
          <span className="dot dot1" aria-hidden="true">
            .
          </span>
          <span className="dot dot2" aria-hidden="true">
            .
          </span>
          <span className="dot dot3" aria-hidden="true">
            .
          </span>
        </div>
      )}

      {!error && !isFetching && (
        <div className="main-content">
          <aside className="sidebar">
            <AddVehicleForm onAdd={handleAdd} />
          </aside>

          <section className="list-section">
            <nav className="controls">
              <span>Sort by: </span>
              <button
                onClick={() => handleSort('year')}
                className={sortConfig.key === 'year' ? 'active' : ''}
              >
                Year
                {getSortIcon('year')}
              </button>
              <button
                onClick={() => handleSort('price')}
                className={sortConfig.key === 'price' ? 'active' : ''}
              >
                Price
                {getSortIcon('price')}
              </button>
            </nav>

            <div className="vehicle-grid">
              {sortedVehicles.map((vehicle) => (
                <VehicleItem
                  key={vehicle.id}
                  vehicle={vehicle}
                  onDelete={handleDelete}
                  onUpdate={handleUpdate}
                />
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  )
}

export default App
