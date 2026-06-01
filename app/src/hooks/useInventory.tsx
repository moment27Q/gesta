import React, { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type { Product, Category, Supplier, StockMovement, User, Alert, DashboardStats, AccountPlan, PlanType, AccountSummary } from '@/types';

interface InventoryState {
  products: Product[];
  categories: Category[];
  suppliers: Supplier[];
  movements: StockMovement[];
  alerts: Alert[];
  currentUser: User | null;
  isAuthenticated: boolean;
  accountPlans: AccountPlan[];
  knownAccounts: AccountSummary[];
}

type Action =
  | { type: 'SET_PRODUCTS'; payload: Product[] }
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'UPDATE_PRODUCT'; payload: Product }
  | { type: 'DELETE_PRODUCT'; payload: string }
  | { type: 'SET_CATEGORIES'; payload: Category[] }
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'UPDATE_CATEGORY'; payload: Category }
  | { type: 'DELETE_CATEGORY'; payload: string }
  | { type: 'SET_SUPPLIERS'; payload: Supplier[] }
  | { type: 'ADD_SUPPLIER'; payload: Supplier }
  | { type: 'UPDATE_SUPPLIER'; payload: Supplier }
  | { type: 'DELETE_SUPPLIER'; payload: string }
  | { type: 'ADD_MOVEMENT'; payload: StockMovement }
  | { type: 'SET_MOVEMENTS'; payload: StockMovement[] }
  | { type: 'SET_ALERTS'; payload: Alert[] }
  | { type: 'MARK_ALERT_READ'; payload: string }
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'ASSIGN_PLAN'; payload: { email: string; userName: string; plan: PlanType; assignedBy: string } }
  | { type: 'LOAD_STATE'; payload: InventoryState };

const initialState: InventoryState = {
  products: [],
  categories: [],
  suppliers: [],
  movements: [],
  alerts: [],
  currentUser: null,
  isAuthenticated: false,
  accountPlans: [],
  knownAccounts: [],
};
const STORAGE_KEY = 'inventoryState_v2_zero';

function inventoryReducer(state: InventoryState, action: Action): InventoryState {
  switch (action.type) {
    case 'SET_PRODUCTS':
      return { ...state, products: action.payload };
    case 'ADD_PRODUCT':
      return { ...state, products: [...state.products, action.payload] };
    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map((p) => (p.id === action.payload.id ? action.payload : p)),
      };
    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter((p) => p.id !== action.payload),
      };
    case 'SET_CATEGORIES':
      return { ...state, categories: action.payload };
    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.payload] };
    case 'UPDATE_CATEGORY':
      return {
        ...state,
        categories: state.categories.map((c) => (c.id === action.payload.id ? action.payload : c)),
      };
    case 'DELETE_CATEGORY':
      return {
        ...state,
        categories: state.categories.filter((c) => c.id !== action.payload),
      };
    case 'SET_SUPPLIERS':
      return { ...state, suppliers: action.payload };
    case 'ADD_SUPPLIER':
      return { ...state, suppliers: [...state.suppliers, action.payload] };
    case 'UPDATE_SUPPLIER':
      return {
        ...state,
        suppliers: state.suppliers.map((s) => (s.id === action.payload.id ? action.payload : s)),
      };
    case 'DELETE_SUPPLIER':
      return {
        ...state,
        suppliers: state.suppliers.filter((s) => s.id !== action.payload),
      };
    case 'ADD_MOVEMENT':
      return { ...state, movements: [action.payload, ...state.movements] };
    case 'SET_MOVEMENTS':
      return { ...state, movements: action.payload };
    case 'SET_ALERTS':
      return { ...state, alerts: action.payload };
    case 'MARK_ALERT_READ':
      return {
        ...state,
        alerts: state.alerts.map((a) => (a.id === action.payload ? { ...a, read: true } : a)),
      };
    case 'LOGIN':
      return {
        ...state,
        currentUser: action.payload,
        isAuthenticated: true,
        knownAccounts: state.knownAccounts.some((account) => account.email === action.payload.email)
          ? state.knownAccounts.map((account) =>
              account.email === action.payload.email
                ? { email: action.payload.email, name: action.payload.name, role: action.payload.role }
                : account
            )
          : [
              ...state.knownAccounts,
              { email: action.payload.email, name: action.payload.name, role: action.payload.role },
            ],
      };
    case 'LOGOUT':
      return { ...state, currentUser: null, isAuthenticated: false };
    case 'ASSIGN_PLAN': {
      const existing = state.accountPlans.find((item) => item.email === action.payload.email);
      const nextPlan: AccountPlan = {
        email: action.payload.email,
        userName: action.payload.userName,
        plan: action.payload.plan,
        assignedBy: action.payload.assignedBy,
        assignedAt: new Date(),
      };

      if (existing) {
        return {
          ...state,
          accountPlans: state.accountPlans.map((item) =>
            item.email === action.payload.email ? nextPlan : item
          ),
        };
      }

      return {
        ...state,
        accountPlans: [...state.accountPlans, nextPlan],
      };
    }
    case 'LOAD_STATE':
      return action.payload;
    default:
      return state;
  }
}

interface InventoryContextType {
  state: InventoryState;
  dispatch: React.Dispatch<Action>;
  getDashboardStats: () => DashboardStats;
  getLowStockProducts: () => Product[];
  getRecentMovements: (limit?: number) => StockMovement[];
  getUnreadAlerts: () => Alert[];
  getProductById: (id: string) => Product | undefined;
  getCategoryById: (id: string) => Category | undefined;
  getSupplierById: (id: string) => Supplier | undefined;
  getPlanByEmail: (email: string) => AccountPlan | undefined;
  getAccountsByQuery: (query: string) => AccountSummary[];
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(inventoryReducer, initialState);

  // Load state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem(STORAGE_KEY);
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        // Convert date strings back to Date objects
        const restoredState: InventoryState = {
          ...parsed,
          products: parsed.products.map((p: Product) => ({
            ...p,
            createdAt: new Date(p.createdAt),
            updatedAt: new Date(p.updatedAt),
          })),
          categories: parsed.categories.map((c: Category) => ({
            ...c,
            createdAt: new Date(c.createdAt),
            updatedAt: new Date(c.updatedAt),
          })),
          suppliers: parsed.suppliers.map((s: Supplier) => ({
            ...s,
            createdAt: new Date(s.createdAt),
            updatedAt: new Date(s.updatedAt),
          })),
          movements: parsed.movements.map((m: StockMovement) => ({
            ...m,
            createdAt: new Date(m.createdAt),
          })),
          alerts: parsed.alerts.map((a: Alert) => ({
            ...a,
            createdAt: new Date(a.createdAt),
          })),
          accountPlans: (parsed.accountPlans ?? []).map((ap: AccountPlan) => ({
            ...ap,
            assignedAt: new Date(ap.assignedAt),
          })),
          knownAccounts: parsed.knownAccounts ?? [],
        };
        dispatch({ type: 'LOAD_STATE', payload: restoredState });
      } catch (error) {
        console.error('Error loading state:', error);
      }
    }
  }, []);

  // Save state to localStorage on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const getDashboardStats = (): DashboardStats => {
    const totalProducts = state.products.length;
    const totalStockValue = state.products.reduce(
      (sum, p) => sum + p.quantity * p.costPrice,
      0
    );
    const lowStockCount = state.products.filter((p) => p.quantity <= p.minStock).length;
    const today = new Date().toDateString();
    const todayMovements = state.movements.filter(
      (m) => new Date(m.createdAt).toDateString() === today
    );
    const inMovements = todayMovements.filter((m) => m.type === 'IN').length;
    const outMovements = todayMovements.filter((m) => m.type === 'OUT').length;

    return {
      totalProducts,
      totalStockValue,
      lowStockCount,
      todayMovements: todayMovements.length,
      inMovements,
      outMovements,
    };
  };

  const getLowStockProducts = () => {
    return state.products.filter((p) => p.quantity <= p.minStock);
  };

  const getRecentMovements = (limit = 10) => {
    return state.movements.slice(0, limit);
  };

  const getUnreadAlerts = () => {
    return state.alerts.filter((a) => !a.read);
  };

  const getProductById = (id: string) => {
    return state.products.find((p) => p.id === id);
  };

  const getCategoryById = (id: string) => {
    return state.categories.find((c) => c.id === id);
  };

  const getSupplierById = (id: string) => {
    return state.suppliers.find((s) => s.id === id);
  };

  const getPlanByEmail = (email: string) => {
    return state.accountPlans.find((item) => item.email.toLowerCase() === email.toLowerCase());
  };

  const getAccountsByQuery = (query: string) => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return state.knownAccounts;
    }

    return state.knownAccounts.filter(
      (account) =>
        account.email.toLowerCase().includes(normalized) ||
        account.name.toLowerCase().includes(normalized)
    );
  };

  return (
    <InventoryContext.Provider
      value={{
        state,
        dispatch,
        getDashboardStats,
        getLowStockProducts,
        getRecentMovements,
        getUnreadAlerts,
        getProductById,
        getCategoryById,
        getSupplierById,
        getPlanByEmail,
        getAccountsByQuery,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (context === undefined) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
}
