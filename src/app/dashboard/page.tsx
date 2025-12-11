'use client';

import React, { useEffect, useState } from 'react';
import { getToken, logoutUser } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { API_BASE } from '@/lib/config';

// --------------------
// Types
// --------------------
interface Position {
  position_id?: number;
  position_code: string;
  position_name: string;
  department?: string;
  salary?: string;
  location?: string;
  status?: string;
}

export default function DashboardPage() {
  const router = useRouter();

  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [employeeID, setEmployeeID] = useState('');
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  const [department, setDepartment] = useState('');
  const [salary, setSalary] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('');

  // --------------------
  // Helpers
  // --------------------
  function authHeaders() {
    const token = getToken();
    return {
      'Content-Type': 'application/json',
      Authorization: token ? `Bearer ${token}` : '',
    };
  }

  function resetForm() {
    setEditingId(null);
    setEmployeeID('');
    setName('');
    setDepartment('');
    setSalary('');
    setLocation('');
    setStatus('');
  }

  // --------------------
  // Fetch positions on mount
  // --------------------
  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push('/login');
      return;
    }
    fetchPositions();
  }, []); // eslint-disable-line

  async function fetchPositions() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/positions`, {
        method: 'GET',
        headers: authHeaders(),
      });

      if (res.status === 401) {
        logoutUser();
        router.push('/login');
        return;
      }

      const data = await res.json();

      // normalize fields
      const normalized = (data.positions || data.data || data).map((item: any) => ({
        position_id: item.position_id ?? item.positions_id,
        position_code: item.position_code ?? item.positions_code,
        position_name: item.position_name ?? item.positions_name,
        department: item.department ?? '',
        salary: item.salary ?? '',
        location: item.location ?? '',
        status: item.status ?? '',
      }));

      setPositions(normalized);
    } catch (e: any) {
      setError(e.message || 'Failed to fetch positions');
    } finally {
      setLoading(false);
    }
  }

  // --------------------
  // Create / Update
  // --------------------
  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const payload = {
      position_code: employeeID,
      position_name: name,
      department,
      salary,
      location,
      status,
    };

    try {
      const url = editingId ? `${API_BASE}/positions/${editingId}` : `${API_BASE}/positions`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        logoutUser();
        router.push('/login');
        return;
      }

      if (!res.ok) throw new Error('Failed to save');

      const result = await res.json();

      // Update local state immediately
      if (!editingId) {
        setPositions((prev) => [
          ...prev,
          {
            position_id: result.position_id ?? Date.now(), // temp id
            ...payload,
          },
        ]);
      } else {
        setPositions((prev) =>
          prev.map((pos) =>
            pos.position_id === editingId
              ? { ...pos, ...payload }
              : pos
          )
        );
      }

      resetForm();
    } catch {
      setError('Unable to save changes.');
    }
  }

  // --------------------
  // Delete
  // --------------------
  async function handleDelete(id?: number) {
    if (!id) return;

    try {
      const res = await fetch(`${API_BASE}/positions/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });

      if (!res.ok) throw new Error('Delete failed');

      setPositions((prev) => prev.filter((p) => p.position_id !== id));
    } catch {
      setError('Delete failed.');
    }
  }

  // --------------------
  // Edit
  // --------------------
  function startEdit(p: Position) {
    setEditingId(p.position_id ?? null);
    setEmployeeID(p.position_code);
    setName(p.position_name);
    setDepartment(p.department ?? '');
    setSalary(p.salary ?? '');
    setLocation(p.location ?? '');
    setStatus(p.status ?? '');
  }

  function handleLogout() {
    logoutUser();
    router.push('/login');
  }

  // --------------------
  // Render
  // --------------------
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between mb-6">
          <h1 className="text-2xl font-bold"></h1>

          <div className="flex gap-3">
            <Button className="bg-blue-500 text-white" onClick={fetchPositions}>
              Refresh
            </Button>
            <Button variant="destructive" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </header>

        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

        {/* Form */}
        <Card className="mb-6">
          <CardContent>
            <h2 className="text-lg font-semibold mb-3">
              {editingId ? 'Edit Team Member' : 'Add New Team Member'}
            </h2>

            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Input placeholder="Employee ID" value={employeeID} onChange={(e) => setEmployeeID(e.target.value)} required />
              <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <Input placeholder="Department" value={department} onChange={(e) => setDepartment(e.target.value)} />
              <Input placeholder="Salary" value={salary} onChange={(e) => setSalary(e.target.value)} />
              <Input placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
              <Input placeholder="Status" value={status} onChange={(e) => setStatus(e.target.value)} />

              <div className="col-span-full flex gap-2">
                <Button type="submit">{editingId ? 'Update' : 'Create'}</Button>
                {editingId && <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Table */}
        <h2 className="text-lg font-semibold mb-2">Team Member List {loading && '(loading...)'}</h2>

        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-4 py-2">ID</th>
                <th className="px-4 py-2">Employee ID</th>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Department</th>
                <th className="px-4 py-2">Salary</th>
                <th className="px-4 py-2">Location</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {positions.length === 0 && !loading && (
                <tr>
                  <td colSpan={8} className="text-center px-4 py-6 text-slate-500">
                    No team members found.
                  </td>
                </tr>
              )}

              {positions.map((p) => (
                <tr key={p.position_id ?? Date.now() + '-' + p.position_code} className="border-t">
                  <td className="px-4 py-2">{p.position_id}</td>
                  <td className="px-4 py-2">{p.position_code}</td>
                  <td className="px-4 py-2">{p.position_name}</td>
                  <td className="px-4 py-2">{p.department}</td>
                  <td className="px-4 py-2">{p.salary}</td>
                  <td className="px-4 py-2">{p.location}</td>
                  <td className="px-4 py-2">{p.status}</td>
                  <td className="px-4 py-2 flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => startEdit(p)}>Edit</Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(p.position_id)}>Delete</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}