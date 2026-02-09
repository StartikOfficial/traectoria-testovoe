import { useState } from 'react'
import type { Vehicle } from '@/types/vehicle'
import { baseVehicleSchema } from '@/schemas/vehicle'
import { z } from 'zod'

interface AddVehicleFormProps {
  onAdd: (vehicle: Omit<Vehicle, 'id'>) => void
}

export const AddVehicleForm = ({ onAdd }: AddVehicleFormProps) => {
  const [formData, setFormData] = useState({
    name: '',
    model: '',
    year: new Date().getFullYear(),
    color: '',
    price: 0,
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleChange = (field: keyof typeof formData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))

    // Validate single field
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

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault()
    try {
      const validatedData = baseVehicleSchema.parse(formData)
      onAdd(validatedData as Omit<Vehicle, 'id'>)
      setFormData({
        name: '',
        model: '',
        year: new Date().getFullYear(),
        color: '',
        price: 0,
      })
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

  return (
    <form onSubmit={handleSubmit} className="add-vehicle-form">
      <h3>Add New Vehicle</h3>
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="name">Make</label>
          <input
            id="name"
            placeholder="e.g. Toyota"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
          />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="model">Model</label>
          <input
            id="model"
            placeholder="e.g. Camry"
            value={formData.model}
            onChange={(e) => handleChange('model', e.target.value)}
          />
          {errors.model && <span className="error-text">{errors.model}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="year">Year</label>
          <input
            id="year"
            type="number"
            value={formData.year}
            onChange={(e) => handleChange('year', Number(e.target.value))}
          />
          {errors.year && <span className="error-text">{errors.year}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="color">Color</label>
          <input
            id="color"
            placeholder="e.g. Red"
            value={formData.color}
            onChange={(e) => handleChange('color', e.target.value)}
          />
          {errors.color && <span className="error-text">{errors.color}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="price">Price ($)</label>
          <input
            id="price"
            type="number"
            value={formData.price}
            onChange={(e) => handleChange('price', Number(e.target.value))}
          />
          {errors.price && <span className="error-text">{errors.price}</span>}
        </div>

        <button type="submit">Add Vehicle</button>
      </div>
    </form>
  )
}
