import { Home, Users, Calculator, Settings, Upload } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const menuItems = [
  {
    to: '/',
    icon: Home,
    label: 'Tablero',
  },
  {
    to: '/payroll',
    icon: Users,
    label: 'Planilla',
    children: [
      {
        to: '/payroll/periodos',
        label: 'Períodos',
      },
      {
        to: '/payroll/codigos',
        label: 'Códigos',
      },
    ],
  },
  {
    to: '/gl',
    icon: Calculator,
    label: 'Contabilidad',
  },
  {
    to: '/importar',
    icon: Upload,
    label: 'Importar',
    children: [
      {
        to: '/importar/empleados',
        label: 'Empleados',
      },
      {
        to: '/importar/planilla',
        label: 'Planilla y Marcaciones',
      },
      {
        to: '/importar/contabilidad',
        label: 'Contabilidad',
      },
    ],
  },
  {
    to: '/admin',
    icon: Settings,
    label: 'Administración',
  },
];

export const Sidebar = () => {
  return (
    <aside className="bg-white w-64 shadow-sm border-r border-sand">
      <nav className="p-6 space-y-2">
        {menuItems.map((item) => (
          <div key={item.to}>
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 ${
                  isActive
                    ? 'bg-accent text-white shadow-md'
                    : 'text-slate7g hover:text-bean hover:bg-off'
                }`
              }
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </NavLink>
            
            {item.children && (
              <div className="ml-6 mt-2 space-y-1">
                {item.children.map((child) => (
                  <NavLink
                    key={child.to}
                    to={child.to}
                    className={({ isActive }) =>
                      `block px-4 py-2 text-sm rounded-xl transition-all duration-200 ${
                        isActive
                          ? 'bg-accent/20 text-accent font-medium'
                          : 'text-slate7g hover:text-bean hover:bg-off'
                      }`
                    }
                  >
                    {child.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </aside>
  );
};