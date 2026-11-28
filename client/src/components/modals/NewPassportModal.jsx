import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { createPassport } from '../../services/api';
import { X, ShieldCheck, Plus, CheckCircle2 } from 'lucide-react';

export default function NewPassportModal() {
  const {
    isNewPassportModalOpen,
    setIsNewPassportModalOpen,
    addPassportToList,
    showToast
  } = useApp();

  const [deviceName, setDeviceName] = useState('');
  const [category, setCategory] = useState('Mobile');
  const [serialNumber, setSerialNumber] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('2024');
  const [submitting, setSubmitting] = useState(false);

  if (!isNewPassportModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!deviceName) {
      showToast('Please provide device model name', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const newPassport = await createPassport({
        deviceName,
        category,
        serialNumber: serialNumber || `SN-${Math.floor(100000 + Math.random() * 900000)}`,
        purchaseDate
      });
      addPassportToList(newPassport);
      setIsNewPassportModalOpen(false);
      setDeviceName('');
      setSerialNumber('');
    } catch (err) {
      showToast(err.message || 'Failed to enroll device', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-3xl bg-[#16243C] border border-[#243B60] p-6 sm:p-8 shadow-2xl relative">
        
        {/* Close Button */}
        <button
          onClick={() => setIsNewPassportModalOpen(false)}
          className="absolute top-6 right-6 p-1.5 rounded-xl bg-[#101B2D] text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <span className="text-xs font-bold text-teal-400 font-mono">LIFECYCLE ENROLLMENT</span>
          <h3 className="text-xl font-bold text-white mt-1">Enroll Device in Passport</h3>
          <p className="text-xs text-slate-400 mt-1">
            Create an immutable service record to preserve warranty validity and resale valuation.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Device Name / Model</label>
            <input
              type="text"
              required
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              placeholder="e.g. Sony Bravia 65-inch OLED"
              className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl px-4 py-2.5 text-white"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl px-3 py-2.5 text-white"
            >
              <option value="Mobile & Tablet">Mobile & Tablet</option>
              <option value="Laptop & Computer">Laptop & Computer</option>
              <option value="TV & Smart TV">TV & Smart TV</option>
              <option value="Refrigerator">Refrigerator</option>
              <option value="Washing Machine">Washing Machine</option>
              <option value="Air Conditioner (AC)">Air Conditioner (AC)</option>
              <option value="Microwave Oven">Microwave Oven</option>
              <option value="Water Purifier">Water Purifier</option>
              <option value="Geyser">Geyser</option>
              <option value="Mixer & Grinder">Mixer & Grinder</option>
              <option value="Other Home Appliances">Other Home Appliances</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Serial Number (Optional)</label>
            <input
              type="text"
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value)}
              placeholder="e.g. SN-892410-X (or leave blank to auto-generate)"
              className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl px-4 py-2.5 text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Year / Date of Purchase</label>
            <input
              type="text"
              value={purchaseDate}
              onChange={(e) => setPurchaseDate(e.target.value)}
              placeholder="e.g. Nov 2024"
              className="w-full bg-[#101B2D] border border-[#243B60] rounded-xl px-4 py-2.5 text-white"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsNewPassportModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#101B2D] text-slate-300 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{submitting ? "Enrolling..." : "Activate Passport"}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
