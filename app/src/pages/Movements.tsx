import { useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Search,
  Filter,
  Calendar,
  ArrowLeftRight,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useInventory } from '@/hooks/useInventory';
import { MainLayout } from '@/components/layout/MainLayout';
import type { StockMovement, MovementType } from '@/types';

interface MovementFormData {
  productId: string;
  type: MovementType;
  quantity: number;
  reason: string;
  reference: string;
  notes: string;
}

const initialFormData: MovementFormData = {
  productId: '',
  type: 'IN',
  quantity: 1,
  reason: '',
  reference: '',
  notes: '',
};

const movementReasons = {
  IN: ['Compra a proveedor', 'Devolución cliente', 'Ajuste de inventario', 'Producción', 'Otro'],
  OUT: ['Venta', 'Devolución proveedor', 'Ajuste de inventario', 'Merma', 'Consumo interno', 'Otro'],
};

export function Movements() {
  const { state, dispatch, getProductById } = useInventory();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState<MovementFormData>(initialFormData);

  const filteredMovements = state.movements.filter((movement) => {
    const product = getProductById(movement.productId);
    const matchesSearch =
      product?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product?.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movement.reference.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || movement.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleOpenDialog = (type?: MovementType) => {
    if (type) {
      setFormData({ ...initialFormData, type });
    } else {
      setFormData(initialFormData);
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setFormData(initialFormData);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const product = getProductById(formData.productId);
    if (!product) return;

    // Create movement
    const newMovement: StockMovement = {
      id: `mov-${Date.now()}`,
      productId: formData.productId,
      type: formData.type,
      quantity: formData.quantity,
      reason: formData.reason,
      reference: formData.reference,
      notes: formData.notes,
      createdAt: new Date(),
      createdBy: state.currentUser?.name || 'Sistema',
    };

    // Update product quantity
    const newQuantity =
      formData.type === 'IN'
        ? product.quantity + formData.quantity
        : product.quantity - formData.quantity;

    const updatedProduct = {
      ...product,
      quantity: Math.max(0, newQuantity),
      updatedAt: new Date(),
    };

    dispatch({ type: 'ADD_MOVEMENT', payload: newMovement });
    dispatch({ type: 'UPDATE_PRODUCT', payload: updatedProduct });

    // Check for low stock alert
    if (updatedProduct.quantity <= updatedProduct.minStock && formData.type === 'OUT') {
      const alert = {
        id: `alert-${Date.now()}`,
        productId: product.id,
        productName: product.name,
        type: 'LOW_STOCK' as const,
        message: `Stock bajo: Solo quedan ${updatedProduct.quantity} unidades (mínimo: ${updatedProduct.minStock})`,
        severity: (updatedProduct.quantity === 0 ? 'high' : 'medium') as 'high' | 'medium' | 'low',
        createdAt: new Date(),
        read: false,
      };
      dispatch({ type: 'SET_ALERTS', payload: [alert, ...state.alerts] });
    }

    handleCloseDialog();
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <MainLayout>
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Movimientos de Stock</h1>
          <p className="text-gray-500 mt-1">Registra y consulta todos los movimientos de inventario</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleOpenDialog('IN')}>
            <ArrowUp className="h-4 w-4 mr-2 text-green-600" />
            Entrada
          </Button>
          <Button variant="outline" onClick={() => handleOpenDialog('OUT')}>
            <ArrowDown className="h-4 w-4 mr-2 text-red-600" />
            Salida
          </Button>
        </div>
      </div>

      {/* Movement Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {formData.type === 'IN' ? 'Registrar Entrada' : 'Registrar Salida'}
            </DialogTitle>
            <DialogDescription>
              {formData.type === 'IN'
                ? 'Registra una entrada de productos al inventario'
                : 'Registra una salida de productos del inventario'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="product">Producto *</Label>
                <Select
                  value={formData.productId}
                  onValueChange={(value) => setFormData({ ...formData, productId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un producto" />
                  </SelectTrigger>
                  <SelectContent>
                    {state.products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name} ({product.sku}) - Stock: {product.quantity}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Cantidad *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">Motivo *</Label>
                <Select
                  value={formData.reason}
                  onValueChange={(value) => setFormData({ ...formData, reason: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un motivo" />
                  </SelectTrigger>
                  <SelectContent>
                    {movementReasons[formData.type].map((reason) => (
                      <SelectItem key={reason} value={reason}>
                        {reason}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reference">Referencia</Label>
                <Input
                  id="reference"
                  value={formData.reference}
                  onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                  placeholder="Ej: OC-2024-001, VTA-2024-105"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notas</Label>
                <Input
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Notas adicionales..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancelar
              </Button>
              <Button
                type="submit"
                className={
                  formData.type === 'IN'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                }
              >
                {formData.type === 'IN' ? 'Registrar Entrada' : 'Registrar Salida'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar por producto o referencia..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Todos los tipos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los tipos</SelectItem>
                  <SelectItem value="IN">Entradas</SelectItem>
                  <SelectItem value="OUT">Salidas</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Movements table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Tipo
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Producto
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Cantidad
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Motivo
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Referencia
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Fecha
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Usuario
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredMovements.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center">
                      <ArrowLeftRight className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                      <p className="text-gray-500">No se encontraron movimientos</p>
                      <p className="text-sm text-gray-400 mt-1">
                        Registra tu primer movimiento de stock
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredMovements.map((movement) => {
                    const product = getProductById(movement.productId);
                    return (
                      <tr key={movement.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <Badge
                            variant={movement.type === 'IN' ? 'default' : 'secondary'}
                            className={
                              movement.type === 'IN'
                                ? 'bg-green-100 text-green-800 hover:bg-green-100'
                                : 'bg-red-100 text-red-800 hover:bg-red-100'
                            }
                          >
                            <div className="flex items-center gap-1">
                              {movement.type === 'IN' ? (
                                <ArrowUp className="h-3 w-3" />
                              ) : (
                                <ArrowDown className="h-3 w-3" />
                              )}
                              <span>{movement.type === 'IN' ? 'Entrada' : 'Salida'}</span>
                            </div>
                          </Badge>
                        </td>
                        <td className="px-4 py-4">
                          <div>
                            <p className="font-medium text-sm text-gray-900">
                              {product?.name || 'Producto desconocido'}
                            </p>
                            <p className="text-xs text-gray-500">{product?.sku}</p>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="font-medium text-sm">{movement.quantity}</span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm text-gray-600">{movement.reason}</span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm text-gray-600">
                            {movement.reference || '-'}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            <span>{formatDate(movement.createdAt)}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm text-gray-600">{movement.createdBy}</span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
        <p>
          Mostrando {filteredMovements.length} de {state.movements.length} movimientos
        </p>
      </div>
    </MainLayout>
  );
}
