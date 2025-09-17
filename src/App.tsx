import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { SupabaseBanner } from './components/SupabaseBanner';
import { ProtectedRoute } from './components/ProtectedRoute';
import { IniciarSesion } from './pages/Auth/IniciarSesion';
import { Recuperar } from './pages/Auth/Recuperar';
import { Restablecer } from './pages/Auth/Restablecer';
import { CrearCuenta } from './pages/Auth/CrearCuenta';
import { Tablero } from './pages/Tablero';
import { Planilla } from './pages/Planilla';
import { Contabilidad } from './pages/Contabilidad';
import { Administracion } from './pages/Administracion';
import { EmpleadosPage } from './pages/importar/Empleados';
import { PlanillaPage } from './pages/importar/Planilla';
import { ContabilidadPage } from './pages/importar/Contabilidad';
import { Periodos } from './pages/payroll/Periodos';
import { Codigos } from './pages/payroll/Codigos';
import { Calcular } from './pages/payroll/Calcular';

function App() {
  return (
    <AuthProvider>
      <Router>
        <SupabaseBanner />
        <div className="min-h-screen bg-sand">
          <Routes>
            {/* Rutas públicas */}
            <Route path="/auth/iniciar-sesion" element={<IniciarSesion />} />
            <Route path="/auth/crear-cuenta" element={<CrearCuenta />} />
            <Route path="/auth/recuperar" element={<Recuperar />} />
            <Route path="/auth/restablecer" element={<Restablecer />} />
            
            {/* Rutas protegidas */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Tablero />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payroll"
              element={
                <ProtectedRoute>
                  <Navigate to="/payroll/periodos" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payroll/periodos"
              element={
                <ProtectedRoute>
                  <Periodos />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payroll/codigos"
              element={
                <ProtectedRoute>
                  <Codigos />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payroll/calcular"
              element={
                <ProtectedRoute>
                  <Calcular />
                </ProtectedRoute>
              }
            />
            <Route
              path="/gl"
              element={
                <ProtectedRoute>
                  <Contabilidad />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <Administracion />
                </ProtectedRoute>
              }
            />
            <Route
              path="/importar/empleados"
              element={
                <ProtectedRoute>
                  <EmpleadosPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/importar/planilla"
              element={
                <ProtectedRoute>
                  <PlanillaPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/importar/contabilidad"
              element={
                <ProtectedRoute>
                  <ContabilidadPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/importar"
              element={<Navigate to="/importar/empleados" replace />}
            />
            
            {/* Redirección por defecto */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;