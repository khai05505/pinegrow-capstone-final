import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Truck, Package } from 'lucide-react';

const STATUS_STEPS = [
  { key: 'pending', label: 'Pending', icon: Clock, color: 'amber' },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2, color: 'blue' },
  { key: 'shipped', label: 'Shipped', icon: Truck, color: 'purple' },
  { key: 'delivered', label: 'Delivered', icon: Package, color: 'green' },
];

export default function OrderStatusTracker({ status, compact = false }) {
  const currentIndex = STATUS_STEPS.findIndex(s => s.key === status);
  const isCancelled = status === 'cancelled';

  if (isCancelled) {
    return (
      <div className="flex items-center justify-center py-4 px-3 bg-red-50 rounded-xl border border-red-200">
        <p className="text-xs font-semibold text-red-700">Order Cancelled</p>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="flex gap-2">
        {STATUS_STEPS.map((step, i) => {
          const isComplete = i <= currentIndex;
          const Icon = step.icon;
          return (
            <div key={step.key} className="flex-1">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`h-1.5 rounded-full ${
                  isComplete
                    ? `bg-${step.color}-500`
                    : 'bg-muted'
                }`}
              />
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="py-4">
      <div className="flex items-center justify-between relative">
        {STATUS_STEPS.map((step, i) => {
          const isComplete = i <= currentIndex;
          const Icon = step.icon;
          const bgColor = isComplete ? `bg-${step.color}-100` : 'bg-muted';
          const textColor = isComplete ? `text-${step.color}-700` : 'text-muted-foreground';
          const borderColor = isComplete ? `border-${step.color}-200` : 'border-border';

          return (
            <motion.div
              key={step.key}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center flex-1"
            >
              <div
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center ${bgColor} ${borderColor} transition-all`}
              >
                <Icon className={`w-5 h-5 ${textColor}`} />
              </div>
              <p className={`text-[10px] font-semibold mt-1.5 text-center ${textColor}`}>
                {step.label}
              </p>

              {i < STATUS_STEPS.length - 1 && (
                <div
                  className={`absolute top-5 left-[calc(50%_+_24px)] right-[calc(-50%_+_24px)] h-0.5 ${
                    i < currentIndex ? `bg-${STATUS_STEPS[i].color}-500` : 'bg-muted'
                  }`}
                  style={{
                    width: `calc(100% - 40px)`,
                  }}
                />
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}