import { CheckCircle2, Clock3, Package, Soup, XCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Order } from '@/context/AppContext';

interface OrderProgressTrackerProps {
  status: Order['status'];
}

const stages: Array<{ key: Order['status']; label: string }> = [
  { key: 'pending', label: 'Pending' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'cooking', label: 'Cooking' },
  { key: 'packing', label: 'Packing' },
  { key: 'ready', label: 'Ready' },
  { key: 'completed', label: 'Completed' },
];

const stageIndexMap: Record<Order['status'], number> = {
  pending: 0,
  preparing: 1,
  cooking: 2,
  packing: 3,
  ready: 4,
  completed: 5,
  rejected: 0,
};

const stageIcons: Record<Order['status'], React.ReactNode> = {
  pending: <Clock3 className="w-3.5 h-3.5" />,
  preparing: <Soup className="w-3.5 h-3.5" />,
  cooking: <Soup className="w-3.5 h-3.5" />,
  packing: <Package className="w-3.5 h-3.5" />,
  ready: <CheckCircle2 className="w-3.5 h-3.5" />,
  completed: <CheckCircle2 className="w-3.5 h-3.5" />,
  rejected: <XCircle className="w-3.5 h-3.5" />,
};

const OrderProgressTracker = ({ status }: OrderProgressTrackerProps) => {
  if (status === 'rejected') {
    return (
      <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-2">
        <Badge className="bg-destructive/20 text-destructive border-0 gap-1">
          {stageIcons.rejected}
          Rejected by Admin
        </Badge>
      </div>
    );
  }

  const index = stageIndexMap[status];
  const progress = Math.round((index / (stages.length - 1)) * 100);

  return (
    <div className="rounded-lg border bg-muted/40 p-2 space-y-2">
      <Progress value={progress} className="h-2" />
      <div className="flex flex-wrap gap-1">
        {stages.map((stage, idx) => {
          const done = idx <= index;
          return (
            <Badge
              key={stage.key}
              variant="outline"
              className={done ? 'bg-primary/10 text-primary border-primary/20 gap-1' : 'text-muted-foreground gap-1'}
            >
              {stageIcons[stage.key]}
              {stage.label}
            </Badge>
          );
        })}
      </div>
    </div>
  );
};

export default OrderProgressTracker;
