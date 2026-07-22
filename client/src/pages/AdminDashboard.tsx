import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { User, ProviderProfile, ServiceCategory } from '../types';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import {
  ShieldAlert,
  CheckCircle,
  XCircle,
  Users,
  Wrench,
  DollarSign,
  Calendar,
  AlertTriangle,
  Plus,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [pendingProviders, setPendingProviders] = useState<any[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'verifications' | 'users' | 'categories'>('overview');

  // Category modal
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [isAddingCat, setIsAddingCat] = useState(false);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, pendingRes, usersRes, catRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/providers/pending'),
        api.get('/admin/users'),
        api.get('/categories'),
      ]);

      setStats(statsRes.data);
      setPendingProviders(pendingRes.data);
      setUsers(usersRes.data);
      setCategories(catRes.data);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleVerifyProvider = async (providerId: string, approve: boolean) => {
    try {
      await api.put(`/admin/providers/${providerId}/verify`, { isVerified: approve });
      fetchAdminData();
    } catch (err) {
      alert('Failed to update provider status');
    }
  };

  const handleToggleSuspendUser = async (userId: string, currentSuspended: boolean) => {
    try {
      await api.put(`/admin/users/${userId}/suspend`, { isSuspended: !currentSuspended });
      fetchAdminData();
    } catch (err) {
      alert('Failed to update user suspension status');
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName || !newCatSlug) return;
    try {
      await api.post('/categories', {
        name: newCatName,
        slug: newCatSlug,
        description: newCatDesc || `${newCatName} services`,
        iconName: 'Wrench',
      });
      setIsAddingCat(false);
      setNewCatName('');
      setNewCatSlug('');
      setNewCatDesc('');
      fetchAdminData();
    } catch (err) {
      alert('Failed to create category');
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Banner */}
        <div className="rounded-3xl bg-slate-900 p-6 sm:p-8 text-white shadow-xl mb-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-6 w-6 text-rose-500" />
              <h1 className="text-2xl font-black text-white sm:text-3xl">Admin Control Center</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">Platform metrics, provider verifications & user moderation</p>
          </div>

          {pendingProviders.length > 0 && (
            <span className="rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300 border border-amber-500/30">
              ⚠️ {pendingProviders.length} Verification Requests Pending
            </span>
          )}
        </div>

        {/* Admin Navigation Tabs */}
        <div className="flex items-center border-b border-slate-200 mb-8 gap-4 overflow-x-auto">
          {[
            { key: 'overview', label: 'Platform Overview' },
            { key: 'verifications', label: `Provider Verifications (${pendingProviders.length})` },
            { key: 'users', label: `Users & Providers (${users.length})` },
            { key: 'categories', label: `Categories (${categories.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`pb-3 text-sm font-bold border-b-2 whitespace-nowrap transition-all ${
                activeTab === tab.key ? 'border-rose-600 text-rose-600' : 'border-transparent text-slate-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Users</span>
                <p className="text-2xl font-black text-slate-900 mt-1">{stats?.totalUsers || 0}</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Providers</span>
                <p className="text-2xl font-black text-teal-600 mt-1">{stats?.totalProviders || 0}</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Bookings</span>
                <p className="text-2xl font-black text-slate-900 mt-1">{stats?.totalBookings || 0}</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Platform Revenue</span>
                <p className="text-2xl font-black text-emerald-600 mt-1">₹{stats?.totalRevenue || 0}</p>
              </div>
            </div>

            {/* Monthly Chart */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-slate-900 mb-4">Monthly Booking Volume Trends</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats?.monthlyTrends || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip />
                    <Line type="monotone" dataKey="bookings" stroke="#0d9488" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Provider Verifications */}
        {activeTab === 'verifications' && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">Pending Provider Verification Applications</h2>

            {pendingProviders.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-400">
                All service providers are verified! No pending applications.
              </div>
            ) : (
              <div className="space-y-4">
                {pendingProviders.map((p) => (
                  <div key={p.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={p.user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${p.businessName}`}
                        alt={p.businessName}
                        className="h-12 w-12 rounded-2xl bg-teal-50 object-cover"
                      />
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-base">{p.businessName}</h3>
                        <p className="text-xs text-slate-500">Contact: {p.user?.email} | {p.user?.phone}</p>
                        <p className="text-xs text-teal-700 font-semibold mt-0.5">Area: {p.area}, {p.city}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleVerifyProvider(p.id, true)}
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-emerald-700"
                      >
                        Approve & Verify
                      </button>
                      <button
                        onClick={() => handleVerifyProvider(p.id, false)}
                        className="rounded-xl bg-rose-100 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-200"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Users Management */}
        {activeTab === 'users' && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-900 mb-4">All Registered Users</h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-bold text-slate-900 flex items-center gap-2">
                        <img
                          src={u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.name}`}
                          alt={u.name}
                          className="h-7 w-7 rounded-full bg-slate-100 object-cover"
                        />
                        <span>{u.name}</span>
                      </td>
                      <td className="px-4 py-3">{u.email}</td>
                      <td className="px-4 py-3 font-bold">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] ${
                          u.role === 'ADMIN' ? 'bg-rose-100 text-rose-800' : u.role === 'PROVIDER' ? 'bg-teal-100 text-teal-800' : 'bg-slate-100 text-slate-800'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {u.isSuspended ? (
                          <span className="text-rose-600 font-bold">Suspended</span>
                        ) : (
                          <span className="text-emerald-600 font-bold">Active</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {u.role !== 'ADMIN' && (
                          <button
                            onClick={() => handleToggleSuspendUser(u.id, !!u.isSuspended)}
                            className={`rounded-xl px-3 py-1 text-[11px] font-bold ${
                              u.isSuspended
                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                            }`}
                          >
                            {u.isSuspended ? 'Unsuspend' : 'Suspend User'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Categories */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">Manage Service Categories</h2>
              <button
                onClick={() => setIsAddingCat(true)}
                className="flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-teal-700"
              >
                <Plus className="h-4 w-4" />
                Add Category
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat) => (
                <div key={cat.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <h3 className="font-bold text-slate-900 text-sm">{cat.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{cat.description}</p>
                  <span className="inline-block mt-3 text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                    Slug: {cat.slug}
                  </span>
                </div>
              ))}
            </div>

            {/* Add Category Modal */}
            {isAddingCat && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
                  <h3 className="font-bold text-slate-900 text-lg">Add New Service Category</h3>

                  <form onSubmit={handleAddCategory} className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Category Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Painting & Waterproofing"
                        value={newCatName}
                        onChange={(e) => {
                          setNewCatName(e.target.value);
                          setNewCatSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
                        }}
                        className="w-full rounded-2xl border border-slate-200 p-3 text-xs focus:border-teal-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Slug</label>
                      <input
                        type="text"
                        required
                        value={newCatSlug}
                        onChange={(e) => setNewCatSlug(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 p-3 text-xs focus:border-teal-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={newCatDesc}
                        onChange={(e) => setNewCatDesc(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 p-3 text-xs focus:border-teal-600 focus:outline-none"
                      />
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setIsAddingCat(false)}
                        className="flex-1 rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="flex-1 rounded-xl bg-teal-600 py-2.5 text-xs font-bold text-white shadow hover:bg-teal-700"
                      >
                        Save Category
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
