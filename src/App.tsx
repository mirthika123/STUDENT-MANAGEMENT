import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  MinusCircle,
  RefreshCw,
  UserPlus,
} from 'lucide-react';
import { AddStudentModal } from './components/AddStudentModal';
import { DashboardStats } from './components/DashboardStats';
import { FilterPanel } from './components/FilterPanel';
import { SearchBar } from './components/SearchBar';
import { Sidebar } from './components/Sidebar';
import { SortableTable } from './components/SortableTable';
import { TopBar } from './components/TopBar';
import { EMPLOYEE_RECORDS } from './data/employees';
import { STUDENT_RECORDS } from './data/students';
import type {
  ColumnDef,
  Employee,
  PlacementFilter,
  SortConfig,
  Student,
  WorkspaceView,
} from './types';
import {
  computeStudentStats,
  filterStudents,
  sortRecords,
} from './utils/sorting';

const STUDENT_DEPARTMENTS = ['IT', 'CSE', 'ECE', 'AI & DS'];
const FACULTY_DEPARTMENTS = ['IT', 'CSE', 'ECE', 'AI & DS', 'Administration'];

const DEFAULT_STUDENT_SORT: SortConfig[] = [
  { key: 'department', direction: 'asc' },
  { key: 'cgpa', direction: 'desc' },
  { key: 'name', direction: 'asc' },
];

const ACADEMIC_SORT: SortConfig[] = [
  { key: 'cgpa', direction: 'desc' },
  { key: 'attendance', direction: 'desc' },
];

const DEFAULT_FACULTY_SORT: SortConfig[] = [
  { key: 'department', direction: 'asc' },
  { key: 'experienceYears', direction: 'desc' },
];

function getInitialQueryState(): 'normal' | 'loading' | 'error' | 'empty' {
  if (typeof window === 'undefined') return 'normal';
  const stateParam = new URLSearchParams(window.location.search).get('state');
  if (
    stateParam === 'loading' ||
    stateParam === 'error' ||
    stateParam === 'empty'
  ) {
    return stateParam;
  }
  return 'normal';
}

const VIEW_META: Record<
  WorkspaceView,
  { title: string; breadcrumb: string }
> = {
  dashboard: { title: 'Student Dashboard', breadcrumb: 'Dashboard' },
  students: { title: 'Students', breadcrumb: 'Students' },
  'academic-records': {
    title: 'Academic Records',
    breadcrumb: 'Academic Records',
  },
  departments: { title: 'Departments', breadcrumb: 'Departments' },
  'placement-management': {
    title: 'Placement Management',
    breadcrumb: 'Placement Management',
  },
  reports: { title: 'Reports', breadcrumb: 'Reports' },
  settings: { title: 'Settings', breadcrumb: 'Settings' },
};

export default function App() {
  const initialQueryState = getInitialQueryState();

  const [activeView, setActiveView] = useState<WorkspaceView>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Live student dataset initialized from mock records
  const [students, setStudents] = useState<Student[]>(STUDENT_RECORDS);

  // Student filters & sorting
  const [studentSearch, setStudentSearch] = useState('');
  const [studentDepartment, setStudentDepartment] = useState('all');
  const [placementFilter, setPlacementFilter] = useState<PlacementFilter>('all');
  const [studentSort, setStudentSort] = useState<SortConfig[]>(
    DEFAULT_STUDENT_SORT
  );

  // Departments directory tab: Student Cohort vs Faculty & Staff (reusable dataset demo)
  const [directoryDataset, setDirectoryDataset] = useState<
    'students' | 'faculty'
  >('students');

  // Faculty filters & sorting (reusable second dataset)
  const [facultySearch, setFacultySearch] = useState('');
  const [facultyDepartment, setFacultyDepartment] = useState('all');
  const [facultySort, setFacultySort] = useState<SortConfig[]>(
    DEFAULT_FACULTY_SORT
  );

  // Settings preferences
  const [compactRows, setCompactRows] = useState(false);
  const [showStatsOnDirectory, setShowStatsOnDirectory] = useState(true);

  // Async loading & error simulation states
  const [loading, setLoading] = useState(initialQueryState === 'loading');
  const [error, setError] = useState<string | null>(
    initialQueryState === 'error'
      ? 'Unable to load student records from the registry. Please retry.'
      : null
  );
  const [forceEmpty, setForceEmpty] = useState(initialQueryState === 'empty');

  const refreshTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const handleSelectView = (view: WorkspaceView) => {
    setActiveView(view);
    if (view === 'academic-records') {
      setStudentSort(ACADEMIC_SORT);
      setPlacementFilter('all');
    } else if (view === 'placement-management') {
      setPlacementFilter('eligible');
      setStudentSort([{ key: 'cgpa', direction: 'desc' }]);
    } else if (view === 'dashboard' || view === 'students') {
      if (activeView === 'placement-management') {
        setPlacementFilter('all');
      }
    }
  };

  const handleRefresh = () => {
    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }
    setError(null);
    setForceEmpty(false);
    setLoading(true);
    refreshTimerRef.current = window.setTimeout(() => {
      setLoading(false);
      refreshTimerRef.current = null;
    }, 450);
  };

  const handleFocusSearch = () => {
    if (activeView === 'settings') {
      setActiveView('dashboard');
      window.setTimeout(() => searchInputRef.current?.focus(), 50);
    } else {
      searchInputRef.current?.focus();
    }
  };

  const studentColumns: ColumnDef<Student>[] = useMemo(
    () => [
      {
        key: 'studentId',
        label: 'Student ID',
        sortType: 'string',
        render: (value) => (
          <span className="font-mono text-xs font-medium text-[#60A5FA] tabular-nums">
            {String(value ?? '—')}
          </span>
        ),
      },
      {
        key: 'name',
        label: 'Student Name',
        sortType: 'string',
        render: (value) => {
          const fullName = String(value ?? '—');
          return (
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#3B82F6]/35 bg-[#3B82F6]/15 font-mono text-[10px] font-semibold text-[#60A5FA]"
              >
                {getInitials(fullName)}
              </span>
              <span className="font-medium text-[#F8FAFC]">{fullName}</span>
            </div>
          );
        },
      },
      {
        key: 'department',
        label: 'Department',
        sortType: 'string',
        render: (value) => (
          <span className="text-[#F8FAFC]">{String(value ?? '—')}</span>
        ),
      },
      {
        key: 'year',
        label: 'Academic Year',
        sortType: 'number',
        align: 'right',
        render: (value) => (
          <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
            {typeof value === 'number' ? `Year ${value}` : '—'}
          </span>
        ),
      },
      {
        key: 'cgpa',
        label: 'CGPA',
        sortType: 'number',
        align: 'right',
        render: (value) => (
          <span className="font-mono font-semibold text-[#F8FAFC] tabular-nums">
            {typeof value === 'number' ? value.toFixed(2) : '—'}
          </span>
        ),
      },
      {
        key: 'attendance',
        label: 'Attendance',
        sortType: 'number',
        align: 'right',
        render: (value) => {
          if (typeof value !== 'number') {
            return <span className="font-mono text-[#94A3B8]">—</span>;
          }
          const barColor =
            value >= 85
              ? 'bg-[#22C55E]'
              : value >= 75
                ? 'bg-[#3B82F6]'
                : 'bg-[#F59E0B]';
          const textColor =
            value < 75 ? 'text-[#F59E0B]' : 'text-[#94A3B8]';
          return (
            <div className="inline-flex items-center justify-end gap-2">
              <div
                aria-hidden="true"
                className="h-1.5 w-10 overflow-hidden rounded-full bg-[#0B1220]"
              >
                <div
                  className={`h-full rounded-full ${barColor}`}
                  style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
                />
              </div>
              <span className={`font-mono text-xs tabular-nums ${textColor}`}>
                {`${value.toFixed(1)}%`}
              </span>
            </div>
          );
        },
      },
      {
        key: 'placementEligible',
        label: 'Placement Eligibility',
        sortType: 'boolean',
        render: (value) => {
          const eligible = Boolean(value);
          return eligible ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22C55E]/30 bg-[#22C55E]/15 px-2.5 py-0.5 text-xs font-medium text-[#22C55E]">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Eligible</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EF4444]/30 bg-[#EF4444]/15 px-2.5 py-0.5 text-xs font-medium text-[#EF4444]">
              <MinusCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Not Eligible</span>
            </span>
          );
        },
      },
      {
        key: 'email',
        label: 'Email',
        sortType: 'string',
        render: (value) => (
          <span className="text-[#94A3B8]">{String(value ?? '—')}</span>
        ),
      },
    ],
    []
  );

  const facultyColumns: ColumnDef<Employee>[] = useMemo(
    () => [
      {
        key: 'employeeId',
        label: 'Employee ID',
        sortType: 'string',
        render: (value) => (
          <span className="font-mono text-xs font-medium text-[#60A5FA] tabular-nums">
            {String(value ?? '—')}
          </span>
        ),
      },
      {
        key: 'name',
        label: 'Full Name',
        sortType: 'string',
        render: (value) => (
          <span className="font-medium text-[#F8FAFC]">
            {String(value ?? '—')}
          </span>
        ),
      },
      {
        key: 'department',
        label: 'Department',
        sortType: 'string',
      },
      {
        key: 'role',
        label: 'Role',
        sortType: 'string',
        render: (value) => (
          <span className="text-[#94A3B8]">{String(value ?? '—')}</span>
        ),
      },
      {
        key: 'experienceYears',
        label: 'Experience',
        sortType: 'number',
        align: 'right',
        render: (value) => (
          <span className="font-mono text-[#94A3B8] tabular-nums">
            {typeof value === 'number' ? `${value} yrs` : '—'}
          </span>
        ),
      },
      {
        key: 'salaryUsd',
        label: 'Annual Salary',
        sortType: 'number',
        align: 'right',
        render: (value) => (
          <span className="font-mono font-semibold text-[#F8FAFC] tabular-nums">
            {typeof value === 'number'
              ? `$${value.toLocaleString('en-US')}`
              : '—'}
          </span>
        ),
      },
      {
        key: 'active',
        label: 'Status',
        sortType: 'boolean',
        render: (value) =>
          value ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#22C55E]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Active</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[#F59E0B]">
              <MinusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>On Leave</span>
            </span>
          ),
      },
    ],
    []
  );

  const filteredStudents = useMemo(() => {
    if (forceEmpty) return [];
    return filterStudents(students, {
      searchQuery: studentSearch,
      department: studentDepartment,
      placementFilter,
    });
  }, [forceEmpty, students, studentSearch, studentDepartment, placementFilter]);

  const studentStats = useMemo(
    () => computeStudentStats(filteredStudents),
    [filteredStudents]
  );

  const departmentSummaries = useMemo(() => {
    return STUDENT_DEPARTMENTS.map((dept) => {
      const members = students.filter((s) => s.department === dept);
      const deptStats = computeStudentStats(members);
      return {
        department: dept,
        count: deptStats.totalStudents,
        averageCgpa: deptStats.averageCgpa,
        eligibleCount: deptStats.eligibleCount,
      };
    });
  }, [students]);

  const hasStudentFilters =
    studentSearch.trim() !== '' ||
    studentDepartment !== 'all' ||
    placementFilter !== 'all' ||
    forceEmpty;

  const clearStudentFilters = () => {
    setStudentSearch('');
    setStudentDepartment('all');
    setPlacementFilter('all');
    setForceEmpty(false);
  };

  const filteredFaculty = useMemo(() => {
    if (forceEmpty) return [];
    const q = facultySearch.trim().toLowerCase();
    return EMPLOYEE_RECORDS.filter((emp) => {
      if (q) {
        const matchesName = emp.name.toLowerCase().includes(q);
        const matchesId = emp.employeeId.toLowerCase().includes(q);
        if (!matchesName && !matchesId) return false;
      }
      if (facultyDepartment !== 'all' && emp.department !== facultyDepartment) {
        return false;
      }
      return true;
    });
  }, [forceEmpty, facultySearch, facultyDepartment]);

  const hasFacultyFilters =
    facultySearch.trim() !== '' || facultyDepartment !== 'all' || forceEmpty;

  const clearFacultyFilters = () => {
    setFacultySearch('');
    setFacultyDepartment('all');
    setForceEmpty(false);
  };

  const handleExportCsv = () => {
    if (activeView === 'departments' && directoryDataset === 'faculty') {
      const sorted = sortRecords(filteredFaculty, facultySort, facultyColumns);
      const headers = [
        'Employee ID',
        'Full Name',
        'Department',
        'Role',
        'Experience (Years)',
        'Annual Salary (USD)',
        'Status',
        'Email',
      ];
      const rows = sorted.map((e) => [
        e.employeeId,
        e.name,
        e.department,
        e.role,
        e.experienceYears,
        e.salaryUsd,
        e.active ? 'Active' : 'On Leave',
        e.email,
      ]);
      downloadCsv('faculty-records.csv', headers, rows);
      return;
    }

    const sorted = sortRecords(filteredStudents, studentSort, studentColumns);
    const headers = [
      'Student ID',
      'Student Name',
      'Department',
      'Year',
      'CGPA',
      'Attendance (%)',
      'Placement Eligibility',
      'Email',
    ];
    const rows = sorted.map((s) => [
      s.studentId,
      s.name,
      s.department,
      s.year,
      s.cgpa !== null ? s.cgpa.toFixed(2) : '',
      s.attendance !== null ? s.attendance.toFixed(1) : '',
      s.placementEligible ? 'Eligible' : 'Not Eligible',
      s.email,
    ]);
    downloadCsv('student-records.csv', headers, rows);
  };

  const showingFacultyTable =
    activeView === 'departments' && directoryDataset === 'faculty';

  const currentMeta = VIEW_META[activeView];

  return (
    <div className="flex min-h-screen bg-[#0B1220] text-[#F8FAFC]">
      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-[#0F172A]">
        <TopBar
          pageTitle={currentMeta.title}
          breadcrumbLabel={currentMeta.breadcrumb}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onFocusSearch={handleFocusSearch}
          onNavigate={handleSelectView}
          onRefresh={handleRefresh}
          onExportCsv={handleExportCsv}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {/* Show the 4 Dynamic KPI Cards on Dashboard, Students, Academic, Placement, and Reports */}
          {(activeView === 'dashboard' ||
            (activeView === 'students' && showStatsOnDirectory) ||
            activeView === 'academic-records' ||
            activeView === 'placement-management' ||
            activeView === 'reports') && (
            <DashboardStats
              stats={studentStats}
              totalDatasetCount={students.length}
              isFiltered={hasStudentFilters}
            />
          )}

          {/* Department Overview Cards + Dataset Switcher on Departments View */}
          {activeView === 'departments' && (
            <section
              aria-label="Department breakdown"
              className="space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                    Academic Departments
                  </h2>
                  <p className="text-xs text-[#94A3B8]">
                    Select a stream to filter records, or switch between Student
                    and Faculty datasets.
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Switch directory dataset"
                  className="inline-flex h-10 items-center rounded-xl border border-[#26364F] bg-[#111C32] p-1"
                >
                  <button
                    type="button"
                    aria-pressed={directoryDataset === 'students'}
                    onClick={() => setDirectoryDataset('students')}
                    className={`h-8 rounded-lg px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#60A5FA] ${
                      directoryDataset === 'students'
                        ? 'bg-[#3B82F6] text-white'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    Student Records ({students.length})
                  </button>
                  <button
                    type="button"
                    aria-pressed={directoryDataset === 'faculty'}
                    onClick={() => setDirectoryDataset('faculty')}
                    className={`h-8 rounded-lg px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#60A5FA] ${
                      directoryDataset === 'faculty'
                        ? 'bg-[#3B82F6] text-white'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    Faculty &amp; Staff ({EMPLOYEE_RECORDS.length})
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {departmentSummaries.map((item) => {
                  const isSelected =
                    !showingFacultyTable &&
                    studentDepartment === item.department;
                  return (
                    <button
                      key={item.department}
                      type="button"
                      onClick={() => {
                        if (showingFacultyTable) {
                          setFacultyDepartment((prev) =>
                            prev === item.department ? 'all' : item.department
                          );
                        } else {
                          setStudentDepartment((prev) =>
                            prev === item.department ? 'all' : item.department
                          );
                        }
                      }}
                      className={`flex flex-col rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#60A5FA] ${
                        isSelected
                          ? 'border-[#3B82F6] bg-[#1E2F4D] shadow-md shadow-[#3B82F6]/15'
                          : 'border-[#26364F] bg-gradient-to-br from-[#17243B] to-[#111C32] hover:border-[#3B82F6]/50'
                      }`}
                    >
                      <span className="text-sm font-semibold text-[#F8FAFC]">
                        {item.department}
                      </span>
                      <div className="mt-3 flex items-baseline justify-between">
                        <span className="font-mono text-2xl font-bold text-[#60A5FA] tabular-nums">
                          {item.count}
                        </span>
                        <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
                          Avg {item.averageCgpa?.toFixed(2) ?? '—'} ·{' '}
                          {item.eligibleCount} eligible
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Reports Quick Action Strip */}
          {activeView === 'reports' && (
            <section
              aria-label="Report generation actions"
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#26364F] bg-gradient-to-r from-[#17243B] to-[#111C32] p-5"
            >
              <div>
                <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                  Cohort Export &amp; Summary Report
                </h2>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Export the currently filtered and multi-column sorted dataset
                  as a clean CSV spreadsheet.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#26364F] bg-[#0F172A] px-3.5 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#3B82F6]/60 hover:bg-[#1E2F4D] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                  <span>Sync Data</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#3B82F6] px-4 text-xs font-medium text-white transition-colors hover:bg-[#2563EB] focus-visible:outline-2 focus-visible:outline-[#60A5FA]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download CSV</span>
                </button>
              </div>
            </section>
          )}

          {/* Settings View */}
          {activeView === 'settings' ? (
            <section
              aria-label="Dashboard display settings"
              className="rounded-xl border border-[#26364F] bg-[#17243B] p-6 shadow-md shadow-[#0B1220]/40"
            >
              <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                Workspace &amp; Table Preferences
              </h2>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Configure how records and statistics appear across your dashboard.
              </p>

              <div className="mt-6 divide-y divide-[#26364F]">
                <div className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-sm font-medium text-[#F8FAFC]">
                      Compact Table Density
                    </p>
                    <p className="text-xs text-[#94A3B8]">
                      Reduce vertical row padding to fit more records on screen.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={compactRows}
                    onClick={() => setCompactRows((prev) => !prev)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] ${
                      compactRows ? 'bg-[#3B82F6]' : 'bg-[#26364F]'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        compactRows ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-sm font-medium text-[#F8FAFC]">
                      Show KPI Cards on Students View
                    </p>
                    <p className="text-xs text-[#94A3B8]">
                      Keep summary statistics pinned above the directory table.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showStatsOnDirectory}
                    onClick={() => setShowStatsOnDirectory((prev) => !prev)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] ${
                      showStatsOnDirectory ? 'bg-[#3B82F6]' : 'bg-[#26364F]'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        showStatsOnDirectory ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
                  <div>
                    <p className="text-sm font-medium text-[#F8FAFC]">
                      Reset Sorting &amp; Filters
                    </p>
                    <p className="text-xs text-[#94A3B8]">
                      Restore the default Department (Asc) and CGPA (Desc) sort
                      order.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      clearStudentFilters();
                      setStudentSort(DEFAULT_STUDENT_SORT);
                      setActiveView('dashboard');
                    }}
                    className="inline-flex h-10 items-center rounded-xl bg-[#3B82F6] px-4 text-xs font-medium text-white transition-colors hover:bg-[#2563EB] focus-visible:outline-2 focus-visible:outline-[#60A5FA]"
                  >
                    Reset &amp; Open Dashboard
                  </button>
                </div>
              </div>
            </section>
          ) : showingFacultyTable ? (
            <>
              <section
                aria-label="Search and filter faculty records"
                className="flex flex-col gap-3 rounded-xl border border-[#26364F] bg-[#17243B] p-4 shadow-md shadow-[#0B1220]/30 lg:flex-row lg:items-center lg:justify-between"
              >
                <SearchBar
                  id="faculty-search-input"
                  inputRef={searchInputRef}
                  value={facultySearch}
                  onChange={setFacultySearch}
                  placeholder="Search by faculty name or ID..."
                  label="Search faculty by name or ID"
                />

                <FilterPanel
                  department={facultyDepartment}
                  departments={FACULTY_DEPARTMENTS}
                  onDepartmentChange={setFacultyDepartment}
                  showPlacementFilter={false}
                  hasActiveFilters={hasFacultyFilters}
                  onClearFilters={clearFacultyFilters}
                />
              </section>

              <section aria-label="Faculty and staff records table">
                <SortableTable<Employee>
                  columns={facultyColumns}
                  data={filteredFaculty}
                  sortConfig={facultySort}
                  onSortChange={setFacultySort}
                  loading={loading}
                  error={error}
                  onRetry={handleRefresh}
                  compact={compactRows}
                  emptyMessage="No faculty records found"
                  emptyDescription="No faculty or staff members match your current search or department filter."
                  emptyAction={
                    hasFacultyFilters
                      ? { label: 'Clear filters', onClick: clearFacultyFilters }
                      : undefined
                  }
                  rowKey={(row) => row.employeeId}
                  caption="University faculty and administrative staff directory"
                />

                {!loading && !error && (
                  <p className="mt-3 text-xs text-[#94A3B8] tabular-nums">
                    Showing {filteredFaculty.length} of{' '}
                    {EMPLOYEE_RECORDS.length} faculty &amp; staff records
                  </p>
                )}
              </section>
            </>
          ) : (
            <section
              aria-label="Student management section"
              className="animate-fade-in space-y-4"
            >
              {/* Section Heading + Subtitle + Primary Actions */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold tracking-tight text-[#F8FAFC]">
                    Student Records
                  </h2>
                  <p className="mt-0.5 text-sm text-[#94A3B8]">
                    Manage, search and organize student information.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleRefresh}
                    aria-label="Refresh records"
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#26364F] bg-[#17243B] px-3.5 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#3B82F6]/60 hover:bg-[#1E2F4D] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 text-[#60A5FA] ${
                        loading ? 'animate-spin' : ''
                      }`}
                      aria-hidden="true"
                    />
                    <span>Refresh</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportCsv}
                    aria-label="Export CSV"
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#26364F] bg-[#17243B] px-3.5 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#3B82F6]/60 hover:bg-[#1E2F4D] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                    <span>Export CSV</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAddModalOpen(true)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#3B82F6] px-4 text-xs font-medium text-white shadow-sm shadow-[#3B82F6]/25 transition-colors hover:bg-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Student</span>
                  </button>
                </div>
              </div>

              {/* Search and Filter Toolbar */}
              <div
                aria-label="Search and filter student records"
                className="flex flex-col gap-3 rounded-xl border border-[#26364F] bg-[#17243B] p-4 shadow-md shadow-[#0B1220]/30 lg:flex-row lg:items-center lg:justify-between"
              >
                <SearchBar
                  id="student-search-input"
                  inputRef={searchInputRef}
                  value={studentSearch}
                  onChange={setStudentSearch}
                  placeholder="Search by student name, ID or email..."
                  label="Search students by name, ID or email"
                />

                <FilterPanel
                  department={studentDepartment}
                  departments={STUDENT_DEPARTMENTS}
                  onDepartmentChange={setStudentDepartment}
                  placementFilter={placementFilter}
                  onPlacementFilterChange={setPlacementFilter}
                  showPlacementFilter
                  hasActiveFilters={hasStudentFilters}
                  onClearFilters={clearStudentFilters}
                />
              </div>

              {/* Sortable Data Table */}
              <div>
                <SortableTable<Student>
                  columns={studentColumns}
                  data={filteredStudents}
                  sortConfig={studentSort}
                  onSortChange={setStudentSort}
                  loading={loading}
                  error={error}
                  onRetry={handleRefresh}
                  compact={compactRows}
                  emptyMessage="No Student Records Found"
                  emptyDescription="There are currently no records matching your selection."
                  emptyAction={
                    hasStudentFilters
                      ? { label: 'Clear Filters', onClick: clearStudentFilters }
                      : undefined
                  }
                  rowKey={(row) => row.studentId}
                  caption="Student academic and placement eligibility records"
                />

                {!loading && !error && (
                  <p className="mt-3 text-xs text-[#94A3B8] tabular-nums">
                    Showing {filteredStudents.length} of {students.length}{' '}
                    student records
                  </p>
                )}
              </div>
            </section>
          )}
        </main>
      </div>

      <AddStudentModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAddStudent={(newStudent) =>
          setStudents((prev) => [newStudent, ...prev])
        }
        existingIds={students.map((s) => s.studentId)}
      />
    </div>
  );
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
) {
  const escapeCell = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
