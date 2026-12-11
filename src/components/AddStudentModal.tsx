import { useEffect, useState, type FormEvent } from 'react';
import { UserPlus, X } from 'lucide-react';
import type { Department, Student } from '../types';

interface AddStudentModalProps {
  open: boolean;
  onClose: () => void;
  onAddStudent: (student: Student) => void;
  existingIds: string[];
}

const DEPARTMENTS: Department[] = ['IT', 'CSE', 'ECE', 'AI & DS'];

export function AddStudentModal({
  open,
  onClose,
  onAddStudent,
  existingIds,
}: AddStudentModalProps) {
  const [studentId, setStudentId] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState<Department>('CSE');
  const [year, setYear] = useState('3');
  const [cgpa, setCgpa] = useState('');
  const [attendance, setAttendance] = useState('');
  const [placementEligible, setPlacementEligible] = useState(true);
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const nextNumber = existingIds.length + 1;
    const suggestedId = `STU-2026-${String(nextNumber).padStart(3, '0')}`;
    setStudentId(suggestedId);
    setName('');
    setDepartment('CSE');
    setYear('3');
    setCgpa('');
    setAttendance('');
    setPlacementEligible(true);
    setEmail('');
    setFormError(null);
  }, [open, existingIds.length]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedId = studentId.trim();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedId || !trimmedName || !trimmedEmail) {
      setFormError('Student ID, Student Name, and Email are required.');
      return;
    }

    if (existingIds.some((id) => id.toLowerCase() === trimmedId.toLowerCase())) {
      setFormError(`Student ID "${trimmedId}" already exists.`);
      return;
    }

    const parsedYear = Number(year);
    const parsedCgpa = cgpa.trim() === '' ? null : Number(cgpa);
    const parsedAttendance = attendance.trim() === '' ? null : Number(attendance);

    if (
      parsedCgpa !== null &&
      (Number.isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10)
    ) {
      setFormError('CGPA must be a number between 0 and 10.');
      return;
    }

    if (
      parsedAttendance !== null &&
      (Number.isNaN(parsedAttendance) ||
        parsedAttendance < 0 ||
        parsedAttendance > 100)
    ) {
      setFormError('Attendance must be between 0% and 100%.');
      return;
    }

    onAddStudent({
      studentId: trimmedId,
      name: trimmedName,
      department,
      year: parsedYear,
      cgpa: parsedCgpa,
      attendance: parsedAttendance,
      placementEligible,
      email: trimmedEmail,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1220]/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-student-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#26364F] bg-[#17243B] shadow-2xl shadow-[#0B1220]">
        <div className="flex items-center justify-between border-b border-[#26364F] bg-[#111C32] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3B82F6]/15 text-[#60A5FA]">
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2
              id="add-student-title"
              className="font-display text-base font-semibold text-[#F8FAFC]"
            >
              Add Student Record
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Add Student modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#1E2F4D] hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-2.5 text-xs font-medium text-[#EF4444]"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-student-id"
                className="block text-xs font-medium text-[#94A3B8]"
              >
                Student ID
              </label>
              <input
                id="new-student-id"
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
                className="mt-1.5 h-10 w-full rounded-xl border border-[#26364F] bg-[#0F172A] px-3 font-mono text-sm text-[#F8FAFC] focus-visible:border-[#3B82F6] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
              />
            </div>

            <div>
              <label
                htmlFor="new-student-name"
                className="block text-xs font-medium text-[#94A3B8]"
              >
                Student Name
              </label>
              <input
                id="new-student-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Riya Kulkarni"
                required
                className="mt-1.5 h-10 w-full rounded-xl border border-[#26364F] bg-[#0F172A] px-3 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus-visible:border-[#3B82F6] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
              />
            </div>

            <div>
              <label
                htmlFor="new-student-dept"
                className="block text-xs font-medium text-[#94A3B8]"
              >
                Department
              </label>
              <select
                id="new-student-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value as Department)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#26364F] bg-[#0F172A] px-3 text-sm text-[#F8FAFC] focus-visible:border-[#3B82F6] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="new-student-year"
                className="block text-xs font-medium text-[#94A3B8]"
              >
                Academic Year
              </label>
              <select
                id="new-student-year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#26364F] bg-[#0F172A] px-3 text-sm text-[#F8FAFC] focus-visible:border-[#3B82F6] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
              >
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="new-student-cgpa"
                className="block text-xs font-medium text-[#94A3B8]"
              >
                CGPA (0–10, optional)
              </label>
              <input
                id="new-student-cgpa"
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                placeholder="8.75"
                className="mt-1.5 h-10 w-full rounded-xl border border-[#26364F] bg-[#0F172A] px-3 font-mono text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus-visible:border-[#3B82F6] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
              />
            </div>

            <div>
              <label
                htmlFor="new-student-attendance"
                className="block text-xs font-medium text-[#94A3B8]"
              >
                Attendance % (0–100)
              </label>
              <input
                id="new-student-attendance"
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={attendance}
                onChange={(e) => setAttendance(e.target.value)}
                placeholder="90"
                className="mt-1.5 h-10 w-full rounded-xl border border-[#26364F] bg-[#0F172A] px-3 font-mono text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus-visible:border-[#3B82F6] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="new-student-email"
              className="block text-xs font-medium text-[#94A3B8]"
            >
              University Email
            </label>
            <input
              id="new-student-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="riya.kulkarni@university.edu"
              required
              className="mt-1.5 h-10 w-full rounded-xl border border-[#26364F] bg-[#0F172A] px-3 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus-visible:border-[#3B82F6] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#26364F] bg-[#0F172A] px-4 py-3">
            <label
              htmlFor="new-student-eligible"
              className="text-xs font-medium text-[#F8FAFC]"
            >
              Placement Eligibility
            </label>
            <input
              id="new-student-eligible"
              type="checkbox"
              checked={placementEligible}
              onChange={(e) => setPlacementEligible(e.target.checked)}
              className="h-4 w-4 rounded border-[#26364F] bg-[#17243B] accent-[#3B82F6]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#26364F] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center rounded-xl border border-[#26364F] bg-[#0F172A] px-4 text-xs font-medium text-[#F8FAFC] transition-colors hover:bg-[#1E2F4D] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#3B82F6] px-4 text-xs font-medium text-white transition-colors hover:bg-[#2563EB] focus-visible:outline-2 focus-visible:outline-[#60A5FA]"
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Student</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
