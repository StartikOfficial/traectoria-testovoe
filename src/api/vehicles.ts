import type { Vehicle } from '@/types/vehicle'

export const fetchVehicles = async (): Promise<Vehicle[]> => {
  const response = await fetch('https://task.tspb.su/test-task/vehicles')
  if (!response.ok) {
    throw new Error('Network response was not ok')
  }
  return response.json()
}
