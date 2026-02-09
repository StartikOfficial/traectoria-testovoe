import Map, { Marker, Popup, NavigationControl, FullscreenControl } from 'react-map-gl/maplibre'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useState } from 'react'
import type { Vehicle } from '@/types/vehicle'

interface VehicleMapProps {
  vehicles: Vehicle[]
}

const initialViewState = {
  latitude: 59.9375,
  longitude: 30.3086,
  zoom: 10,
}
const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty'

export const VehicleMap = ({ vehicles }: VehicleMapProps) => {
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null)

  return (
    <div className="map-container">
      <Map
        initialViewState={initialViewState}
        style={{ width: '100%', height: '100%' }}
        mapStyle={MAP_STYLE}
      >
        <NavigationControl position="top-right" />
        <FullscreenControl position="top-right" />
        {vehicles
          .filter((v) => v.latitude !== undefined && v.longitude !== undefined)
          .map((vehicle) => (
            <Marker
              key={vehicle.id}
              latitude={vehicle.latitude!}
              longitude={vehicle.longitude!}
              anchor="bottom"
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onClick={(e: any) => {
                e.originalEvent.stopPropagation()
                setSelectedVehicle(vehicle)
              }}
            >
              <div style={{ cursor: 'pointer', fontSize: '24px' }}>📍</div>
            </Marker>
          ))}

        {selectedVehicle &&
          selectedVehicle.latitude !== undefined &&
          selectedVehicle.longitude !== undefined && (
            <Popup
              latitude={selectedVehicle.latitude}
              longitude={selectedVehicle.longitude}
              anchor="top"
              onClose={() => setSelectedVehicle(null)}
              closeButton={true}
              closeOnClick={false}
            >
              <div className="map-popup-content">
                <h3>
                  {selectedVehicle.name} {selectedVehicle.model}
                </h3>
                <p className="popup-year">{selectedVehicle.year}</p>
                <p className="popup-price">{selectedVehicle.price.toLocaleString('ru-RU')} $</p>
              </div>
            </Popup>
          )}
      </Map>
    </div>
  )
}
