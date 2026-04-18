import React, { useState, useEffect } from 'react';
import axios from 'axios';

// ============================================================
// Sub-component: Category select dropdown
// ============================================================
function CategorySelect({ label, value, options, onChange, disabled, placeholder }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-600">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm
                   focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]
                   disabled:bg-gray-100 disabled:cursor-not-allowed transition"
      >
        <option value="">{placeholder}</option>
        {options.map(cat => (
          <option key={cat.id} value={cat.id}>{cat.name}</option>
        ))}
      </select>
    </div>
  );
}

// ============================================================
// MAIN COMPONENT: ProductEditModal
// ============================================================
export default function ProductEditModal({ product, onClose, onSaved }) {
  const [name, setName]   = useState('');
  const [price, setPrice] = useState('');

  // Thuộc tính — mỗi phần tử: { id, key, value }
  const [editAttrs, setEditAttrs] = useState([]);

  // Cascading category dropdowns (để đổi danh mục, tuỳ chọn)
  const [l1List, setL1List] = useState([]);
  const [l2List, setL2List] = useState([]);
  const [l3List, setL3List] = useState([]);
  const [selectedL1, setSelectedL1] = useState('');
  const [selectedL2, setSelectedL2] = useState('');
  const [selectedL3, setSelectedL3] = useState('');

  const [loading, setLoading] = useState(false);
  const [status, setStatus]   = useState(null);

  // ----------------------------------------------------------
  // Load L1 categories một lần khi mở modal
  // ----------------------------------------------------------
  useEffect(() => {
    axios.get('/api/categories/roots')
      .then(res => setL1List(res.data))
      .catch(() => {});
  }, []);

  // ----------------------------------------------------------
  // Khởi tạo form từ dữ liệu sản phẩm hiện tại
  // ----------------------------------------------------------
  useEffect(() => {
    if (!product) return;

    setName(product.name || '');
    setPrice(String(product.price ?? ''));
    setStatus(null);

    // Reset category selections
    setSelectedL1('');
    setSelectedL2('');
    setSelectedL3('');
    setL2List([]);
    setL3List([]);

    // Chuyển attributes thành mảng editable
    const attrs = product.attributes || {};
    setEditAttrs(
      Object.entries(attrs).map(([k, v], i) => ({
        id: i + 1,
        key: k,
        value: String(v),
      }))
    );
  }, [product?.id]); // eslint-disable-line

  // ----------------------------------------------------------
  // Handlers thay đổi danh mục (manual cascade, không reset attrs)
  // ----------------------------------------------------------
  const handleL1Change = async (val) => {
    setSelectedL1(val);
    setSelectedL2('');
    setSelectedL3('');
    setL2List([]);
    setL3List([]);
    if (!val) return;
    const res = await axios.get(`/api/categories/${val}/children`).catch(() => ({ data: [] }));
    setL2List(res.data);
  };

  const handleL2Change = async (val) => {
    setSelectedL2(val);
    setSelectedL3('');
    setL3List([]);
    if (!val) return;
    const res = await axios.get(`/api/categories/${val}/children`).catch(() => ({ data: [] }));
    setL3List(res.data);
  };

  // Danh mục leaf đang chọn; nếu không chọn thì giữ danh mục cũ
  const leafCategoryId = selectedL3 || selectedL2 || selectedL1;
  const effectiveCategoryId = leafCategoryId || product?.category?.id;

  // Nhãn danh mục mới được chọn
  const newCategoryLabel = [
    l1List.find(c => String(c.id) === selectedL1)?.name,
    l2List.find(c => String(c.id) === selectedL2)?.name,
    l3List.find(c => String(c.id) === selectedL3)?.name,
  ].filter(Boolean).join(' › ');

  // ----------------------------------------------------------
  // Handlers thuộc tính
  // ----------------------------------------------------------
  const addAttr = () =>
    setEditAttrs(prev => [...prev, { id: Date.now(), key: '', value: '' }]);

  const removeAttr = (id) =>
    setEditAttrs(prev => prev.filter(a => a.id !== id));

  const updateAttr = (id, field, val) =>
    setEditAttrs(prev => prev.map(a => a.id === id ? { ...a, [field]: val } : a));

  // ----------------------------------------------------------
  // Submit: PUT /api/products/{id}
  // ----------------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (!name.trim()) {
      setStatus({ type: 'error', message: 'Vui lòng nhập tên sản phẩm.' });
      return;
    }
    const parsedPrice = parseFloat(price);
    if (!price || isNaN(parsedPrice) || parsedPrice <= 0) {
      setStatus({ type: 'error', message: 'Vui lòng nhập giá hợp lệ (> 0).' });
      return;
    }
    if (!effectiveCategoryId) {
      setStatus({ type: 'error', message: 'Sản phẩm phải có danh mục.' });
      return;
    }

    // Gom attributes
    const attributes = {};
    editAttrs.forEach(a => {
      const k = a.key.trim();
      const v = a.value.trim();
      if (k && v) attributes[k] = v;
    });

    const payload = {
      name:       name.trim(),
      price:      parsedPrice,
      categoryId: parseInt(effectiveCategoryId, 10),
      attributes,
    };

    try {
      setLoading(true);
      await axios.put(`/api/products/${product.id}`, payload);
      setStatus({ type: 'success', message: 'Cập nhật sản phẩm thành công!' });
      setTimeout(onSaved, 700);
    } catch (err) {
      const msg = err.response?.data || 'Có lỗi xảy ra. Vui lòng thử lại.';
      setStatus({ type: 'error', message: msg });
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------------------------------
  // Đóng khi click backdrop
  // ----------------------------------------------------------
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  // ==========================================================
  // RENDER
  // ==========================================================
  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 sticky top-0 bg-white rounded-t-xl">
          <h2 className="text-base font-semibold text-[#1e3a5f] uppercase tracking-wide">
            Sửa sản phẩm
            <span className="ml-2 text-gray-400 font-normal normal-case text-sm">
              #{product?.id}
            </span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full
                       text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {/* --- Tên + Giá --- */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-600">
                Tên sản phẩm <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] transition"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-600">
                Giá (₫) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={price}
                onChange={e => setPrice(e.target.value)}
                min="0"
                step="1000"
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] transition"
              />
            </div>
          </div>

          {/* --- Danh mục hiện tại --- */}
          {product?.category && (
            <div className="text-sm text-gray-600">
              Danh mục hiện tại:{' '}
              <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-medium">
                {product.category.name}
              </span>
            </div>
          )}

          {/* --- Cascading dropdown (tuỳ chọn đổi danh mục) --- */}
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 space-y-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Thay đổi danh mục{' '}
              <span className="font-normal normal-case text-gray-400">(bỏ trống để giữ nguyên)</span>
            </p>

            <CategorySelect
              label="Ngành hàng (Cấp 1)"
              value={selectedL1}
              options={l1List}
              onChange={handleL1Change}
              disabled={l1List.length === 0}
              placeholder="-- Giữ nguyên / Chọn danh mục mới --"
            />

            {selectedL1 && l2List.length > 0 && (
              <CategorySelect
                label="Danh mục (Cấp 2)"
                value={selectedL2}
                options={l2List}
                onChange={handleL2Change}
                disabled={false}
                placeholder="-- Chọn danh mục --"
              />
            )}

            {selectedL2 && l3List.length > 0 && (
              <CategorySelect
                label="Danh mục chi tiết (Cấp 3)"
                value={selectedL3}
                options={l3List}
                onChange={setSelectedL3}
                disabled={false}
                placeholder="-- Chọn danh mục chi tiết --"
              />
            )}

            {leafCategoryId && (
              <p className="text-xs text-emerald-700 font-medium">
                Danh mục mới:{' '}
                <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  {newCategoryLabel}
                </span>
              </p>
            )}
          </div>

          {/* --- Thuộc tính --- */}
          <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-3">
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
              Thuộc tính sản phẩm
            </p>

            {editAttrs.length === 0 && (
              <p className="text-xs text-blue-400 italic">Chưa có thuộc tính nào.</p>
            )}

            {editAttrs.map(attr => (
              <div key={attr.id} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={attr.key}
                  onChange={e => updateAttr(attr.id, 'key', e.target.value)}
                  placeholder="Tên thuộc tính"
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm
                             focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-white transition"
                />
                <input
                  type="text"
                  value={attr.value}
                  onChange={e => updateAttr(attr.id, 'value', e.target.value)}
                  placeholder="Giá trị"
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm
                             focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => removeAttr(attr.id)}
                  title="Xóa thuộc tính"
                  className="w-8 h-8 flex items-center justify-center rounded-lg
                             text-red-400 hover:text-red-600 hover:bg-red-50 transition flex-shrink-0"
                >
                  ✕
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={addAttr}
              className="flex items-center gap-1.5 text-sm font-medium text-blue-700
                         hover:text-blue-900 hover:underline transition"
            >
              <span className="text-lg leading-none">+</span> Thêm thuộc tính
            </button>
          </div>

          {/* --- Thông báo --- */}
          {status && (
            <div
              className={`rounded-lg px-4 py-3 text-sm font-medium
                ${status.type === 'success'
                  ? 'bg-green-100 text-green-800 border border-green-300'
                  : 'bg-red-100 text-red-800 border border-red-300'
                }`}
            >
              {status.type === 'success' ? '✓ ' : '✗ '}{status.message}
            </div>
          )}

          {/* --- Buttons --- */}
          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-lg border border-gray-300 text-gray-600
                         hover:bg-gray-100 text-sm font-medium transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-[#1e3a5f] hover:bg-[#16304f] text-white rounded-lg
                         text-sm font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}