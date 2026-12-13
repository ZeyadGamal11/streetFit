import { useState, useEffect } from 'react';
import api, { getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Navigate } from 'react-router-dom';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  
  const [stats, setStats] = useState({ totalUsers: 0, totalTrainers: 0, totalGyms: 0, activeComplaints: 0, totalRevenue: 0 });
  const [usersList, setUsersList] = useState([]);
  const [trainersList, setTrainersList] = useState([]);
  const [gymsList, setGymsList] = useState([]);
  const [newGym, setNewGym] = useState({ name: '', location: '', bio: 'Outdoor', website: '', logoUrl: '', requiresMoney: false });
  const [complaintsList, setComplaintsList] = useState([]);
  const [storeProducts, setStoreProducts] = useState([]);
  const [newProduct, setNewProduct] = useState({ name: '', description: '', basePrice: '', stock: '', imageUrl: '', category: 'Equipment' });
  const [storeOrders, setStoreOrders] = useState([]);
  const [analyticsData, setAnalyticsData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Auth Guard
  if (!user || user.role !== 'Admin') {
    return <Navigate to="/auth" />;
  }

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data);
    } catch (err) { 
      console.error('Stats error:', err); 
      addToast('Failed to fetch stats', 'error');
    }
  };

  const fetchAnalytics = async () => {
    try {
      const analyticsRes = await api.get('/analytics/admin');
      setAnalyticsData(analyticsRes.data);
    } catch (err) { 
      console.error('Analytics error:', err);
      // Silently fail – charts will show empty state instead of toast
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsersList(res.data);
    } catch (err) { 
      console.error(err); 
      addToast('Failed to fetch users', 'error');
    }
  };

  const fetchTrainers = async () => {
    try {
      const res = await api.get('/admin/trainers');
      setTrainersList(res.data);
    } catch (err) { 
      console.error(err); 
      addToast('Failed to fetch trainers', 'error');
    }
  };

  const fetchGyms = async () => {
    try {
      const res = await api.get('/admin/gyms');
      setGymsList(res.data);
    } catch (err) { 
      console.error(err); 
      addToast('Failed to fetch gyms', 'error');
    }
  };

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/admin/complaints');
      setComplaintsList(res.data);
    } catch (err) { 
      console.error(err); 
      addToast('Failed to fetch complaints', 'error');
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await api.get('/store');
      setStoreProducts(res.data);
    } catch (err) { 
      console.error(err); 
      addToast('Failed to fetch products', 'error');
    }
  };

  const fetchStoreOrders = async () => {
    try {
      const res = await api.get('/store/all-orders');
      setStoreOrders(res.data);
    } catch (err) { 
      console.error(err); 
      addToast('Failed to fetch orders', 'error');
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await api.put(`/store/orders/${id}/status`, { status });
      addToast('Order status updated', 'success');
      fetchStoreOrders();
    } catch (err) {
      console.error(err);
      addToast('Failed to update order status', 'error');
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      if (activeTab === 'overview') {
        await fetchStats();
        await fetchAnalytics();
      }
      if (activeTab === 'users') await fetchUsers();
      if (activeTab === 'trainers') await fetchTrainers();
      if (activeTab === 'gyms') await fetchGyms();
      if (activeTab === 'complaints') await fetchComplaints();
      if (activeTab === 'store') await fetchProducts();
      if (activeTab === 'orders') await fetchStoreOrders();
      setLoading(false);
    };
    loadData();
  }, [activeTab]);

  // Actions
  const toggleUserBlock = async (id, currentStatus) => {
    try {
      await api.post(`/admin/users/${id}/block`);
      addToast(`User ${currentStatus ? 'unblocked' : 'blocked'} successfully`, 'success');
      fetchUsers();
    } catch (err) { 
      console.error(err); 
      addToast('Failed to update user status', 'error');
    }
  };

  const toggleTrainerSuspension = async (id, currentStatus) => {
    try {
      await api.post(`/admin/trainers/${id}/suspend`);
      addToast(`Trainer ${currentStatus ? 'unsuspended' : 'suspended'} successfully`, 'success');
      fetchTrainers();
    } catch (err) { 
      console.error(err); 
      addToast('Failed to update trainer status', 'error');
    }
  };

  const approveTrainer = async (id) => {
    try {
      await api.post(`/admin/trainers/${id}/approve`);
      addToast('Trainer approved successfully', 'success');
      fetchTrainers();
    } catch (err) { 
      console.error(err); 
      addToast('Failed to approve trainer', 'error');
    }
  };

  const resolveComplaint = async (id) => {
    try {
      await api.post(`/admin/complaints/${id}/resolve`);
      addToast('Complaint resolved', 'success');
      fetchComplaints();
      fetchStats();
    } catch (err) { 
      console.error(err); 
      addToast('Failed to resolve complaint', 'error');
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await api.post('/store', newProduct);
      addToast('Product added successfully', 'success');
      setNewProduct({ name: '', description: '', basePrice: '', stock: '', imageUrl: '', category: 'Equipment' });
      fetchProducts();
    } catch (err) { 
      console.error(err); 
      addToast('Failed to add product', 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await api.delete(`/store/${id}`);
      addToast('Product deleted', 'success');
      fetchProducts();
    } catch (err) { 
      console.error(err); 
      addToast('Failed to delete product', 'error');
    }
  };

  const handleImageUpload = (e, setter, field) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setter(prev => ({ ...prev, [field]: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddGym = async (e) => {
    e.preventDefault();
    try {
      const bioData = `${newGym.bio} | Requires Money: ${newGym.requiresMoney ? 'Yes' : 'No'}`;
      await api.post('/admin/gyms', { ...newGym, bio: bioData });
      addToast('Place added successfully', 'success');
      setNewGym({ name: '', location: '', bio: 'Outdoor', website: '', logoUrl: '', requiresMoney: false });
      fetchGyms();
    } catch (err) { 
      console.error(err); 
      addToast('Failed to add place', 'error');
    }
  };

  const handleDeleteGym = async (id) => {
    try {
      await api.delete(`/admin/gyms/${id}`);
      addToast('Place deleted', 'success');
      fetchGyms();
    } catch (err) { 
      console.error(err); 
      addToast('Failed to delete place', 'error');
    }
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: '📊' },
    { id: 'users', name: 'Users', icon: '👥' },
    { id: 'trainers', name: 'Trainers', icon: '🏃' },
    { id: 'gyms', name: 'Gyms & Parks', icon: '🏛️' },
    { id: 'store', name: 'Store', icon: '🛍️' },
    { id: 'orders', name: 'Orders', icon: '📦' },
    { id: 'complaints', name: 'Complaints', icon: '⚠️' },
  ];

  return (
    <div className="bg-[#111111] min-h-screen text-white font-sans py-12">
      <div className="container mx-auto px-6 max-w-7xl flex flex-col md:flex-row gap-8">
        
        {/* Sidebar */}
        <div className="w-full md:w-64 shrink-0">
          <div className="bg-street-900 border border-street-200 rounded-2xl p-6 sticky top-24">
             <h2 className="text-xl font-heading font-bold uppercase tracking-wide mb-6 border-b border-street-200 pb-4">
                <span className="text-brand-500">ADMIN</span> PORTAL
             </h2>
             <div className="flex flex-col gap-2">
                {tabs.map(tab => (
                   <button 
                     key={tab.id}
                     onClick={() => setActiveTab(tab.id)}
                     className={`flex items-center gap-3 px-4 py-3 rounded-lg font-bold transition-colors ${activeTab === tab.id ? 'bg-brand-500 text-street-900 shadow-[0_0_10px_rgba(204,255,0,0.3)]' : 'text-gray-400 hover:text-brand-500 hover:bg-[#111111]'}`}
                   >
                     <span>{tab.icon}</span>
                     {tab.name}
                   </button>
                ))}
             </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
           {loading ? (
             <div className="flex items-center justify-center h-64 text-brand-500 font-bold">LOADING...</div>
           ) : (
             <>
                {/* OVERVIEW TAB */}
                {activeTab === 'overview' && (
                  <div>
                     <h1 className="text-3xl font-heading font-bold uppercase tracking-wide mb-8">Platform Overview</h1>
                     
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                        <div className="bg-street-900 border border-street-200 rounded-2xl p-6 relative overflow-hidden group hover:border-brand-500 transition-colors">
                           <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-500/5 rounded-full blur-2xl"></div>
                           <p className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Total Users</p>
                           <p className="text-5xl font-heading font-bold text-white">{stats.totalUsers}</p>
                        </div>
                        <div className="bg-street-900 border border-street-200 rounded-2xl p-6 relative overflow-hidden group hover:border-brand-500 transition-colors">
                           <p className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Total Trainers</p>
                           <p className="text-5xl font-heading font-bold text-white">{stats.totalTrainers}</p>
                        </div>
                        <div className="bg-street-900 border border-street-200 rounded-2xl p-6 relative overflow-hidden group hover:border-brand-500 transition-colors">
                           <p className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Total Gyms</p>
                           <p className="text-5xl font-heading font-bold text-white">{stats.totalGyms}</p>
                        </div>
                        <div className="bg-street-900 border border-street-200 rounded-2xl p-6 relative overflow-hidden group hover:border-red-500 transition-colors">
                           <div className="absolute -top-10 -right-10 w-32 h-32 bg-red-500/5 rounded-full blur-2xl"></div>
                           <p className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Active Complaints</p>
                           <p className="text-5xl font-heading font-bold text-red-500">{stats.activeComplaints}</p>
                        </div>
                         <div className="bg-street-900 border border-brand-500 rounded-2xl p-6 relative overflow-hidden shadow-[0_0_20px_rgba(204,255,0,0.1)] lg:col-span-2">
                           <p className="text-brand-500 text-sm font-bold uppercase tracking-wider mb-2">Total Platform Revenue (20% Cut)</p>
                           <p className="text-5xl font-heading font-bold text-white">EGP {stats.totalRevenue.toLocaleString()}</p>
                        </div>
                     </div>

                     <h2 className="text-2xl font-heading font-bold uppercase tracking-wide mb-6 mt-12 border-b border-street-200 pb-2">Analytics & Performance</h2>
                     
                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        {/* Chart 1: Store Revenue */}
                        <div className="bg-street-900 border border-street-200 rounded-2xl p-6">
                           <h3 className="font-bold text-lg mb-4">Store Revenue Over Time</h3>
                           <div className="h-64 w-full text-xs relative">
                             <ResponsiveContainer width="100%" height="100%">
                                 <LineChart data={analyticsData}>
                                   <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                   <XAxis dataKey="name" stroke="#888" />
                                   <YAxis stroke="#888" />
                                   <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} />
                                   <Legend />
                                   <Line type="monotone" dataKey="store" stroke="#CCFF00" strokeWidth={2} name="Store Rev" />
                                 </LineChart>
                               </ResponsiveContainer>
                           </div>
                        </div>

                        {/* Chart 2: Session Commission */}
                        <div className="bg-street-900 border border-street-200 rounded-2xl p-6">
                           <h3 className="font-bold text-lg mb-4">Session Commission Over Time</h3>
                           <div className="h-64 w-full text-xs">
                             <ResponsiveContainer width="100%" height="100%">
                               <LineChart data={analyticsData}>
                                 <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                 <XAxis dataKey="name" stroke="#888" />
                                 <YAxis stroke="#888" />
                                 <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} />
                                 <Legend />
                                 <Line type="monotone" dataKey="commission" stroke="#00FFCC" strokeWidth={2} name="Commission Rev" />
                               </LineChart>
                             </ResponsiveContainer>
                           </div>
                        </div>

                        {/* Chart 3: Subscription Revenue */}
                        <div className="bg-street-900 border border-street-200 rounded-2xl p-6">
                           <h3 className="font-bold text-lg mb-4">Subscription Revenue Over Time</h3>
                           <div className="h-64 w-full text-xs">
                             <ResponsiveContainer width="100%" height="100%">
                               <LineChart data={analyticsData}>
                                 <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                 <XAxis dataKey="name" stroke="#888" />
                                 <YAxis stroke="#888" />
                                 <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} />
                                 <Legend />
                                 <Line type="monotone" dataKey="subscription" stroke="#FF00CC" strokeWidth={2} name="Subscription Rev" />
                               </LineChart>
                             </ResponsiveContainer>
                           </div>
                        </div>

                        {/* Chart 4: Combined Performance */}
                        <div className="bg-street-900 border border-street-200 rounded-2xl p-6">
                           <h3 className="font-bold text-lg mb-4">Overall Performance</h3>
                           <div className="h-64 w-full text-xs">
                             <ResponsiveContainer width="100%" height="100%">
                               <AreaChart data={analyticsData}>
                                 <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                 <XAxis dataKey="name" stroke="#888" />
                                 <YAxis stroke="#888" />
                                 <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} />
                                 <Legend />
                                 <Area type="monotone" dataKey="store" stackId="1" stroke="#CCFF00" fill="#CCFF00" fillOpacity={0.6} name="Store" />
                                 <Area type="monotone" dataKey="commission" stackId="1" stroke="#00FFCC" fill="#00FFCC" fillOpacity={0.6} name="Commission" />
                                 <Area type="monotone" dataKey="subscription" stackId="1" stroke="#FF00CC" fill="#FF00CC" fillOpacity={0.6} name="Subscription" />
                               </AreaChart>
                             </ResponsiveContainer>
                           </div>
                        </div>
                     </div>
                  </div>
                )}

                {/* USERS TAB */}
                {activeTab === 'users' && (
                  <div>
                     <h1 className="text-3xl font-heading font-bold uppercase tracking-wide mb-8">User Management</h1>
                     <div className="bg-street-900 border border-street-200 rounded-2xl overflow-hidden">
                        <table className="w-full text-left">
                           <thead className="bg-[#111111] border-b border-street-200 text-gray-400 text-sm uppercase tracking-wider">
                              <tr>
                                 <th className="p-4 font-semibold">Name</th>
                                 <th className="p-4 font-semibold">Email</th>
                                 <th className="p-4 font-semibold">Role</th>
                                 <th className="p-4 font-semibold">Status</th>
                                 <th className="p-4 font-semibold text-right">Actions</th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-street-200">
                              {usersList.map(u => (
                                 <tr key={u.id} className="hover:bg-[#111111] transition-colors">
                                    <td className="p-4 font-bold">{u.fullName}</td>
                                    <td className="p-4 text-gray-400">{u.email}</td>
                                    <td className="p-4"><span className="bg-street-200 text-xs px-2 py-1 rounded">{u.role}</span></td>
                                    <td className="p-4">
                                       {u.isBlocked ? <span className="text-red-500 font-bold text-sm">Blocked</span> : <span className="text-brand-500 font-bold text-sm">Active</span>}
                                    </td>
                                    <td className="p-4 text-right">
                                       {u.role !== 'Admin' && (
                                          <button 
                                            onClick={() => toggleUserBlock(u.id, u.isBlocked)}
                                            className={`text-sm font-bold px-4 py-1 rounded border ${u.isBlocked ? 'border-brand-500 text-brand-500 hover:bg-brand-500 hover:text-street-900' : 'border-red-500 text-red-500 hover:bg-red-500 hover:text-white'} transition-colors`}
                                          >
                                             {u.isBlocked ? 'Unblock' : 'Block'}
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

                {/* TRAINERS TAB */}
                {activeTab === 'trainers' && (
                  <div>
                     <h1 className="text-3xl font-heading font-bold uppercase tracking-wide mb-8">Trainer Management</h1>
                     <div className="bg-street-900 border border-street-200 rounded-2xl overflow-hidden">
                        <table className="w-full text-left">
                           <thead className="bg-[#111111] border-b border-street-200 text-gray-400 text-sm uppercase tracking-wider">
                              <tr>
                                 <th className="p-4 font-semibold">Trainer ID</th>
                                 <th className="p-4 font-semibold">Location</th>
                                 <th className="p-4 font-semibold">Pricing</th>
                                 <th className="p-4 font-semibold">Status</th>
                                 <th className="p-4 font-semibold text-right">Actions</th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-street-200">
                              {trainersList.map(t => (
                                 <tr key={t.trainerProfileID} className="hover:bg-[#111111] transition-colors">
                                    <td className="p-4 font-bold">#{t.trainerProfileID}</td>
                                    <td className="p-4 text-gray-400">{t.location || 'N/A'}</td>
                                    <td className="p-4 font-medium">EGP {t.pricePerSession}</td>
                                    <td className="p-4">
                                       {!t.isApproved ? <span className="text-yellow-500 font-bold text-sm">Pending</span> : 
                                        t.isSuspended ? <span className="text-red-500 font-bold text-sm">Suspended</span> :
                                        <span className="text-brand-500 font-bold text-sm">Approved</span>}
                                    </td>
                                    <td className="p-4 text-right space-x-2">
                                       {!t.isApproved && (
                                          <button onClick={() => approveTrainer(t.trainerProfileID)} className="text-sm font-bold px-3 py-1 rounded border border-brand-500 text-brand-500 hover:bg-brand-500 hover:text-street-900 transition-colors">
                                             Approve
                                          </button>
                                       )}
                                       <button 
                                         onClick={() => toggleTrainerSuspension(t.trainerProfileID, t.isSuspended)}
                                         className={`text-sm font-bold px-3 py-1 rounded border ${t.isSuspended ? 'border-brand-500 text-brand-500 hover:bg-brand-500 hover:text-street-900' : 'border-red-500 text-red-500 hover:bg-red-500 hover:text-white'} transition-colors`}
                                       >
                                          {t.isSuspended ? 'Unsuspend' : 'Suspend'}
                                       </button>
                                    </td>
                                 </tr>
                              ))}
                           </tbody>
                        </table>
                     </div>
                  </div>
                )}

                {/* GYMS TAB */}
                {activeTab === 'gyms' && (
                  <div>
                     <h1 className="text-3xl font-heading font-bold uppercase tracking-wide mb-8">Gyms & Parks Management</h1>
                     
                     {/* Add Gym Form */}
                     <div className="bg-street-900 border border-street-200 rounded-2xl p-6 mb-8">
                        <h2 className="text-xl font-bold mb-4">Add New Place</h2>
                        <form onSubmit={handleAddGym} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <input type="text" placeholder="Place Name" required className="bg-[#111111] border border-street-200 rounded-lg p-3 text-white outline-none focus:border-brand-500 transition-colors" value={newGym.name} onChange={e => setNewGym({...newGym, name: e.target.value})} />
                           <input type="text" placeholder="Address/Location" required className="bg-[#111111] border border-street-200 rounded-lg p-3 text-white outline-none focus:border-brand-500 transition-colors" value={newGym.location} onChange={e => setNewGym({...newGym, location: e.target.value})} />
                           <input type="url" placeholder="Google Maps Link" className="bg-[#111111] border border-street-200 rounded-lg p-3 text-white outline-none focus:border-brand-500 transition-colors" value={newGym.website} onChange={e => setNewGym({...newGym, website: e.target.value})} />
                           <select className="bg-[#111111] border border-street-200 rounded-lg p-3 text-white outline-none focus:border-brand-500 transition-colors" value={newGym.bio} onChange={e => setNewGym({...newGym, bio: e.target.value})}>
                              <option value="Outdoor">Outdoor Park</option>
                              <option value="Indoor">Indoor Gym</option>
                           </select>
                           <label className="flex items-center gap-2 bg-[#111111] border border-street-200 rounded-lg p-3 text-gray-400 cursor-pointer">
                              <input type="checkbox" checked={newGym.requiresMoney} onChange={e => setNewGym({...newGym, requiresMoney: e.target.checked})} className="accent-brand-500 w-5 h-5" />
                              Requires Entrance Fee
                           </label>
                           <div className="relative">
                             <input type="file" accept="image/*" onChange={e => handleImageUpload(e, setNewGym, 'logoUrl')} className="hidden" id="gymImageUpload" />
                             <label htmlFor="gymImageUpload" className="flex items-center justify-center w-full bg-[#111111] border border-street-200 hover:border-brand-500 rounded-lg p-3 text-gray-400 cursor-pointer transition-colors text-center h-full">
                                {newGym.logoUrl ? "Image Uploaded ✓" : "Upload Image from Device"}
                             </label>
                           </div>
                           <button type="submit" className="md:col-span-2 bg-brand-500 hover:bg-brand-400 text-street-900 font-bold py-3 rounded-lg transition-colors mt-2">Upload Place</button>
                        </form>
                     </div>

                     <div className="bg-street-900 border border-street-200 rounded-2xl overflow-hidden">
                        <table className="w-full text-left">
                           <thead className="bg-[#111111] border-b border-street-200 text-gray-400 text-sm uppercase tracking-wider">
                              <tr>
                                 <th className="p-4 font-semibold">Image</th>
                                 <th className="p-4 font-semibold">Name</th>
                                 <th className="p-4 font-semibold">Location</th>
                                 <th className="p-4 font-semibold">Details</th>
                                 <th className="p-4 font-semibold text-right">Actions</th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-street-200">
                              {gymsList.map(g => (
                                 <tr key={g.gymProfileID} className="hover:bg-[#111111] transition-colors">
                                    <td className="p-4">
                                       {g.logoUrl ? <img src={getImageUrl(g.logoUrl)} className="w-12 h-12 object-cover rounded" alt="gym" /> : <div className="w-12 h-12 bg-street-200 rounded" />}
                                    </td>
                                    <td className="p-4 font-bold">{g.name}</td>
                                    <td className="p-4 text-gray-400 max-w-[200px] truncate">{g.location}</td>
                                    <td className="p-4 text-sm text-gray-400">{g.bio}</td>
                                    <td className="p-4 text-right space-x-2">
                                       <button onClick={() => handleDeleteGym(g.gymProfileID)} className="text-red-500 hover:text-red-400 font-bold text-sm">Delete</button>
                                    </td>
                                 </tr>
                              ))}
                           </tbody>
                        </table>
                     </div>
                  </div>
                )}

                {/* COMPLAINTS TAB */}
                {activeTab === 'complaints' && (
                  <div>
                     <h1 className="text-3xl font-heading font-bold uppercase tracking-wide mb-8">Complaints & Reports</h1>
                     {complaintsList.length === 0 ? (
                        <div className="bg-street-900 border border-street-200 p-8 rounded-2xl text-center text-gray-400 font-bold">
                           No complaints found. Looking good! 🎉
                        </div>
                     ) : (
                        <div className="grid grid-cols-1 gap-4">
                           {complaintsList.map(c => (
                              <div key={c.complaintID} className="bg-street-900 border border-street-200 rounded-xl p-6 hover:border-brand-500 transition-colors relative">
                                 <div className="flex justify-between items-start mb-4">
                                    <div>
                                       <h3 className="font-bold text-lg text-white mb-1">{c.subject}</h3>
                                       <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">
                                          Reported by User: {c.reporterId.substring(0,8)}... | Target: {c.targetType} #{c.targetId}
                                       </p>
                                    </div>
                                    <span className={`px-3 py-1 rounded text-xs font-bold ${c.status === 'Open' ? 'bg-red-500/20 text-red-500' : 'bg-brand-500/20 text-brand-500'}`}>
                                       {c.status}
                                    </span>
                                 </div>
                                 <p className="text-gray-300 text-sm mb-6 bg-[#111111] p-4 rounded-lg border border-street-200">{c.description}</p>
                                 
                                 {c.status === 'Open' && (
                                    <button onClick={() => resolveComplaint(c.complaintID)} className="bg-brand-500 hover:bg-brand-400 text-street-900 text-sm font-bold px-6 py-2 rounded-md transition-colors">
                                       Mark as Resolved
                                    </button>
                                 )}
                              </div>
                           ))}
                        </div>
                     )}
                  </div>
                )}
                {/* STORE TAB */}
                {activeTab === 'store' && (
                  <div>
                     <h1 className="text-3xl font-heading font-bold uppercase tracking-wide mb-8">Store Management</h1>
                     
                     {/* Add Product Form */}
                     <div className="bg-street-900 border border-street-200 rounded-2xl p-6 mb-8">
                        <h2 className="text-xl font-bold mb-4">Add New Product</h2>
                        <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <input type="text" placeholder="Product Name" required className="bg-[#111111] border border-street-200 rounded-lg p-3 text-white outline-none focus:border-brand-500 transition-colors" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                           <input type="text" placeholder="Category (e.g. Equipment)" required className="bg-[#111111] border border-street-200 rounded-lg p-3 text-white outline-none focus:border-brand-500 transition-colors" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} />
                           <div>
                              <label className="block text-sm font-bold text-gray-400 mb-1">Base Price (Original Cost)</label>
                              <input type="number" placeholder="Base Price" required className="w-full bg-[#111111] border border-street-200 rounded-lg p-3 text-white outline-none focus:border-brand-500 transition-colors" value={newProduct.basePrice} onChange={e => setNewProduct({...newProduct, basePrice: e.target.value})} />
                           </div>
                           <div>
                              <label className="block text-sm font-bold text-brand-500 mb-1">Selling Price (Auto Calculated +20%)</label>
                              <input type="number" disabled className="w-full bg-[#111111] border border-brand-500/50 rounded-lg p-3 text-brand-500 font-bold outline-none opacity-80 cursor-not-allowed" value={newProduct.basePrice ? (parseFloat(newProduct.basePrice) * 1.2).toFixed(2) : ''} />
                           </div>
                           <div>
                              <label className="block text-sm font-bold text-gray-400 mb-1">Stock Quantity</label>
                              <input type="number" placeholder="Stock Quantity" required className="w-full bg-[#111111] border border-street-200 rounded-lg p-3 text-white outline-none focus:border-brand-500 transition-colors" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} />
                           </div>
                           <div className="relative">
                             <input type="file" accept="image/*" onChange={e => handleImageUpload(e, setNewProduct, 'imageUrl')} className="hidden" id="productImageUpload" />
                             <label htmlFor="productImageUpload" className="flex items-center justify-center w-full bg-[#111111] border border-street-200 hover:border-brand-500 rounded-lg p-3 text-gray-400 cursor-pointer transition-colors text-center h-full">
                                {newProduct.imageUrl ? "Image Uploaded ✓" : "Upload Image from Device"}
                             </label>
                           </div>
                           <textarea placeholder="Description" required className="bg-[#111111] border border-street-200 rounded-lg p-3 text-white outline-none focus:border-brand-500 transition-colors md:col-span-2" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})}></textarea>
                           <button type="submit" className="md:col-span-2 bg-brand-500 hover:bg-brand-400 text-street-900 font-bold py-3 rounded-lg transition-colors">Add Product</button>
                        </form>
                     </div>

                     {/* Product List */}
                     <div className="bg-street-900 border border-street-200 rounded-2xl overflow-hidden">
                        <table className="w-full text-left">
                           <thead className="bg-[#111111] border-b border-street-200 text-gray-400 text-sm uppercase tracking-wider">
                              <tr>
                                 <th className="p-4 font-semibold">Image</th>
                                 <th className="p-4 font-semibold">Name</th>
                                 <th className="p-4 font-semibold">Price</th>
                                 <th className="p-4 font-semibold">Stock</th>
                                 <th className="p-4 font-semibold text-right">Actions</th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-street-200">
                              {storeProducts.map(p => (
                                 <tr key={p.storeProductID} className="hover:bg-[#111111] transition-colors">
                                    <td className="p-4"><img src={getImageUrl(p.imageUrl)} alt={p.name} className="w-12 h-12 rounded object-cover" /></td>
                                    <td className="p-4 font-bold">{p.name}</td>
                                    <td className="p-4">EGP {p.sellingPrice}</td>
                                    <td className="p-4">{p.stock}</td>
                                    <td className="p-4 text-right">
                                       <button onClick={() => handleDeleteProduct(p.storeProductID)} className="text-red-500 hover:text-red-400 font-bold text-sm">Delete</button>
                                    </td>
                                 </tr>
                              ))}
                           </tbody>
                        </table>
                        {storeProducts.length === 0 && (
                           <div className="p-8 text-center text-gray-400">No products available in the store.</div>
                        )}
                     </div>
                  </div>
                )}

                {/* ORDERS TAB */}
                {activeTab === 'orders' && (
                  <div>
                     <h1 className="text-3xl font-heading font-bold uppercase tracking-wide mb-8">Store Orders</h1>
                     
                     {storeOrders.length === 0 ? (
                        <div className="bg-street-900 border border-street-200 p-8 rounded-2xl text-center text-gray-400 font-bold">
                           No orders yet.
                        </div>
                     ) : (
                        <div className="bg-street-900 border border-street-200 rounded-2xl overflow-hidden">
                           <table className="w-full text-left">
                              <thead className="bg-[#111111] border-b border-street-200 text-gray-400 text-sm uppercase tracking-wider">
                                 <tr>
                                    <th className="p-4 font-semibold">Order #</th>
                                    <th className="p-4 font-semibold">Customer</th>
                                    <th className="p-4 font-semibold">Product</th>
                                    <th className="p-4 font-semibold">Total</th>
                                    <th className="p-4 font-semibold">Date</th>
                                    <th className="p-4 font-semibold">Status</th>
                                    <th className="p-4 font-semibold">Shipping Address</th>
                                    <th className="p-4 font-semibold text-right">Actions</th>
                                 </tr>
                              </thead>
                              <tbody className="divide-y divide-street-200">
                                 {storeOrders.map(order => (
                                    <tr key={order.orderID} className="hover:bg-[#111111] transition-colors">
                                       <td className="p-4 font-bold text-brand-500">#{order.orderID}</td>
                                       <td className="p-4">
                                          <p className="font-bold text-sm">{order.customerName}</p>
                                          <p className="text-xs text-gray-400">{order.customerEmail}</p>
                                       </td>
                                       <td className="p-4 text-sm font-medium">{order.productName}</td>
                                       <td className="p-4 font-bold">EGP {order.totalAmount?.toFixed(2)}</td>
                                       <td className="p-4 text-xs text-gray-400">{new Date(order.orderDate).toLocaleDateString('en-EG', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                                       <td className="p-4">
                                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                                             order.status === 'Paid' ? 'bg-brand-500/20 text-brand-500' :
                                             order.status === 'Delivered' ? 'bg-green-500/20 text-green-400' :
                                             order.status === 'Shipped' ? 'bg-blue-500/20 text-blue-400' :
                                             'bg-yellow-500/20 text-yellow-400'
                                          }`}>{order.status}</span>
                                       </td>
                                       <td className="p-4 text-sm text-gray-300 max-w-[200px]">
                                          {order.shippingAddress ? (
                                             <span className="block truncate" title={order.shippingAddress}>📍 {order.shippingAddress}</span>
                                          ) : (
                                             <span className="text-gray-500 italic text-xs">No address</span>
                                          )}
                                       </td>
                                       <td className="p-4 text-right">
                                          <select
                                             value={order.status}
                                             onChange={e => updateOrderStatus(order.orderID, e.target.value)}
                                             className="bg-[#111111] border border-street-200 rounded px-2 py-1 text-white text-xs outline-none focus:border-brand-500 transition-colors"
                                          >
                                             <option value="Paid">Paid</option>
                                             <option value="Processing">Processing</option>
                                             <option value="Shipped">Shipped</option>
                                             <option value="Delivered">Delivered</option>
                                             <option value="Cancelled">Cancelled</option>
                                          </select>
                                       </td>
                                    </tr>
                                 ))}
                              </tbody>
                           </table>
                        </div>
                     )}
                  </div>
                )}

             </>
           )}
        </div>

      </div>
    </div>
  );
}
