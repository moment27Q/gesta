import { useNavigate } from 'react-router-dom';
import {
  Package,
  TrendingUp,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  Activity,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useInventory } from '@/hooks/useInventory';
import { MainLayout } from '@/components/layout/MainLayout';

export function Dashboard() {
  const { state, getDashboardStats, getLowStockProducts, getRecentMovements } = useInventory();
  const navigate = useNavigate();
  const stats = getDashboardStats();
  const lowStockProducts = getLowStockProducts();
  const recentMovements = getRecentMovements(5);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(value);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <MainLayout>
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Bienvenido de vuelta, {state.currentUser?.name}. Aquí está el resumen de tu inventario.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Total Products */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Productos</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalProducts}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stock Value */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Valor del Inventario</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {formatCurrency(stats.totalStockValue)}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Low Stock */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Stock Bajo</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.lowStockCount}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            </div>
            {stats.lowStockCount > 0 && (
              <Button
                variant="link"
                className="p-0 h-auto text-red-600 text-sm mt-2"
                onClick={() => navigate('/app/alerts')}
              >
                Ver alertas →
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Today's Movements */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Movimientos Hoy</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.todayMovements}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Activity className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <div className="flex gap-4 mt-3">
              <div className="flex items-center gap-1 text-sm text-green-600">
                <ArrowUp className="h-4 w-4" />
                <span>{stats.inMovements}</span>
              </div>
              <div className="flex items-center gap-1 text-sm text-red-600">
                <ArrowDown className="h-4 w-4" />
                <span>{stats.outMovements}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Low Stock Products */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-lg font-semibold">Productos con Stock Bajo</CardTitle>
            <Button variant="outline" size="sm" onClick={() => navigate('/app/products')}>
              Ver todos
            </Button>
          </CardHeader>
          <CardContent>
            {lowStockProducts.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No hay productos con stock bajo</p>
              </div>
            ) : (
              <div className="space-y-3">
                {lowStockProducts.slice(0, 5).map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          product.quantity === 0
                            ? 'bg-red-500'
                            : product.quantity <= product.minStock / 2
                            ? 'bg-red-500'
                            : 'bg-yellow-500'
                        }`}
                      />
                      <div>
                        <p className="font-medium text-sm text-gray-900">{product.name}</p>
                        <p className="text-xs text-gray-500">SKU: {product.sku}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-sm">
                        {product.quantity} / {product.minStock}
                      </p>
                      <p className="text-xs text-gray-500">unidades</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Movements */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-lg font-semibold">Movimientos Recientes</CardTitle>
            <Button variant="outline" size="sm" onClick={() => navigate('/app/movements')}>
              Ver todos
            </Button>
          </CardHeader>
          <CardContent>
            {recentMovements.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Clock className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No hay movimientos recientes</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentMovements.map((movement) => {
                  const product = state.products.find((p) => p.id === movement.productId);
                  return (
                    <div key={movement.id} className="flex items-start gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          movement.type === 'IN'
                            ? 'bg-green-100 text-green-600'
                            : 'bg-red-100 text-red-600'
                        }`}
                      >
                        {movement.type === 'IN' ? (
                          <ArrowUp className="h-4 w-4" />
                        ) : (
                          <ArrowDown className="h-4 w-4" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm text-gray-900 truncate">
                            {product?.name || 'Producto desconocido'}
                          </p>
                          <Badge
                            variant={movement.type === 'IN' ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {movement.type === 'IN' ? 'Entrada' : 'Salida'}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {movement.quantity} unidades • {movement.reason}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {formatDate(movement.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button
            variant="outline"
            className="h-auto py-4 flex flex-col items-center gap-2"
            onClick={() => navigate('/app/products')}
          >
            <Package className="h-6 w-6" />
            <span className="text-sm">Nuevo Producto</span>
          </Button>
          <Button
            variant="outline"
            className="h-auto py-4 flex flex-col items-center gap-2"
            onClick={() => navigate('/app/movements')}
          >
            <ArrowUp className="h-6 w-6" />
            <span className="text-sm">Entrada Stock</span>
          </Button>
          <Button
            variant="outline"
            className="h-auto py-4 flex flex-col items-center gap-2"
            onClick={() => navigate('/app/movements')}
          >
            <ArrowDown className="h-6 w-6" />
            <span className="text-sm">Salida Stock</span>
          </Button>
          <Button
            variant="outline"
            className="h-auto py-4 flex flex-col items-center gap-2"
            onClick={() => navigate('/app/reports')}
          >
            <Activity className="h-6 w-6" />
            <span className="text-sm">Ver Reportes</span>
          </Button>
        </div>
      </div>
    </MainLayout>
  );
}

