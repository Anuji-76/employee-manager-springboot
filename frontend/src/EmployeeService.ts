import axios from 'axios';
import type { Employee } from './types';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:8081/api/employees';

export async function getEmployees(): Promise<Employee[]> {
  const response = await axios.get<Employee[]>(API_URL);
  return response.data;
}

export async function getEmployeeById(id: number): Promise<Employee> {
  const response = await axios.get<Employee>(`${API_URL}/${id}`);
  return response.data;
}

export async function addEmployee(
  employee: Omit<Employee, 'id'>
): Promise<Employee> {
  const response = await axios.post<Employee>(API_URL, employee);
  return response.data;
}

export async function updateEmployee(
  id: number,
  employee: Omit<Employee, 'id'>
): Promise<Employee> {
  const response = await axios.put<Employee>(
    `${API_URL}/${id}`,
    employee
  );
  return response.data;
}

export async function deleteEmployee(id: number): Promise<void> {
  await axios.delete(`${API_URL}/${id}`);
}