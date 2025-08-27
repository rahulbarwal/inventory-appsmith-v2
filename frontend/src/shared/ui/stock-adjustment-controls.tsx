import React, { useState, useCallback } from 'react';
import { Button } from './button';
import { Input } from './input';
import { cn } from '@/shared/lib/utils';
import { Plus, Minus, Check, X, Edit3 } from 'lucide-react';

interface StockAdjustmentControlsProps {
  currentStock: number;
  onAdjustStock: (adjustment: number) => Promise<void>;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'inline' | 'compact' | 'full';
  className?: string;
  showCurrentStock?: boolean;
}

export const StockAdjustmentControls: React.FC<
  StockAdjustmentControlsProps
> = ({
  currentStock,
  onAdjustStock,
  disabled = false,
  size = 'md',
  variant = 'inline',
  className,
  showCurrentStock = true,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [adjustment, setAdjustment] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const handleQuickAdjust = useCallback(
    async (value: number) => {
      if (disabled || isLoading) return;

      setIsLoading(true);
      try {
        await onAdjustStock(value);
      } finally {
        setIsLoading(false);
      }
    },
    [onAdjustStock, disabled, isLoading]
  );

  const handleCustomAdjust = useCallback(async () => {
    if (disabled || isLoading || adjustment === 0) return;

    setIsLoading(true);
    try {
      await onAdjustStock(adjustment);
      setAdjustment(0);
      setIsEditing(false);
    } finally {
      setIsLoading(false);
    }
  }, [onAdjustStock, disabled, isLoading, adjustment]);

  const handleCancel = useCallback(() => {
    setAdjustment(0);
    setIsEditing(false);
  }, []);

  const sizeClasses = {
    sm: 'h-6 px-2 text-xs',
    md: 'h-8 px-3 text-sm',
    lg: 'h-10 px-4 text-base',
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  if (variant === 'compact') {
    return (
      <div className={cn('flex items-center gap-1', className)}>
        {showCurrentStock && (
          <span
            className={cn('font-medium', size === 'sm' ? 'text-xs' : 'text-sm')}
          >
            {currentStock}
          </span>
        )}
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="sm"
            className={cn(sizeClasses[size], 'rounded-full p-0 aspect-square')}
            onClick={() => handleQuickAdjust(-1)}
            disabled={disabled || isLoading || currentStock <= 0}
          >
            <Minus className={iconSizes[size]} />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className={cn(sizeClasses[size], 'rounded-full p-0 aspect-square')}
            onClick={() => handleQuickAdjust(1)}
            disabled={disabled || isLoading}
          >
            <Plus className={iconSizes[size]} />
          </Button>
        </div>
      </div>
    );
  }

  if (variant === 'full') {
    return (
      <div className={cn('space-y-3', className)}>
        {showCurrentStock && (
          <div className="text-sm text-muted-foreground">
            Current stock:{' '}
            <span className="font-semibold text-foreground">
              {currentStock}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <Button
              variant="outline"
              size={size}
              onClick={() => handleQuickAdjust(-10)}
              disabled={disabled || isLoading || currentStock < 10}
            >
              -10
            </Button>
            <Button
              variant="outline"
              size={size}
              onClick={() => handleQuickAdjust(-1)}
              disabled={disabled || isLoading || currentStock <= 0}
            >
              <Minus className={iconSizes[size]} />
            </Button>
          </div>

          <div className="flex-1 max-w-24">
            <Input
              type="number"
              value={adjustment || ''}
              onChange={e => setAdjustment(Number(e.target.value) || 0)}
              placeholder="±0"
              className="text-center"
              disabled={disabled || isLoading}
            />
          </div>

          <div className="flex gap-1">
            <Button
              variant="outline"
              size={size}
              onClick={() => handleQuickAdjust(1)}
              disabled={disabled || isLoading}
            >
              <Plus className={iconSizes[size]} />
            </Button>
            <Button
              variant="outline"
              size={size}
              onClick={() => handleQuickAdjust(10)}
              disabled={disabled || isLoading}
            >
              +10
            </Button>
          </div>
        </div>

        {adjustment !== 0 && (
          <div className="flex gap-2">
            <Button
              size={size}
              onClick={handleCustomAdjust}
              disabled={disabled || isLoading}
              className="flex-1"
            >
              {isLoading
                ? 'Adjusting...'
                : `Adjust by ${adjustment > 0 ? '+' : ''}${adjustment}`}
            </Button>
            <Button
              variant="outline"
              size={size}
              onClick={handleCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
          </div>
        )}

        {adjustment !== 0 && (
          <div className="text-xs text-muted-foreground">
            New stock will be:{' '}
            <span className="font-semibold text-foreground">
              {Math.max(0, currentStock + adjustment)}
            </span>
          </div>
        )}
      </div>
    );
  }

  // Default inline variant
  return (
    <div className={cn('flex items-center gap-2', className)}>
      {showCurrentStock && (
        <span
          className={cn(
            'font-medium min-w-8 text-center',
            size === 'sm' ? 'text-xs' : 'text-sm'
          )}
        >
          {currentStock}
        </span>
      )}

      {isEditing ? (
        <div className="flex items-center gap-1">
          <Input
            type="number"
            value={adjustment || ''}
            onChange={e => setAdjustment(Number(e.target.value) || 0)}
            placeholder="±0"
            className={cn('w-20 text-center', sizeClasses[size])}
            disabled={disabled || isLoading}
            autoFocus
            onKeyDown={e => {
              if (e.key === 'Enter' && adjustment !== 0) {
                handleCustomAdjust();
              } else if (e.key === 'Escape') {
                handleCancel();
              }
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            className={cn(sizeClasses[size], 'px-1')}
            onClick={handleCustomAdjust}
            disabled={disabled || isLoading || adjustment === 0}
          >
            <Check className={iconSizes[size]} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={cn(sizeClasses[size], 'px-1')}
            onClick={handleCancel}
            disabled={isLoading}
          >
            <X className={iconSizes[size]} />
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className={cn(sizeClasses[size], 'px-1')}
            onClick={() => handleQuickAdjust(-1)}
            disabled={disabled || isLoading || currentStock <= 0}
          >
            <Minus className={iconSizes[size]} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={cn(sizeClasses[size], 'px-1')}
            onClick={() => setIsEditing(true)}
            disabled={disabled || isLoading}
          >
            <Edit3 className={iconSizes[size]} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={cn(sizeClasses[size], 'px-1')}
            onClick={() => handleQuickAdjust(1)}
            disabled={disabled || isLoading}
          >
            <Plus className={iconSizes[size]} />
          </Button>
        </div>
      )}
    </div>
  );
};
