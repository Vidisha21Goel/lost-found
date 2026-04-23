import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

const CATEGORIES = ['Electronics', 'Bag', 'Books', 'Clothing', 'Keys', 'ID Card', 'Wallet', 'Other'];

const emptyForm = {
    itemName: '',
    description: '',
    type: 'Lost',
    category: 'Electronics',
    location: '',
    date: '',
    contactInfo: '',
};

const Dashboard = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const [items, setItems] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editId, setEditId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState('All');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);

    const fetchItems = useCallback(async () => {
        try {
            const { data } = await API.get('/api/items');
            setItems(data);
        } catch (err) {
            setError('Failed to load items.');
        }
    }, []);

    useEffect(() => {
        fetchItems();
    }, [fetchItems]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            if (editId) {
                await API.put(`/api/items/${editId}`, form);
                setSuccess('Item updated successfully!');
            } else {
                await API.post('/api/items', form);
                setSuccess('Item reported successfully!');
            }
            setForm(emptyForm);
            setEditId(null);
            setShowForm(false);
            fetchItems();
        } catch (err) {
            setError(err.response?.data?.message || 'Operation failed.');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (item) => {
        setForm({
            itemName: item.itemName,
            description: item.description,
            type: item.type,
            category: item.category,
            location: item.location,
            date: item.date?.split('T')[0] || '',
            contactInfo: item.contactInfo,
        });
        setEditId(item._id);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this item?')) return;
        try {
            await API.delete(`/api/items/${id}`);
            setSuccess('Item deleted.');
            fetchItems();
        } catch (err) {
            setError(err.response?.data?.message || 'Delete failed.');
        }
    };

    const handleSearch = async () => {
        try {
            const { data } = await API.get(`/api/items/search?name=${searchQuery}`);
            setItems(data);
        } catch {
            setError('Search failed.');
        }
    };

    const handleClearSearch = () => {
        setSearchQuery('');
        fetchItems();
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const filteredItems =
        filterType === 'All' ? items : items.filter((i) => i.type === filterType);

    const lostCount = items.filter((i) => i.type === 'Lost').length;
    const foundCount = items.filter((i) => i.type === 'Found').length;

    return (
        <div>
            {/* Navbar */}
            <div className="navbar-custom">
                <div className="brand">🎒 Lost & Found Portal</div>
                <div className="d-flex align-items-center gap-3">
                    <span className="user-info">👤 {user.name}</span>
                    <button className="logout-btn" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </div>

            <div className="dashboard-container">
                {/* Stats */}
                <div className="stats-row">
                    <div className="stat-card">
                        <div className="stat-number">{items.length}</div>
                        <div className="stat-label">Total Items</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-number" style={{ color: '#e53935' }}>{lostCount}</div>
                        <div className="stat-label">Lost Items</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-number" style={{ color: '#43a047' }}>{foundCount}</div>
                        <div className="stat-label">Found Items</div>
                    </div>
                </div>

                {/* Notifications */}
                {error && <div className="error-msg">⚠️ {error}</div>}
                {success && <div className="success-msg">✅ {success}</div>}

                {/* Add Item Button */}
                <div className="mb-3">
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            setShowForm(!showForm);
                            setEditId(null);
                            setForm(emptyForm);
                        }}
                        style={{ borderRadius: '8px' }}
                    >
                        {showForm ? '✕ Close Form' : '+ Report an Item'}
                    </button>
                </div>

                {/* Add / Edit Item Form */}
                {showForm && (
                    <div className="card-custom">
                        <h4>{editId ? '✏️ Edit Item' : '📝 Report Lost / Found Item'}</h4>
                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">Item Name *</label>
                                    <input
                                        type="text"
                                        name="itemName"
                                        className="form-control"
                                        value={form.itemName}
                                        onChange={handleChange}
                                        placeholder="e.g. Blue Backpack"
                                        required
                                    />
                                </div>
                                <div className="col-md-3">
                                    <label className="form-label fw-semibold">Type *</label>
                                    <select name="type" className="form-select" value={form.type} onChange={handleChange} required>
                                        <option value="Lost">Lost</option>
                                        <option value="Found">Found</option>
                                    </select>
                                </div>
                                <div className="col-md-3">
                                    <label className="form-label fw-semibold">Category *</label>
                                    <select name="category" className="form-select" value={form.category} onChange={handleChange} required>
                                        {CATEGORIES.map((cat) => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-12">
                                    <label className="form-label fw-semibold">Description *</label>
                                    <textarea
                                        name="description"
                                        className="form-control"
                                        rows={2}
                                        value={form.description}
                                        onChange={handleChange}
                                        placeholder="Describe the item in detail"
                                        required
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold">Location *</label>
                                    <input
                                        type="text"
                                        name="location"
                                        className="form-control"
                                        value={form.location}
                                        onChange={handleChange}
                                        placeholder="e.g. Library, Block B"
                                        required
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold">Date *</label>
                                    <input
                                        type="date"
                                        name="date"
                                        className="form-control"
                                        value={form.date}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold">Contact Info *</label>
                                    <input
                                        type="text"
                                        name="contactInfo"
                                        className="form-control"
                                        value={form.contactInfo}
                                        onChange={handleChange}
                                        placeholder="Phone or email"
                                        required
                                    />
                                </div>
                                <div className="col-12 d-flex gap-2">
                                    <button type="submit" className="btn btn-success" disabled={loading} style={{ borderRadius: '8px' }}>
                                        {loading ? 'Saving...' : editId ? 'Update Item' : 'Submit Report'}
                                    </button>
                                    {editId && (
                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            style={{ borderRadius: '8px' }}
                                            onClick={() => { setEditId(null); setForm(emptyForm); setShowForm(false); }}
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </div>
                        </form>
                    </div>
                )}

                {/* Search & Filter */}
                <div className="card-custom">
                    <h4>🔍 Search & Filter</h4>
                    <div className="d-flex gap-2 flex-wrap">
                        <input
                            type="text"
                            className="search-bar"
                            style={{ maxWidth: '300px' }}
                            placeholder="Search by item name..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        <button className="btn btn-primary" onClick={handleSearch} style={{ borderRadius: '8px' }}>
                            Search
                        </button>
                        <button className="btn btn-outline-secondary" onClick={handleClearSearch} style={{ borderRadius: '8px' }}>
                            Clear
                        </button>
                        <div className="ms-auto d-flex gap-2">
                            {['All', 'Lost', 'Found'].map((t) => (
                                <button
                                    key={t}
                                    className={`btn ${filterType === t ? 'btn-dark' : 'btn-outline-dark'}`}
                                    style={{ borderRadius: '8px', fontSize: '13px' }}
                                    onClick={() => setFilterType(t)}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Items List */}
                <div className="card-custom">
                    <h4>📋 All Reported Items ({filteredItems.length})</h4>
                    {filteredItems.length === 0 ? (
                        <div className="no-items">No items found.</div>
                    ) : (
                        filteredItems.map((item) => (
                            <div key={item._id} className={`item-card ${item.type.toLowerCase()}`}>
                                <div className="d-flex justify-content-between align-items-start">
                                    <div>
                                        <h6 className="mb-1 fw-bold">{item.itemName}</h6>
                                        <span className={`item-badge ${item.type === 'Lost' ? 'badge-lost' : 'badge-found'}`}>
                                            {item.type}
                                        </span>
                                        <span className="ms-2" style={{ fontSize: '12px', color: '#888' }}>{item.category}</span>
                                    </div>
                                    <div className="item-actions">
                                        <button className="btn-edit" onClick={() => handleEdit(item)}>Edit</button>
                                        <button className="btn-delete" onClick={() => handleDelete(item._id)}>Delete</button>
                                    </div>
                                </div>
                                <p className="item-detail mt-2 mb-1">{item.description}</p>
                                <div className="d-flex gap-3">
                                    <span className="item-detail">📍 {item.location}</span>
                                    <span className="item-detail">📅 {new Date(item.date).toLocaleDateString()}</span>
                                    <span className="item-detail">📞 {item.contactInfo}</span>
                                    <span className="item-detail">👤 {item.reportedBy?.name || 'Unknown'}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;