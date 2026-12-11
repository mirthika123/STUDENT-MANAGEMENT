import test from 'node:test';
import assert from 'node:assert/strict';
import { STUDENT_RECORDS } from '../data/students';
import { EMPLOYEE_RECORDS } from '../data/employees';
import type { ColumnDef, Employee, SortConfig, Student } from '../types';
import {
  computeStudentStats,
  filterStudents,
  sanitizeSortConfig,
  sortRecords,
  toggleColumnSort,
} from './sorting';

const studentColumns: ColumnDef<Student>[] = [
  { key: 'studentId', label: 'Student ID', sortType: 'string' },
  { key: 'name', label: 'Student Name', sortType: 'string' },
  { key: 'department', label: 'Department', sortType: 'string' },
  { key: 'year', label: 'Year', sortType: 'number' },
  { key: 'cgpa', label: 'CGPA', sortType: 'number' },
  { key: 'attendance', label: 'Attendance', sortType: 'number' },
  { key: 'placementEligible', label: 'Placement Eligibility', sortType: 'boolean' },
  { key: 'email', label: 'Email', sortType: 'string' },
];

test('sorts single column ascending and descending for numbers and strings', () => {
  const byNameAsc = sortRecords(
    STUDENT_RECORDS,
    [{ key: 'name', direction: 'asc' }],
    studentColumns
  );
  assert.equal(byNameAsc[0].name, 'Aarav Sharma');
  assert.equal(byNameAsc[byNameAsc.length - 1].name, 'Vikram Patel');

  const byCgpaDesc = sortRecords(
    STUDENT_RECORDS,
    [{ key: 'cgpa', direction: 'desc' }],
    studentColumns
  );
  assert.equal(byCgpaDesc[0].name, 'Diya Nair');
  assert.equal(byCgpaDesc[0].cgpa, 9.68);
  // Empty/null CGPA must always stay at the bottom
  assert.equal(byCgpaDesc[byCgpaDesc.length - 1].cgpa, null);
});

test('multi-column sort orders by Department ascending then CGPA descending', () => {
  const sorted = sortRecords(
    STUDENT_RECORDS,
    [
      { key: 'department', direction: 'asc' },
      { key: 'cgpa', direction: 'desc' },
    ],
    studentColumns
  );

  // First department alphabetically is AI & DS; highest CGPA in AI & DS is Diya Nair (9.68)
  assert.equal(sorted[0].department, 'AI & DS');
  assert.equal(sorted[0].name, 'Diya Nair');
  assert.equal(sorted[1].department, 'AI & DS');
  assert.equal(sorted[1].cgpa, 9.15);

  // Within CSE, null CGPA (Devansh Gupta) is pushed after numeric CGPAs
  const cseRows = sorted.filter((s) => s.department === 'CSE');
  assert.equal(cseRows[0].name, 'Aarav Sharma');
  assert.equal(cseRows[cseRows.length - 1].cgpa, null);
});

test('handles empty values consistently at the bottom in both asc and desc', () => {
  const mixed = [
    { id: '1', score: null },
    { id: '2', score: 8.5 },
    { id: '3', score: undefined },
    { id: '4', score: 9.2 },
    { id: '5', score: '' as unknown as number },
  ];
  const cols: ColumnDef<(typeof mixed)[number]>[] = [
    { key: 'id', label: 'ID', sortType: 'string' },
    { key: 'score', label: 'Score', sortType: 'number' },
  ];

  const asc = sortRecords(mixed, [{ key: 'score', direction: 'asc' }], cols);
  assert.equal(asc[0].id, '2');
  assert.equal(asc[1].id, '4');

  const desc = sortRecords(mixed, [{ key: 'score', direction: 'desc' }], cols);
  assert.equal(desc[0].id, '4');
  assert.equal(desc[1].id, '2');
});

test('handles invalid sort configurations safely without throwing', () => {
  const malformed = [
    { key: 'nonExistentField', direction: 'asc' },
    { key: 'cgpa', direction: 'sideways' },
    null,
    undefined,
  ] as unknown as SortConfig[];

  const sanitized = sanitizeSortConfig(malformed, studentColumns);
  assert.deepEqual(sanitized, []);

  const result = sortRecords(STUDENT_RECORDS, malformed, studentColumns);
  assert.equal(result.length, STUDENT_RECORDS.length);
  assert.equal(result[0].studentId, STUDENT_RECORDS[0].studentId);
});

test('toggleColumnSort cycles none -> asc -> desc -> removed', () => {
  let sort: SortConfig[] = [];
  sort = toggleColumnSort(sort, 'department');
  assert.deepEqual(sort, [{ key: 'department', direction: 'asc' }]);

  sort = toggleColumnSort(sort, 'cgpa');
  assert.deepEqual(sort, [
    { key: 'department', direction: 'asc' },
    { key: 'cgpa', direction: 'asc' },
  ]);

  sort = toggleColumnSort(sort, 'cgpa');
  assert.deepEqual(sort, [
    { key: 'department', direction: 'asc' },
    { key: 'cgpa', direction: 'desc' },
  ]);

  sort = toggleColumnSort(sort, 'cgpa');
  assert.deepEqual(sort, [{ key: 'department', direction: 'asc' }]);
});

test('filters students by search query, department, and placement eligibility', () => {
  const bySearch = filterStudents(STUDENT_RECORDS, {
    searchQuery: 'STU-2026-002',
    department: 'all',
    placementFilter: 'all',
  });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].name, 'Diya Nair');

  const byEmail = filterStudents(STUDENT_RECORDS, {
    searchQuery: 'rohan.kulkarni@university.edu',
    department: 'all',
    placementFilter: 'all',
  });
  assert.equal(byEmail.length, 1);
  assert.equal(byEmail[0].studentId, 'STU-2026-003');

  const byDeptAndEligibility = filterStudents(STUDENT_RECORDS, {
    searchQuery: '',
    department: 'ECE',
    placementFilter: 'eligible',
  });
  assert.equal(
    byDeptAndEligibility.every(
      (s) => s.department === 'ECE' && s.placementEligible
    ),
    true
  );
  assert.equal(byDeptAndEligibility.length, 2);
});

test('computes student dashboard statistics accurately', () => {
  const stats = computeStudentStats(STUDENT_RECORDS);
  assert.equal(stats.totalStudents, 18);
  assert.equal(stats.eligibleCount, 13);
  assert.equal(stats.departmentCount, 4);
  assert.ok(stats.averageCgpa !== null && stats.averageCgpa > 8.4 && stats.averageCgpa < 8.6);
});

test('sortRecords works identically on a second dataset (employees)', () => {
  const employeeColumns: ColumnDef<Employee>[] = [
    { key: 'employeeId', label: 'Employee ID', sortType: 'string' },
    { key: 'name', label: 'Full Name', sortType: 'string' },
    { key: 'department', label: 'Department', sortType: 'string' },
    { key: 'experienceYears', label: 'Experience', sortType: 'number' },
  ];

  const sorted = sortRecords(
    EMPLOYEE_RECORDS,
    [
      { key: 'department', direction: 'asc' },
      { key: 'experienceYears', direction: 'desc' },
    ],
    employeeColumns
  );
  assert.equal(sorted[0].department, 'Administration');
  assert.equal(sorted[0].experienceYears, 10);
});
