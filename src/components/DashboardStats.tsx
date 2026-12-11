import { Briefcase, Building2, GraduationCap, Users } from 'lucide-react';
import type { StudentDashboardStats } from '../types';

interface DashboardStatsProps {
  stats: StudentDashboardStats;
  totalDatasetCount: number;
  isFiltered: boolean;
}

export function DashboardStats({
  stats,
  totalDatasetCount,
  isFiltered,
}: DashboardStatsProps) {
  const formattedCgpa =
    stats.averageCgpa !== null ? stats.averageCgpa.toFixed(2) : '—';

  const cards = [
    {
      title: 'Total Students',
      value: String(stats.totalStudents),
      description: isFiltered
        ? `of ${totalDatasetCount} enrolled`
        : 'Enrolled across cohorts',
      icon: Users,
      iconWrapperClass:
        'bg-[#3B82F6]/15 text-[#60A5FA] border border-[#3B82F6]/30',
      valueAccentClass: 'text-[#F8FAFC]',
    },
    {
      title: 'Average CGPA',
      value: formattedCgpa,
      description: 'On a 10.00 grading scale',
      icon: GraduationCap,
      iconWrapperClass:
        'bg-purple-500/15 text-purple-400 border border-purple-500/30',
      valueAccentClass: 'text-[#F8FAFC]',
    },
    {
      title: 'Placement Eligible',
      value: String(stats.eligibleCount),
      description: `${stats.eligiblePercentage}% of ${
        isFiltered ? 'matching students' : 'student cohort'
      }`,
      icon: Briefcase,
      iconWrapperClass:
        'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30',
      valueAccentClass: 'text-[#F8FAFC]',
    },
    {
      title: 'Departments',
      value: String(stats.departmentCount),
      description: isFiltered
        ? 'Active in current filter'
        : 'Active academic streams',
      icon: Building2,
      iconWrapperClass:
        'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30',
      valueAccentClass: 'text-[#F8FAFC]',
    },
  ];

  return (
    <section
      aria-label="Student summary statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="flex flex-col justify-between rounded-xl border border-[#26364F] bg-gradient-to-br from-[#17243B] to-[#111C32] p-5 shadow-md shadow-[#0B1220]/40 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3B82F6]/60"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-[#94A3B8]">{card.title}</p>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.iconWrapperClass}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>

            <div className="mt-4">
              <p
                className={`font-mono text-3xl font-bold tracking-tight tabular-nums ${card.valueAccentClass}`}
              >
                {card.value}
              </p>
              <p className="mt-1 text-xs text-[#94A3B8] tabular-nums">
                {card.description}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
