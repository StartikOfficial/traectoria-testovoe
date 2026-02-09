import { useState, memo } from 'react'
import type { Vehicle } from '@/types/vehicle'
import { baseVehicleSchema } from '@/schemas/vehicle'
import { z } from 'zod'

interface VehicleItemProps {
  vehicle: Vehicle
  onDelete: (id: number) => void
  onUpdate: (id: number, updates: Partial<Vehicle>) => void
}

export const VehicleItem = memo(({ vehicle, onDelete, onUpdate }: VehicleItemProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(vehicle.name)
  const [price, setPrice] = useState(vehicle.price)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateField = (field: 'name' | 'price', value: string | number) => {
    const fieldSchema = baseVehicleSchema.shape[field]
    const result = fieldSchema.safeParse(value)

    if (!result.success) {
      setErrors((prev) => ({ ...prev, [field]: result.error.issues[0].message }))
    } else {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setName(val)
    validateField('name', val)
  }

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value)
    setPrice(val)
    validateField('price', val)
  }

  const handleSave = () => {
    try {
      baseVehicleSchema.pick({ name: true, price: true }).parse({ name, price })
      onUpdate(vehicle.id, { name, price })
      setIsEditing(false)
      setErrors({})
    } catch (err) {
      if (err instanceof z.ZodError) {
        const formattedErrors: Record<string, string> = {}
        err.issues.forEach((issue) => {
          if (issue.path[0]) formattedErrors[issue.path[0].toString()] = issue.message
        })
        setErrors(formattedErrors)
      }
    }
  }

  const handleCancel = () => {
    setName(vehicle.name)
    setPrice(vehicle.price)
    setErrors({})
    setIsEditing(false)
  }

  return (
    <article className="vehicle-card">
      {isEditing ? (
        <fieldset className="edit-form">
          <legend className="sr-only">Edit Vehicle</legend>
          <div className="form-group">
            <label>Name</label>
            <input type="text" value={name} onChange={handleNameChange} placeholder="Name" />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>
          <div className="form-group">
            <label>Price</label>
            <input type="number" value={price} onChange={handlePriceChange} placeholder="Price" />
            {errors.price && <span className="error-text">{errors.price}</span>}
          </div>
          <footer className="card-actions">
            <button onClick={handleSave} className="btn-save">
              Save
            </button>
            <button onClick={handleCancel} className="btn-cancel">
              Cancel
            </button>
          </footer>
        </fieldset>
      ) : (
        <>
          <h3 title={`${vehicle.name} ${vehicle.model}`}>
            {vehicle.name} {vehicle.model}
          </h3>
          <p>
            <strong>Year:</strong> {vehicle.year}
          </p>
          <p title={`$${vehicle.price.toLocaleString()}`}>
            <strong>Price:</strong> ${vehicle.price.toLocaleString()}
          </p>
          <p title={vehicle.color}>
            <strong>Color:</strong> {vehicle.color}
          </p>
          <footer className="card-actions">
            <button onClick={() => setIsEditing(true)} className="btn-edit">
              Edit
            </button>
            <button onClick={() => onDelete(vehicle.id)} className="btn-delete">
              Delete
            </button>
          </footer>
        </>
      )}
    </article>
  )
})

VehicleItem.displayName = 'VehicleItem'
