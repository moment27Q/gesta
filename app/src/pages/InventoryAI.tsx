import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useInventory } from '@/hooks/useInventory';

function formatCurrency(value: number) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(value);
}

export function InventoryAI() {
  const { state, getDashboardStats } = useInventory();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const stats = getDashboardStats();

  const lowStockProducts = useMemo(
    () => state.products.filter((product) => product.quantity <= product.minStock),
    [state.products]
  );

  const topValueProducts = useMemo(
    () =>
      [...state.products]
        .map((product) => ({
          name: product.name,
          value: product.quantity * product.costPrice,
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 3),
    [state.products]
  );

  const buildGeneralSummary = () => {
    const topText =
      topValueProducts.length === 0
        ? 'No hay productos cargados aun.'
        : topValueProducts
            .map((item) => `${item.name} (${formatCurrency(item.value)})`)
            .join(', ');

    const lowStockText =
      lowStockProducts.length === 0
        ? 'No hay productos en stock bajo.'
        : lowStockProducts
            .slice(0, 5)
            .map((product) => `${product.name} (${product.quantity}/${product.minStock})`)
            .join(', ');

    return [
      `Resumen actual: ${stats.totalProducts} productos, valor de inventario ${formatCurrency(stats.totalStockValue)}.`,
      `Movimientos hoy: ${stats.todayMovements} (entradas ${stats.inMovements}, salidas ${stats.outMovements}).`,
      `Stock bajo: ${stats.lowStockCount}. ${lowStockText}`,
      `Top productos por valor: ${topText}`,
    ].join(' ');
  };

  const handleAsk = async () => {
    const q = question.trim().toLowerCase();
    if (!q) {
      setAnswer('Escribe una pregunta para ayudarte con tu inventario.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:4000/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          context: {
            stats,
            lowStockProducts: lowStockProducts.slice(0, 20),
            recentMovements: state.movements.slice(0, 20),
            products: state.products.slice(0, 50),
            quickSummary: buildGeneralSummary(),
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.message ?? 'No se pudo consultar la IA');
      }

      const data = await response.json();
      setAnswer(data?.answer ?? 'No se obtuvo respuesta de la IA.');
    } catch {
      if (q.includes('stock bajo') || q.includes('alerta')) {
        setAnswer(
          lowStockProducts.length === 0
            ? 'No tienes productos con stock bajo en este momento.'
            : `Tienes ${lowStockProducts.length} productos con stock bajo: ${lowStockProducts
                .slice(0, 10)
                .map((product) => `${product.name} (${product.quantity}/${product.minStock})`)
                .join(', ')}.`
        );
      } else if (q.includes('valor') || q.includes('inventario')) {
        setAnswer(
          `El valor total del inventario es ${formatCurrency(stats.totalStockValue)} con ${stats.totalProducts} productos registrados.`
        );
      } else if (q.includes('movimiento') || q.includes('entrada') || q.includes('salida')) {
        setAnswer(
          `Hoy registras ${stats.todayMovements} movimientos: ${stats.inMovements} entradas y ${stats.outMovements} salidas.`
        );
      } else if (q.includes('recomienda') || q.includes('comprar') || q.includes('reponer')) {
        setAnswer(
          lowStockProducts.length === 0
            ? 'No hay urgencia de reposicion. Puedes revisar rotacion para optimizar compras.'
            : `Te recomiendo reponer primero: ${lowStockProducts
                .slice(0, 5)
                .map((product) => product.name)
                .join(', ')}.`
        );
      } else {
        setAnswer(buildGeneralSummary());
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Preguntale a la IA</h1>
        <p className="mt-1 text-gray-500">
          Consulta tu inventario con base en el estado real de tu panel.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="h-5 w-5 text-blue-600" />
            Asistente de inventario
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ej: Que productos debo reponer primero?"
          />
          <Button onClick={handleAsk} disabled={loading}>
            {loading ? 'Consultando...' : 'Preguntar'}
          </Button>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
            {answer || 'Haz una pregunta y te doy una respuesta basada en tus datos de inventario.'}
          </div>
        </CardContent>
      </Card>
    </MainLayout>
  );
}
