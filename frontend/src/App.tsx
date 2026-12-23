import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
} from 'react-router-dom';

import type { Employee } from './types';
import {
  getEmployees,
  getEmployeeById,
  addEmployee,
  updateEmployee,
  deleteEmployee,
} from './EmployeeService';

function Header() {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          Employee Management System
        </Link>
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="app-footer text-center py-3 mt-5">
      <div className="container">
        © 2026 Employee Management System
      </div>
    </footer>
  );
}

function ListEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadEmployees() {
    try {
      setLoading(true);
      setError('');

      const data = await getEmployees();
      setEmployees(data);
    } catch (err) {
      console.error('Error loading employees:', err);
      setError('Unable to load employees. Please check the backend connection.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadEmployees();
  }, []);

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this employee?'
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteEmployee(id);
      setEmployees((current) =>
        current.filter((employee) => employee.id !== id)
      );
    } catch (err) {
      console.error('Error deleting employee:', err);
      window.alert('Failed to delete employee. Please try again.');
    }
  }

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Employees</h2>
          <p className="text-muted mb-0">
            View and manage employee records
          </p>
        </div>

        <Link to="/add" className="btn btn-primary">
          + Add Employee
        </Link>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3 mb-0">Loading employees...</p>
            </div>
          ) : error ? (
            <div className="alert alert-danger m-3" role="alert">
              {error}
              <button
                type="button"
                className="btn btn-outline-danger btn-sm ms-3"
                onClick={() => void loadEmployees()}
              >
                Retry
              </button>
            </div>
          ) : employees.length === 0 ? (
            <div className="text-center py-5">
              <h5>No employees found</h5>
              <p className="text-muted">
                Add an employee to get started.
              </p>
              <Link to="/add" className="btn btn-primary">
                Add Employee
              </Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Department</th>
                    <th>Salary</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.id}>
                      <td>{employee.id}</td>
                      <td>{employee.fullName}</td>
                      <td>{employee.email}</td>
                      <td>{employee.phone}</td>
                      <td>{employee.department}</td>
                      <td>
                        {Number(employee.salary).toLocaleString('en-LK', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          <Link
                            to={`/edit/${employee.id}`}
                            className="btn btn-sm btn-outline-primary"
                          >
                            Edit
                          </Link>

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => void handleDelete(employee.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {!loading && !error && (
        <p className="text-muted mt-3">
          Total employees: {employees.length}
        </p>
      )}
    </div>
  );
}

function EmployeeForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [salary, setSalary] = useState('');

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit || !id) {
      return;
    }

    let cancelled = false;

    async function loadEmployee() {
      try {
        setLoading(true);
        setError('');

        const employee = await getEmployeeById(Number(id));

        if (cancelled) {
          return;
        }

        setFullName(employee.fullName);
        setEmail(employee.email);
        setPhone(employee.phone);
        setDepartment(employee.department);
        setSalary(String(employee.salary));
      } catch (err) {
        console.error('Error loading employee:', err);

        if (!cancelled) {
          setError('Unable to load this employee. Please check the backend connection.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadEmployee();

    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError('');

    const employeeData = {
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      department: department.trim(),
      salary: Number(salary),
    };

    if (
      !employeeData.fullName ||
      !employeeData.email ||
      !employeeData.phone ||
      !employeeData.department ||
      !salary.trim()
    ) {
      setError('Please complete all fields.');
      return;
    }

    if (!Number.isFinite(employeeData.salary) || employeeData.salary <= 0) {
      setError('Salary must be greater than zero.');
      return;
    }

    try {
      setSaving(true);

      if (isEdit && id) {
        await updateEmployee(Number(id), employeeData);
      } else {
        await addEmployee(employeeData);
      }

      navigate('/');
    } catch (err) {
      console.error('Error saving employee:', err);
      setError(
        'Unable to save the employee. Check your details and backend connection.'
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading employee details...</p>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="form-card mx-auto">
        <h2 className="fw-bold mb-4">
          {isEdit ? 'Update Employee' : 'Add Employee'}
        </h2>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="fullName" className="form-label">
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              className="form-control"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Enter full name"
              maxLength={100}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="form-control"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter email address"
              maxLength={150}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="phone" className="form-label">
              Phone
            </label>
            <input
              id="phone"
              type="tel"
              className="form-control"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Enter phone number"
              pattern="^\+?[0-9]{10,15}$"
              title="Enter 10 to 15 digits, optionally starting with +."
              maxLength={16}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="department" className="form-label">
              Department
            </label>
            <input
              id="department"
              type="text"
              className="form-control"
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              placeholder="Enter department"
              maxLength={80}
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="salary" className="form-label">
              Salary
            </label>
            <input
              id="salary"
              type="number"
              className="form-control"
              value={salary}
              onChange={(event) => setSalary(event.target.value)}
              placeholder="Enter salary"
              min="0.01"
              step="0.01"
              required
            />
          </div>

          <div className="d-flex gap-2">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : isEdit
                  ? 'Update Employee'
                  : 'Save Employee'}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/')}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />

        <main>
          <Routes>
            <Route path="/" element={<ListEmployees />} />
            <Route path="/add" element={<EmployeeForm />} />
            <Route path="/edit/:id" element={<EmployeeForm />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
