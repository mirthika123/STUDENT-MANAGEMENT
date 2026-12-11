import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';
import { SortableTable } from './SortableTable';
import { EMPLOYEE_RECORDS } from '../data/employees';
import { STUDENT_RECORDS } from '../data/students';
import type { ColumnDef, Employee, SortConfig, Student } from '../types';

const studentColumns: ColumnDef<Student>[] = [
  { key: 'studentId', label: 'Student ID', sortType: 'string' },
  { key: 'name', label: 'Student Name', sortType: 'string' },
  { key: 'department', label: 'Department', sortType: 'string' },
  { key: 'year', label: 'Year', sortType: 'number' },
  { key: 'cgpa', label: 'CGPA', sortType: 'number' },
  { key: 'attendance', label: 'Attendance', sortType: 'number' },
  {
    key: 'placementEligible',
    label: 'Placement Eligibility',
    sortType: 'boolean',
    render: (value) => (value ? 'Eligible' : 'Not Eligible'),
  },
];

describe('SortableTable & Student Management Dashboard', () => {
  it('1. displays normal student records and 4 dynamic KPI cards correctly', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /student dashboard/i })
    ).toBeInTheDocument();

    const statsRegion = screen.getByRole('region', {
      name: /student summary statistics/i,
    });
    expect(within(statsRegion).getByText('Total Students')).toBeInTheDocument();
    expect(within(statsRegion).getByText('Average CGPA')).toBeInTheDocument();
    expect(
      within(statsRegion).getByText('Placement Eligible')
    ).toBeInTheDocument();
    expect(within(statsRegion).getByText('Departments')).toBeInTheDocument();

    const table = screen.getByRole('table');
    const rows = within(table).getAllByRole('row');
    // 1 header row + 18 student rows
    expect(rows).toHaveLength(19);
    expect(within(table).getByText('Aarav Sharma')).toBeInTheDocument();
    expect(within(table).getByText('Diya Nair')).toBeInTheDocument();
  });

  it('2 & 4. supports single-column ascending and descending sorting', () => {
    render(
      <SortableTable<Student>
        columns={studentColumns}
        data={STUDENT_RECORDS}
        rowKey={(row) => row.studentId}
      />
    );

    const nameHeaderBtn = screen.getByRole('button', {
      name: /sort by student name/i,
    });

    // 1st click -> ascending
    fireEvent.click(nameHeaderBtn);
    let bodyRows = within(screen.getByRole('table'))
      .getAllByRole('row')
      .slice(1);
    expect(within(bodyRows[0]).getByText('Aarav Sharma')).toBeInTheDocument();

    // 2nd click -> descending
    fireEvent.click(nameHeaderBtn);
    bodyRows = within(screen.getByRole('table')).getAllByRole('row').slice(1);
    expect(within(bodyRows[0]).getByText('Vikram Patel')).toBeInTheDocument();
  });

  it('3. supports multi-column sorting with priority indicators and removal', () => {
    render(
      <SortableTable<Student>
        columns={studentColumns}
        data={STUDENT_RECORDS}
        rowKey={(row) => row.studentId}
      />
    );

    // Primary sort: Department Ascending
    fireEvent.click(
      screen.getByRole('button', { name: /sort by department/i })
    );
    // Secondary sort: CGPA Ascending, then click again for Descending
    const cgpaBtn = screen.getByRole('button', { name: /sort by cgpa/i });
    fireEvent.click(cgpaBtn);
    fireEvent.click(cgpaBtn);

    const bodyRows = within(screen.getByRole('table'))
      .getAllByRole('row')
      .slice(1);

    // First group is AI & DS; highest CGPA in AI & DS is Diya Nair (9.68)
    expect(within(bodyRows[0]).getByText('AI & DS')).toBeInTheDocument();
    expect(within(bodyRows[0]).getByText('Diya Nair')).toBeInTheDocument();
    // Second in AI & DS is Ananya Verma (9.15)
    expect(within(bodyRows[1]).getByText('Ananya Verma')).toBeInTheDocument();

    // Priority indicators 1 and 2 are visible
    expect(screen.getByLabelText('Priority 1')).toHaveTextContent('1');
    expect(screen.getByLabelText('Priority 2')).toHaveTextContent('2');

    // Individual remove button removes Department sort and promotes CGPA to Priority 1
    fireEvent.click(
      screen.getByRole('button', { name: /remove department from sorting/i })
    );
    expect(
      screen.queryByRole('button', { name: /remove department from sorting/i })
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText('Priority 1')).toHaveTextContent('1');

    // Clear all removes all sorting rules
    fireEvent.click(screen.getByRole('button', { name: /clear all/i }));
    expect(
      screen.getByText(/default order/i)
    ).toBeInTheDocument();
  });

  it('5. displays the empty state when dataset is empty or filters match nothing', () => {
    render(
      <SortableTable<Student>
        columns={studentColumns}
        data={[]}
        emptyMessage="No student records found"
      />
    );

    expect(screen.getByText('No student records found')).toBeInTheDocument();
  });

  it('6. search (name, ID, email) and department/placement filters update the dashboard dynamically', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /student records/i })
    ).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(
      /search by student name, id or email/i
    );
    fireEvent.change(searchInput, { target: { value: 'Kulkarni' } });
    expect(screen.getByText('Rohan Kulkarni')).toBeInTheDocument();
    expect(screen.queryByText('Aarav Sharma')).not.toBeInTheDocument();

    // Search by email works too
    fireEvent.change(searchInput, {
      target: { value: 'diya.nair@university.edu' },
    });
    expect(screen.getByText('Diya Nair')).toBeInTheDocument();
    expect(screen.queryByText('Rohan Kulkarni')).not.toBeInTheDocument();

    // Clear filters via search clear button
    fireEvent.click(screen.getByRole('button', { name: /clear search query/i }));

    // Filter by Department = ECE and Placement = Not Eligible
    fireEvent.change(screen.getByLabelText(/filter by department/i), {
      target: { value: 'ECE' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Not Eligible' }));

    const table = screen.getByRole('table');
    const bodyRows = within(table).getAllByRole('row').slice(1);
    expect(bodyRows).toHaveLength(2);
    expect(within(table).getByText('Sneha Joshi')).toBeInTheDocument();
    expect(within(table).getByText('Rahul Banerjee')).toBeInTheDocument();

    // No match triggers empty state and Clear Filters resets
    fireEvent.change(searchInput, { target: { value: 'DOES_NOT_EXIST' } });
    expect(screen.getByText('No Student Records Found')).toBeInTheDocument();
    const emptyStatus = screen.getByRole('status');
    fireEvent.click(within(emptyStatus).getByRole('button', { name: /clear filters/i }));
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(19);
  });

  it('7. handles invalid sorting configurations, loading state, and error state safely', () => {
    const invalidSortConfig = [
      { key: 'unknown_column', direction: 'asc' },
      { key: 'cgpa', direction: 'invalid_dir' },
    ] as unknown as SortConfig[];

    const { rerender } = render(
      <SortableTable<Student>
        columns={studentColumns}
        data={STUDENT_RECORDS}
        sortConfig={invalidSortConfig}
        rowKey={(row) => row.studentId}
      />
    );

    // Table renders normally without crashing
    expect(screen.getByText('Aarav Sharma')).toBeInTheDocument();

    // Loading state renders accessible skeleton
    rerender(
      <SortableTable<Student>
        columns={studentColumns}
        data={STUDENT_RECORDS}
        loading={true}
      />
    );
    expect(screen.getByRole('status', { name: /loading records/i })).toBeInTheDocument();

    // Error state renders alert and functional retry button
    const onRetry = vi.fn();
    rerender(
      <SortableTable<Student>
        columns={studentColumns}
        data={STUDENT_RECORDS}
        error="Could not process student data"
        onRetry={onRetry}
      />
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Could not process student data'
    );
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('8. reuses the exact same SortableTable component with a second dataset (employees)', () => {
    const employeeColumns: ColumnDef<Employee>[] = [
      { key: 'employeeId', label: 'Employee ID', sortType: 'string' },
      { key: 'name', label: 'Full Name', sortType: 'string' },
      { key: 'department', label: 'Department', sortType: 'string' },
      { key: 'experienceYears', label: 'Experience', sortType: 'number' },
      { key: 'salaryUsd', label: 'Salary', sortType: 'number' },
    ];

    render(
      <SortableTable<Employee>
        columns={employeeColumns}
        data={EMPLOYEE_RECORDS}
        rowKey={(row) => row.employeeId}
      />
    );

    expect(screen.getByText('Dr. Ramesh Subramanian')).toBeInTheDocument();

    // Sort by Experience descending (click twice)
    const expBtn = screen.getByRole('button', { name: /sort by experience/i });
    fireEvent.click(expBtn);
    fireEvent.click(expBtn);

    const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1);
    expect(within(rows[0]).getByText('Dr. Ramesh Subramanian')).toBeInTheDocument();
  });

  it('9. allows adding a new student record and updates stats and table dynamically', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /add student/i }));
    const dialog = screen.getByRole('dialog', { name: /add student record/i });

    fireEvent.change(within(dialog).getByLabelText(/student name/i), {
      target: { value: 'Zoya Akhtar' },
    });
    fireEvent.change(within(dialog).getByLabelText(/university email/i), {
      target: { value: 'zoya.akhtar@university.edu' },
    });
    fireEvent.change(within(dialog).getByLabelText(/cgpa/i), {
      target: { value: '9.10' },
    });
    fireEvent.change(within(dialog).getByLabelText(/attendance/i), {
      target: { value: '94' },
    });

    fireEvent.click(within(dialog).getByRole('button', { name: /save student/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Zoya Akhtar')).toBeInTheDocument();
    expect(screen.getByText(/showing 19 of 19 student records/i)).toBeInTheDocument();
  });
});
