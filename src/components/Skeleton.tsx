import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => {
  return (
    <div className={`animate-pulse bg-white/10 rounded-xl ${className}`} />
  );
};

export const KpiCardSkeleton: React.FC = () => {
  return (
    <div className="glass-card p-5 space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-9 w-9 rounded-xl" />
      </div>
      <Skeleton className="h-8 w-16" />
      <Skeleton className="h-2.5 w-32" />
    </div>
  );
};

export const ProjectCardSkeleton: React.FC = () => {
  return (
    <div className="p-4 rounded-2xl border border-surface-edge/30 bg-surface-card/40 space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-20 rounded-md" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-3 w-full rounded-lg" />
      <div className="flex justify-between pt-2 border-t border-surface-edge/20">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-7 w-28 rounded-xl" />
      </div>
    </div>
  );
};

export const TableRowSkeleton: React.FC = () => {
  return (
    <tr className="border-b border-surface-edge/20">
      <td className="py-3.5 px-4"><Skeleton className="h-3 w-20" /></td>
      <td className="py-3.5 px-4"><Skeleton className="h-3 w-24" /></td>
      <td className="py-3.5 px-4"><Skeleton className="h-3 w-40" /></td>
      <td className="py-3.5 px-4 text-right"><Skeleton className="h-3 w-12 ml-auto" /></td>
      <td className="py-3.5 px-4 text-right"><Skeleton className="h-3 w-16 ml-auto" /></td>
      <td className="py-3.5 px-4 text-center"><Skeleton className="h-6 w-16 mx-auto rounded-full" /></td>
    </tr>
  );
};

export const PageHeaderSkeleton: React.FC = () => {
  return (
    <div className="space-y-3">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-3 w-64" />
    </div>
  );
};
