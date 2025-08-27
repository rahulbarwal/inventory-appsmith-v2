import React from 'react';
import { Badge } from './badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './tooltip';
import { Alert, AlertDescription } from './alert';
import { cn } from '@/shared/lib/utils';
import {
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  Package,
  TrendingDown,
} from 'lucide-react';

export type StockAlertLevel = 'critical' | 'warning' | 'ok' | 'out-of-stock';

interface LowStockAlertProps {
  stock: number;
  threshold: number;
  productName?: string;
  variant?: 'badge' | 'inline' | 'card';
  size?: 'sm' | 'md' | 'lg';
  showTooltip?: boolean;
  showIcon?: boolean;
  className?: string;
}

interface StockAlertConfig {
  level: StockAlertLevel;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeVariant: 'default' | 'secondary' | 'destructive' | 'outline';
  color: string;
  bgColor: string;
  description: string;
}

export const getStockAlertLevel = (
  stock: number,
  threshold: number
): StockAlertLevel => {
  if (stock === 0) return 'out-of-stock';
  if (stock <= threshold) return 'critical';
  if (stock <= threshold * 2) return 'warning';
  return 'ok';
};

export const getStockAlertConfig = (
  level: StockAlertLevel
): StockAlertConfig => {
  switch (level) {
    case 'out-of-stock':
      return {
        level,
        label: 'Out of Stock',
        icon: Package,
        badgeVariant: 'destructive',
        color: 'text-red-700',
        bgColor: 'bg-red-50 border-red-200',
        description:
          'This product is completely out of stock and needs immediate restocking.',
      };
    case 'critical':
      return {
        level,
        label: 'Critical Low',
        icon: AlertTriangle,
        badgeVariant: 'destructive',
        color: 'text-red-600',
        bgColor: 'bg-red-50 border-red-200',
        description:
          'Stock level is at or below the critical threshold. Reorder immediately.',
      };
    case 'warning':
      return {
        level,
        label: 'Running Low',
        icon: AlertCircle,
        badgeVariant: 'secondary',
        color: 'text-yellow-700',
        bgColor: 'bg-yellow-50 border-yellow-200',
        description: 'Stock level is getting low. Consider reordering soon.',
      };
    case 'ok':
      return {
        level,
        label: 'In Stock',
        icon: CheckCircle,
        badgeVariant: 'outline',
        color: 'text-green-700',
        bgColor: 'bg-green-50 border-green-200',
        description: 'Stock level is healthy.',
      };
  }
};

export const LowStockAlert: React.FC<LowStockAlertProps> = ({
  stock,
  threshold,
  productName = 'Product',
  variant = 'badge',
  size = 'md',
  showTooltip = true,
  showIcon = true,
  className,
}) => {
  const alertLevel = getStockAlertLevel(stock, threshold);
  const config = getStockAlertConfig(alertLevel);

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  const tooltipContent = (
    <div className="space-y-1">
      <div className="font-semibold">{config.label}</div>
      <div className="text-xs">{config.description}</div>
      <div className="text-xs text-muted-foreground">
        Current: {stock} | Threshold: {threshold}
      </div>
    </div>
  );

  const alertIcon = showIcon && (
    <config.icon className={cn(iconSizes[size], config.color)} />
  );

  if (variant === 'badge') {
    const badge = (
      <Badge variant={config.badgeVariant} className={cn('gap-1', className)}>
        {alertIcon}
        <span>{config.label}</span>
      </Badge>
    );

    return showTooltip ? (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>{badge}</TooltipTrigger>
          <TooltipContent>{tooltipContent}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    ) : (
      badge
    );
  }

  if (variant === 'inline') {
    const inlineAlert = (
      <div
        className={cn(
          'inline-flex items-center gap-1.5',
          config.color,
          className
        )}
      >
        {alertIcon}
        <span className={sizeClasses[size]}>
          {config.label} ({stock} remaining)
        </span>
      </div>
    );

    return showTooltip ? (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <span>{inlineAlert}</span>
          </TooltipTrigger>
          <TooltipContent>{tooltipContent}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    ) : (
      inlineAlert
    );
  }

  if (variant === 'card') {
    return (
      <Alert className={cn(config.bgColor, 'border', className)}>
        <config.icon className={cn('h-4 w-4', config.color)} />
        <AlertDescription className="space-y-1">
          <div className={cn('font-semibold', config.color)}>
            {config.label}: {productName}
          </div>
          <div className="text-sm text-muted-foreground">
            {config.description}
          </div>
          <div className="text-sm text-muted-foreground">
            Current stock: <span className="font-medium">{stock}</span> |
            Threshold: <span className="font-medium">{threshold}</span>
          </div>
          {alertLevel === 'critical' || alertLevel === 'out-of-stock' ? (
            <div className="flex items-center gap-1 text-sm font-medium text-red-700 mt-2">
              <TrendingDown className="h-3 w-3" />
              Action required: Reorder immediately
            </div>
          ) : alertLevel === 'warning' ? (
            <div className="flex items-center gap-1 text-sm font-medium text-yellow-700 mt-2">
              <AlertCircle className="h-3 w-3" />
              Action recommended: Consider reordering
            </div>
          ) : null}
        </AlertDescription>
      </Alert>
    );
  }

  return null;
};

// Helper hook for filtering products by stock alert level
export const useStockAlerts = (
  products: Array<{ stock: number; stockThreshold: number }>
) => {
  return React.useMemo(() => {
    const alerts = products.map(product => ({
      ...product,
      alertLevel: getStockAlertLevel(product.stock, product.stockThreshold),
    }));

    const categorized = {
      outOfStock: alerts.filter(p => p.alertLevel === 'out-of-stock'),
      critical: alerts.filter(p => p.alertLevel === 'critical'),
      warning: alerts.filter(p => p.alertLevel === 'warning'),
      ok: alerts.filter(p => p.alertLevel === 'ok'),
    };

    const counts = {
      outOfStock: categorized.outOfStock.length,
      critical: categorized.critical.length,
      warning: categorized.warning.length,
      ok: categorized.ok.length,
      total: products.length,
      needsAttention:
        categorized.outOfStock.length + categorized.critical.length,
    };

    return {
      alerts,
      categorized,
      counts,
      hasAnyAlerts: counts.needsAttention > 0,
    };
  }, [products]);
};
