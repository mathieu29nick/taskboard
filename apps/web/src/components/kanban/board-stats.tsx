
import {
  Layers3,
  Clock3,
  CircleCheck,
  ListTodo,
} from 'lucide-react';

import type { Task } from '@/types/kanban';

import {
  getTaskCounts,
} from '@/stores/kanban.selectors';

interface BoardStatsProps {
  tasks: Task[];
}

export function BoardStats({ tasks }: BoardStatsProps) {
  const counts = getTaskCounts(tasks);

  const stats = [
    {
      label: 'Total tasks',
      value: tasks.length,
      icon: Layers3,
      style: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'To do',
      value: counts.TODO,
      icon: ListTodo,
      style: 'bg-slate-100 text-slate-600',
    },
    {
      label: 'In progress',
      value: counts.IN_PROGRESS,
      icon: Clock3,
      style: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Completed',
      value: counts.DONE,
      icon: CircleCheck,
      style: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${stat.style}`}
            >
              <Icon size={20} />
            </div>

            <div>
              <p className="text-xs text-slate-500 sm:text-sm">
                {stat.label}
              </p>

              <p className="mt-0.5 text-xl font-bold text-slate-900">
                {stat.value}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
