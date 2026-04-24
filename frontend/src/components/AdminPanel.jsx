import React, { useState, useEffect } from 'react';
import { getProperties, createProperty, updateProperty, deleteProperty, retrainModel } from '../api/housing';
import { Plus, Edit2, Trash2, RefreshCw, X, Save } from 'lucide-react';

const AdminPanel = ({ isDarkMode }) => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [isRetraining, setIsRetraining] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const data = await getProperties(0, 50); // fetch first 50 for demo
      setProperties(data);
    } catch (err) {
      showMessage('Failed to load properties', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const handleRetrain = async () => {
    try {
      setIsRetraining(true);
      const res = await retrainModel();
      showMessage(res.message, 'success');
    } catch (err) {
      showMessage('Error retraining model', 'error');
    } finally {
      setIsRetraining(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this property?')) {
      try {
        await deleteProperty(id);
        setProperties(properties.filter(p => p.id !== id));
        showMessage('Property deleted', 'success');
      } catch (err) {
        showMessage('Error deleting property', 'error');
      }
    }
  };

  const handleEditClick = (property) => {
    setEditingId(property.id);
    setEditFormData(property);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditFormData({});
  };

  const handleSaveEdit = async () => {
    try {
      const updated = await updateProperty(editingId, editFormData);
      setProperties(properties.map(p => p.id === editingId ? updated : p));
      setEditingId(null);
      showMessage('Property updated', 'success');
    } catch (err) {
      showMessage('Error updating property', 'error');
    }
  };

  const handleInputChange = (e, field) => {
    let value = e.target.value;
    if (['Square_Feet', 'Bedrooms', 'Bathrooms', 'Age_Years', 'Has_Garage', 'Has_Garden', 'Price_INR'].includes(field)) {
      value = Number(value);
    }
    setEditFormData({ ...editFormData, [field]: value });
  };

  const handleAddNew = async () => {
    const newProp = {
      State: 'Maharashtra',
      City: 'Mumbai',
      Property_Type: 'Apartment',
      Furnishing: 'Unfurnished',
      Square_Feet: 1000,
      Bedrooms: 2,
      Bathrooms: 2,
      Age_Years: 5,
      Has_Garage: 0,
      Has_Garden: 0,
      Price_INR: 15000000
    };
    try {
      const created = await createProperty(newProp);
      setProperties([created, ...properties]);
      setEditingId(created.id);
      setEditFormData(created);
      showMessage('New property drafted, please edit and save.', 'success');
    } catch (err) {
      showMessage('Error creating property', 'error');
    }
  };

  if (loading) {
    return <div className="flex justify-center p-12 text-neon-cyan"><RefreshCw className="animate-spin" size={32} /></div>;
  }

  return (
    <div className="bg-white dark:bg-neon-card rounded-xl shadow-md dark:shadow-neon-cyan border border-slate-200 dark:border-neon-border p-6 transition-colors duration-300">
      
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white drop-shadow-sm dark:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">Property Database</h3>
          <p className="text-sm text-slate-500 dark:text-gray-400">Manage records and retrain ML models. Showing top 50 rows.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleAddNew}
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 dark:bg-transparent dark:border dark:border-neon-cyan text-white dark:text-neon-cyan rounded-lg hover:bg-teal-700 dark:hover:bg-neon-cyan dark:hover:text-black dark:shadow-neon-cyan transition-all"
          >
            <Plus size={16} /> Add New
          </button>
          <button 
            onClick={handleRetrain}
            disabled={isRetraining}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 dark:bg-transparent dark:border dark:border-neon-pink text-white dark:text-neon-pink rounded-lg hover:bg-slate-900 dark:hover:bg-neon-pink dark:hover:text-white dark:shadow-neon-pink transition-all disabled:opacity-50"
          >
            <RefreshCw size={16} className={isRetraining ? "animate-spin" : ""} /> 
            {isRetraining ? 'Training...' : 'Retrain Model'}
          </button>
        </div>
      </div>

      {message.text && (
        <div className={`mb-4 p-3 rounded-lg border ${message.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-500/50 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-500/50 text-red-700 dark:text-red-400'}`}>
          {message.text}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-neon-border">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-700 dark:text-neon-cyan uppercase bg-slate-50 dark:bg-neon-dark border-b border-slate-200 dark:border-neon-border">
            <tr>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">SqFt</th>
              <th className="px-4 py-3">Beds</th>
              <th className="px-4 py-3">Price (₹)</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {properties.map((prop) => (
              <tr key={prop.id} className="bg-white dark:bg-neon-card border-b border-slate-100 dark:border-neon-border/50 hover:bg-slate-50 dark:hover:bg-neon-dark/50 transition-colors">
                {editingId === prop.id ? (
                  <>
                    <td className="px-4 py-2">
                      <input className="w-full bg-slate-50 dark:bg-black border border-slate-300 dark:border-neon-border rounded px-2 py-1 dark:text-white focus:outline-none focus:border-neon-cyan focus:shadow-neon-cyan" value={editFormData.City || ''} onChange={e => handleInputChange(e, 'City')} />
                    </td>
                    <td className="px-4 py-2">
                      <input className="w-full bg-slate-50 dark:bg-black border border-slate-300 dark:border-neon-border rounded px-2 py-1 dark:text-white focus:outline-none focus:border-neon-cyan focus:shadow-neon-cyan" value={editFormData.Property_Type || ''} onChange={e => handleInputChange(e, 'Property_Type')} />
                    </td>
                    <td className="px-4 py-2">
                      <input type="number" className="w-20 bg-slate-50 dark:bg-black border border-slate-300 dark:border-neon-border rounded px-2 py-1 dark:text-white focus:outline-none focus:border-neon-cyan focus:shadow-neon-cyan" value={editFormData.Square_Feet || ''} onChange={e => handleInputChange(e, 'Square_Feet')} />
                    </td>
                    <td className="px-4 py-2">
                      <input type="number" className="w-16 bg-slate-50 dark:bg-black border border-slate-300 dark:border-neon-border rounded px-2 py-1 dark:text-white focus:outline-none focus:border-neon-cyan focus:shadow-neon-cyan" value={editFormData.Bedrooms || ''} onChange={e => handleInputChange(e, 'Bedrooms')} />
                    </td>
                    <td className="px-4 py-2">
                      <input type="number" className="w-28 bg-slate-50 dark:bg-black border border-slate-300 dark:border-neon-border rounded px-2 py-1 dark:text-white focus:outline-none focus:border-neon-cyan focus:shadow-neon-cyan" value={editFormData.Price_INR || ''} onChange={e => handleInputChange(e, 'Price_INR')} />
                    </td>
                    <td className="px-4 py-2 text-right flex justify-end gap-2">
                      <button onClick={handleSaveEdit} className="p-1 text-green-600 hover:text-green-800 dark:text-neon-cyan dark:hover:text-white transition-colors"><Save size={18} /></button>
                      <button onClick={handleCancelEdit} className="p-1 text-red-600 hover:text-red-800 dark:text-neon-pink dark:hover:text-white transition-colors"><X size={18} /></button>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{prop.City}</td>
                    <td className="px-4 py-3 dark:text-gray-300">{prop.Property_Type}</td>
                    <td className="px-4 py-3 dark:text-gray-300">{prop.Square_Feet}</td>
                    <td className="px-4 py-3 dark:text-gray-300">{prop.Bedrooms}</td>
                    <td className="px-4 py-3 font-semibold text-teal-600 dark:text-neon-cyan">₹{(prop.Price_INR / 100000).toFixed(2)}L</td>
                    <td className="px-4 py-3 text-right flex justify-end gap-3">
                      <button onClick={() => handleEditClick(prop)} className="text-slate-400 hover:text-teal-600 dark:hover:text-neon-cyan transition-colors"><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete(prop.id)} className="text-slate-400 hover:text-red-600 dark:hover:text-neon-pink transition-colors"><Trash2 size={16} /></button>
                    </td>
                  </>
                )}
              </tr>
            ))}
            {properties.length === 0 && (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-slate-500 dark:text-gray-400">
                  No properties found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPanel;