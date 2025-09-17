import { useState } from 'react';
import { ChevronDown, MapPin } from 'lucide-react';
import { useAuthOrg } from '../context/AuthOrgContext';

export const SucursalSwitcher = () => {
  const { sucursales, sucursalSeleccionada, setSucursalSeleccionada } = useAuthOrg();
  const [isOpen, setIsOpen] = useState(false);

  if (sucursales.length === 0) {
    return (
      <div className="flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-700 rounded-2xl border border-red-200">
        <MapPin size={16} />
        <span className="text-sm">No tienes sucursales asignadas</span>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-4 py-2 bg-white border border-sand rounded-2xl hover:bg-off transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
      >
        <MapPin size={16} className="text-slate7g" />
        <span className="text-bean font-medium">
          {sucursalSeleccionada?.nombre || 'Seleccionar sucursal'}
        </span>
        <ChevronDown 
          size={16} 
          className={`text-slate7g transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>

      {isOpen && (
        <>
          {/* Overlay para cerrar el dropdown */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown menu */}
          <div className="absolute right-0 mt-2 w-56 bg-white border border-sand rounded-2xl shadow-lg z-20">
            <div className="py-2">
              {sucursales.map((sucursal) => (
                <button
                  key={sucursal.id}
                  onClick={() => {
                    setSucursalSeleccionada(sucursal);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 hover:bg-off transition-colors duration-200 flex items-center space-x-2 ${
                    sucursalSeleccionada?.id === sucursal.id
                      ? 'bg-accent text-white'
                      : 'text-bean'
                  }`}
                >
                  <MapPin size={14} />
                  <span>{sucursal.nombre}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};