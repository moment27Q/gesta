import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { InventoryProvider, useInventory } from '@/hooks/useInventory';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { Landing } from '@/pages/Landing';
import { Pricing } from '@/pages/Pricing';
import { Resources } from '@/pages/Resources';
import { Dashboard } from '@/pages/Dashboard';
import { Products } from '@/pages/Products';
import { Categories } from '@/pages/Categories';
import { Suppliers } from '@/pages/Suppliers';
import { Movements } from '@/pages/Movements';
import { Alerts } from '@/pages/Alerts';
import { Reports } from '@/pages/Reports';
import { MasterPlans } from '@/pages/MasterPlans';
import { InventoryAI } from '@/pages/InventoryAI';
import { AIWhatsapp } from '@/pages/AIWhatsapp';
import { Toaster } from '@/components/ui/sonner';

// Protected Route component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { state } = useInventory();
  
  if (!state.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

function MasterRoute({ children }: { children: React.ReactNode }) {
  const { state } = useInventory();

  if (!state.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (state.currentUser?.role !== 'master') {
    return <Navigate to="/app" replace />;
  }

  return <>{children}</>;
}

function PlanFeatureRoute({
  children,
  allowBasic = false,
  allowIntermedio = false,
  allowPremium = false,
}: {
  children: React.ReactNode;
  allowBasic?: boolean;
  allowIntermedio?: boolean;
  allowPremium?: boolean;
}) {
  const { state, getPlanByEmail } = useInventory();

  if (!state.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (state.currentUser?.role === 'master') {
    return <>{children}</>;
  }

  const assignedPlan = state.currentUser?.email
    ? getPlanByEmail(state.currentUser.email)?.plan
    : undefined;
  const effectivePlan = assignedPlan ?? 'BASICO';

  const allowed =
    (effectivePlan === 'BASICO' && allowBasic) ||
    (effectivePlan === 'INTERMEDIO' && allowIntermedio) ||
    (effectivePlan === 'PREMIUM' && allowPremium);

  if (!allowed) {
    return <Navigate to="/app" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/resources" element={<Resources />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/products"
        element={
          <ProtectedRoute>
            <Products />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/categories"
        element={
          <ProtectedRoute>
            <Categories />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/suppliers"
        element={
          <ProtectedRoute>
            <Suppliers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/movements"
        element={
          <ProtectedRoute>
            <Movements />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/alerts"
        element={
          <PlanFeatureRoute allowIntermedio allowPremium>
            <Alerts />
          </PlanFeatureRoute>
        }
      />
      <Route
        path="/app/reports"
        element={
          <PlanFeatureRoute allowIntermedio allowPremium>
            <Reports />
          </PlanFeatureRoute>
        }
      />
      <Route
        path="/app/ai"
        element={
          <PlanFeatureRoute allowIntermedio allowPremium>
            <InventoryAI />
          </PlanFeatureRoute>
        }
      />
      <Route
        path="/app/ai-whatsapp"
        element={
          <PlanFeatureRoute allowPremium>
            <AIWhatsapp />
          </PlanFeatureRoute>
        }
      />
      <Route
        path="/app/plans"
        element={
          <MasterRoute>
            <MasterPlans />
          </MasterRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <InventoryProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
      <Toaster position="top-right" />
    </InventoryProvider>
  );
}

export default App;
