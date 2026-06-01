import { useState, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Package,
  DollarSign,
  Calendar,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useInventory } from '@/hooks/useInventory';
import { MainLayout } from '@/components/layout/MainLayout';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export function Reports() {
  const { state, getCategoryById } = useInventory();
  const [dateRange, setDateRange] = useState<string>('7');

  // Filter movements by date range
  const filteredMovements = useMemo(() => {
    const days = parseInt(dateRange);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    return state.movements.filter((m) => new Date(m.createdAt) >= cutoffDate);
  }, [state.movements, dateRange]);

  // Calculate stats
  const stats = useMemo(() => {
    const totalIn = filteredMovements
      .filter((m) => m.type === 'IN')
      .reduce((sum, m) => sum + m.quantity, 0);
    const totalOut = filteredMovements
      .filter((m) => m.type === 'OUT')
      .reduce((sum, m) => sum + m.quantity, 0);
    const totalValue = state.products.reduce(
      (sum, p) => sum + p.quantity * p.costPrice,
      0
    );
    const avgProductValue = state.products.length > 0 ? totalValue / state.products.length : 0;

    return { totalIn, totalOut, totalValue, avgProductValue };
  }, [filteredMovements, state.products]);

  // Category distribution data
  const categoryData = useMemo(() => {
    const distribution: Record<string, number> = {};
    state.products.forEach((p) => {
      const category = getCategoryById(p.categoryId);
      const name = category?.name || 'Sin categoría';
      distribution[name] = (distribution[name] || 0) + p.quantity;
    });
    return Object.entries(distribution).map(([name, value]) => ({ name, value }));
  }, [state.products, getCategoryById]);

  // Stock value by category
  const stockValueData = useMemo(() => {
    const values: Record<string, number> = {};
    state.products.forEach((p) => {
      const category = getCategoryById(p.categoryId);
      const name = category?.name || 'Sin categoría';
      values[name] = (values[name] || 0) + p.quantity * p.costPrice;
    });
    return Object.entries(values)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [state.products, getCategoryById]);

  // Daily movements data
  const dailyMovementsData = useMemo(() => {
    const days = parseInt(dateRange);
    const data: Record<string, { in: number; out: number }> = {};

    // Initialize all days
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const key = date.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });
      data[key] = { in: 0, out: 0 };
    }

    // Fill with actual data
    filteredMovements.forEach((m) => {
      const key = new Date(m.createdAt).toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'short',
      });
      if (data[key]) {
        if (m.type === 'IN') {
          data[key].in += m.quantity;
        } else {
          data[key].out += m.quantity;
        }
      }
    });

    return Object.entries(data).map(([date, values]) => ({
      date,
      entrada: values.in,
      salida: values.out,
    }));
  }, [filteredMovements, dateRange]);

  // Top products by stock value
  const topProducts = useMemo(() => {
    return [...state.products]
      .map((p) => ({
        name: p.name,
        value: p.quantity * p.costPrice,
        quantity: p.quantity,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [state.products]);

  // Low stock products
  const lowStockProducts = useMemo(() => {
    return state.products
      .filter((p) => p.quantity <= p.minStock)
      .map((p) => ({
        name: p.name,
        current: p.quantity,
        min: p.minStock,
        percentage: (p.quantity / p.minStock) * 100,
      }))
      .sort((a, b) => a.percentage - b.percentage);
  }, [state.products]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <MainLayout>
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reportes</h1>
          <p className="text-gray-500 mt-1">Análisis y estadísticas de tu inventario</p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-gray-400" />
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Últimos 7 días</SelectItem>
              <SelectItem value="30">Últimos 30 días</SelectItem>
              <SelectItem value="90">Últimos 3 meses</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Valor Total del Inventario</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {formatCurrency(stats.totalValue)}
                </p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Entradas ({dateRange} días)</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{stats.totalIn}</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Salidas ({dateRange} días)</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{stats.totalOut}</p>
              </div>
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Valor Promedio por Producto</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {formatCurrency(stats.avgProductValue)}
                </p>
              </div>
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Package className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Daily movements chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Movimientos Diarios</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyMovementsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="entrada" name="Entradas" fill="#10b981" />
                  <Bar dataKey="salida" name="Salidas" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Distribución por Categoría</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Stock value by category */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Valor de Stock por Categoría</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stockValueData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tickFormatter={(v) => `$${v / 1000}k`} />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top products by value */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top Productos por Valor</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                  <YAxis tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="value" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low stock table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingDown className="h-5 w-5 text-red-500" />
            Productos con Stock Bajo
          </CardTitle>
        </CardHeader>
        <CardContent>
          {lowStockProducts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Package className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No hay productos con stock bajo</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Producto
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Stock Actual
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Stock Mínimo
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {lowStockProducts.map((product) => (
                    <tr key={product.name}>
                      <td className="px-4 py-3 font-medium text-sm">{product.name}</td>
                      <td className="px-4 py-3 text-sm">{product.current}</td>
                      <td className="px-4 py-3 text-sm">{product.min}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                product.percentage <= 20
                                  ? 'bg-red-500'
                                  : product.percentage <= 50
                                  ? 'bg-yellow-500'
                                  : 'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(product.percentage, 100)}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500">
                            {product.percentage.toFixed(0)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </MainLayout>
  );
}
