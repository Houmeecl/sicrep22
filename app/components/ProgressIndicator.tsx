'use client'

import { motion } from "framer-motion";
import { cn } from "@/app/lib/utils";

interface ProgressIndicatorProps {
  value: number; // 0-100
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'danger';
  showPercentage?: boolean;
  animated?: boolean;
  className?: string;
}

export function ProgressIndicator({
  value,
  label,
  size = 'md',
  variant = 'default',
  showPercentage = true,
  animated = true,
  className
}: ProgressIndicatorProps) {
  const clampedValue = Math.min(Math.max(value, 0), 100);

  const sizeClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4'
  };

  const variantClasses = {
    default: 'bg-primary',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-500'
  };

  return (
    <div className={cn("space-y-2", className)}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-sm">
          {label && <span className="font-medium text-foreground">{label}</span>}
          {showPercentage && (
            <span className="text-muted-foreground font-semibold">
              {Math.round(clampedValue)}%
            </span>
          )}
        </div>
      )}
      <div className={cn(
        "w-full bg-muted rounded-full overflow-hidden",
        sizeClasses[size]
      )}>
        {animated ? (
          <motion.div
            className={cn(
              "h-full rounded-full transition-colors",
              variantClasses[variant]
            )}
            initial={{ width: 0 }}
            animate={{ width: `${clampedValue}%` }}
            transition={{
              duration: 1,
              ease: "easeOut"
            }}
          />
        ) : (
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              variantClasses[variant]
            )}
            style={{ width: `${clampedValue}%` }}
          />
        )}
      </div>
    </div>
  );
}

interface StepProgressProps {
  steps: Array<{
    label: string;
    status: 'completed' | 'current' | 'pending';
  }>;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export function StepProgress({
  steps,
  orientation = 'horizontal',
  className
}: StepProgressProps) {
  const isHorizontal = orientation === 'horizontal';

  return (
    <div className={cn(
      "flex",
      isHorizontal ? "flex-row items-center" : "flex-col",
      className
    )}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const isCompleted = step.status === 'completed';
        const isCurrent = step.status === 'current';

        return (
          <div
            key={index}
            className={cn(
              "flex items-center",
              isHorizontal ? "flex-row" : "flex-col",
              !isLast && (isHorizontal ? "flex-1" : "")
            )}
          >
            <div className={cn(
              "flex items-center gap-3",
              !isHorizontal && "mb-4"
            )}>
              <motion.div
                className={cn(
                  "flex items-center justify-center rounded-full font-semibold text-sm transition-all",
                  isCompleted && "bg-emerald-500 text-white w-8 h-8",
                  isCurrent && "bg-primary text-primary-foreground w-10 h-10 ring-4 ring-primary/20",
                  !isCompleted && !isCurrent && "bg-muted text-muted-foreground w-8 h-8"
                )}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  delay: index * 0.1,
                  type: "spring",
                  stiffness: 200
                }}
              >
                {isCompleted ? '✓' : index + 1}
              </motion.div>
              <span className={cn(
                "text-sm font-medium transition-colors",
                isCurrent && "text-foreground",
                isCompleted && "text-emerald-600 dark:text-emerald-400",
                !isCompleted && !isCurrent && "text-muted-foreground"
              )}>
                {step.label}
              </span>
            </div>
            {!isLast && (
              <div className={cn(
                "bg-muted",
                isHorizontal ? "h-0.5 flex-1 mx-4" : "w-0.5 h-8 ml-4"
              )}>
                <motion.div
                  className={cn(
                    isCompleted ? "bg-emerald-500" : "bg-muted",
                    isHorizontal ? "h-full" : "w-full"
                  )}
                  initial={isHorizontal ? { width: 0 } : { height: 0 }}
                  animate={
                    isCompleted
                      ? isHorizontal ? { width: "100%" } : { height: "100%" }
                      : {}
                  }
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
