import { useState } from 'react';
import { Bell, Check, AlertTriangle, Package, Filter, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useInventory } from '@/hooks/useInventory';
import { MainLayout } from '@/components/layout/MainLayout';

export function Alerts() {
  const { state, dispatch, getProductById } = useInventory();
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterRead, setFilterRead] = useState<string>('unread');

  const filteredAlerts = state.alerts.filter((alert) => {
    const matchesSeverity = filterSeverity === 'all' || alert.severity === filterSeverity;
    const matchesRead =
      filterRead === 'all' ? true : filterRead === 'read' ? alert.read : !alert.read;
    return matchesSeverity && matchesRead;
  });

  const handleMarkAsRead = (alertId: string) => {
    dispatch({ type: 'MARK_ALERT_READ', payload: alertId });
  };

  const handleMarkAllAsRead = () => {
    filteredAlerts
      .filter((a) => !a.read)
      .forEach((alert) => {
        dispatch({ type: 'MARK_ALERT_READ', payload: alert.id });
      });
  };

  const handleClearAll = () => {
    if (confirm('¿Estás seguro de que deseas eliminar todas las alertas?')) {
      dispatch({ type: 'SET_ALERTS', payload: [] });
    }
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

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSeverityLabel = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'Alta';
      case 'medium':
        return 'Media';
      case 'low':
        return 'Baja';
      default:
        return severity;
    }
  };

  const unreadCount = state.alerts.filter((a) => !a.read).length;

  return (
    <MainLayout>
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Alertas</h1>
          <p className="text-gray-500 mt-1">
            {unreadCount > 0
              ? `Tienes ${unreadCount} alerta${unreadCount > 1 ? 's' : ''} sin leer`
              : 'No tienes alertas pendientes'}
          </p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" onClick={handleMarkAllAsRead}>
              <Check className="h-4 w-4 mr-2" />
              Marcar todas como leídas
            </Button>
          )}
          <Button variant="outline" onClick={handleClearAll}>
            <Trash2 className="h-4 w-4 mr-2" />
            Limpiar todo
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex items-center gap-2 flex-1">
              <Filter className="h-4 w-4 text-gray-400" />
              <Select value={filterSeverity} onValueChange={setFilterSeverity}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Todas las severidades" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las severidades</SelectItem>
                  <SelectItem value="high">Alta</SelectItem>
                  <SelectItem value="medium">Media</SelectItem>
                  <SelectItem value="low">Baja</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-gray-400" />
              <Select value={filterRead} onValueChange={setFilterRead}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="unread">No leídas</SelectItem>
                  <SelectItem value="read">Leídas</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alerts list */}
      <div className="space-y-4">
        {filteredAlerts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Bell className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p className="text-gray-500">No hay alertas</p>
              <p className="text-sm text-gray-400 mt-1">
                Las alertas aparecerán cuando haya productos con stock bajo
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredAlerts.map((alert) => {
            const product = getProductById(alert.productId);
            return (
              <Card
                key={alert.id}
                className={`transition-all ${alert.read ? 'opacity-60' : 'border-l-4 border-l-primary'}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          alert.type === 'LOW_STOCK'
                            ? 'bg-red-100'
                            : alert.type === 'OVERSTOCK'
                            ? 'bg-yellow-100'
                            : 'bg-blue-100'
                        }`}
                      >
                        <AlertTriangle
                          className={`h-5 w-5 ${
                            alert.type === 'LOW_STOCK'
                              ? 'text-red-600'
                              : alert.type === 'OVERSTOCK'
                              ? 'text-yellow-600'
                              : 'text-blue-600'
                          }`}
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-gray-900">{alert.productName}</h3>
                          <Badge variant="outline" className={getSeverityColor(alert.severity)}>
                            {getSeverityLabel(alert.severity)}
                          </Badge>
                          {!alert.read && (
                            <Badge variant="default" className="bg-primary">
                              Nueva
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{alert.message}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span>{formatDate(alert.createdAt)}</span>
                          {product && (
                            <span className="flex items-center gap-1">
                              <Package className="h-3 w-3" />
                              Stock actual: {product.quantity} {product.unit}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!alert.read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMarkAsRead(alert.id)}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Marcar leída
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Summary */}
      {filteredAlerts.length > 0 && (
        <div className="mt-4 text-sm text-gray-500">
          Mostrando {filteredAlerts.length} de {state.alerts.length} alertas
        </div>
      )}
    </MainLayout>
  );
}
