import { useMemo, useState } from 'react';
import { Link2, MessageCircleMore, Phone } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useInventory } from '@/hooks/useInventory';

function formatCurrency(value: number) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(value);
}

export function AIWhatsapp() {
  const { state, getDashboardStats } = useInventory();
  const [phone, setPhone] = useState('');
  const [connected, setConnected] = useState(false);
  const [sampleQuestion, setSampleQuestion] = useState('Como esta mi inventario hoy?');

  const stats = getDashboardStats();

  const lowStockSummary = useMemo(() => {
    const lowStock = state.products.filter((p) => p.quantity <= p.minStock);
    if (lowStock.length === 0) {
      return 'No hay productos en stock bajo.';
    }

    return lowStock
      .slice(0, 5)
      .map((p) => `${p.name} (${p.quantity}/${p.minStock})`)
      .join(', ');
  }, [state.products]);

  const sampleAnswer = useMemo(() => {
    const q = sampleQuestion.toLowerCase();

    if (q.includes('stock bajo') || q.includes('alerta')) {
      return `Stock bajo actual: ${stats.lowStockCount}. ${lowStockSummary}`;
    }

    if (q.includes('valor') || q.includes('inventario')) {
      return `Valor de inventario: ${formatCurrency(stats.totalStockValue)} con ${stats.totalProducts} productos.`;
    }

    if (q.includes('movimiento') || q.includes('entrada') || q.includes('salida')) {
      return `Hoy tienes ${stats.todayMovements} movimientos (${stats.inMovements} entradas, ${stats.outMovements} salidas).`;
    }

    return `Resumen: ${stats.totalProducts} productos, valor ${formatCurrency(stats.totalStockValue)}, stock bajo ${stats.lowStockCount}.`;
  }, [sampleQuestion, stats, lowStockSummary]);

  return (
    <MainLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Conecta IA a tu WhatsApp</h1>
        <p className="mt-1 text-gray-500">
          Disponible en plan Premium. Tus consultas por WhatsApp se responden con base en tu panel e inventario.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Link2 className="h-5 w-5 text-green-600" />
              Vinculacion
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Numero de WhatsApp</label>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gray-400" />
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+51 999 999 999"
                />
              </div>
            </div>

            <Button
              onClick={() => setConnected(Boolean(phone.trim()))}
              disabled={!phone.trim()}
              className="w-full"
            >
              {connected ? 'WhatsApp conectado' : 'Conectar WhatsApp'}
            </Button>

            <p className="text-sm text-gray-600">
              Estado: <strong>{connected ? 'Conectado' : 'Sin conectar'}</strong>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MessageCircleMore className="h-5 w-5 text-blue-600" />
              Vista previa de respuesta IA
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              value={sampleQuestion}
              onChange={(e) => setSampleQuestion(e.target.value)}
              placeholder="Escribe una pregunta tipo WhatsApp"
            />
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
              {sampleAnswer}
            </div>
            <p className="text-xs text-gray-500">
              Esta simulacion usa tus datos reales cargados en el sistema (productos, stock y movimientos).
            </p>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
