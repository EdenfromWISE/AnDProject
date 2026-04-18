import React, { useState, useEffect } from 'react';
import axios from 'axios';

// =============================================================
// Cấu hình Dynamic Fields theo ngành hàng gốc (L1 category)
// Backend Strategy pattern sẽ validate đúng các field bắt buộc này
// =============================================================
const CATEGORY_FIELD_CONFIG = {
  'Điện tử': [
    { key: 'Bao_hanh',  label: 'Bảo hành (*)',  required: true,  placeholder: 'VD: 12 tháng' },
    { key: 'RAM',       label: 'RAM',            required: false, placeholder: 'VD: 8GB, 16GB' },
    { key: 'Storage',   label: 'Dung lượng',     required: false, placeholder: 'VD: 256GB, 512GB' },
    { key: 'CPU',       label: 'Chip xử lý',     required: false, placeholder: 'VD: A17 Pro, i7-13700H' },
  ],
  'Thời trang': [
    { key: 'Size',        label: 'Size (*)',      required: true,  placeholder: 'VD: S, M, L, XL, XXL' },
    { key: 'Màu',         label: 'Màu sắc',       required: false, placeholder: 'VD: Đỏ, Trắng, Đen' },
    { key: 'Chất liệu',   label: 'Chất liệu',     required: false, placeholder: 'VD: Cotton, Polyester' },
  ],
};

// =============================================================
// Helper: resolve field config từ tên danh mục L1
// =============================================================
function getFieldsForCategory(l1Name) {
  for (const [catKey, fields] of Object.entries(CATEGORY_FIELD_CONFIG)) {
    if (l1Name && l1Name.includes(catKey)) return fields;
  }
  return []; // Danh mục không có cấu hình riêng → form thuần túy
}

// =============================================================
// Sub-component: Select dropdown có label
// =============================================================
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

// =============================================================
// Sub-component: Dynamic attribute input field
// =============================================================
function DynamicField({ field, value, onChange }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-600">
        {field.label}
        {field.required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        type="text"
        value={value || ''}
        onChange={e => onChange(field.key, e.target.value)}
        placeholder={field.placeholder}
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm
                   focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] transition"
      />
    </div>
  );
}

// =============================================================
// MAIN COMPONENT: ProductCreationForm
// =============================================================
export default function ProductCreationForm({ onCreated }) {
  // --- Danh mục ---
  const [l1List, setL1List] = useState([]);   // Cấp 1 (root)
  const [l2List, setL2List] = useState([]);   // Cấp 2
  const [l3List, setL3List] = useState([]);   // Cấp 3

  const [selectedL1, setSelectedL1] = useState('');
  const [selectedL2, setSelectedL2] = useState('');
  const [selectedL3, setSelectedL3] = useState('');

  // --- Form ---
  const [name, setName]   = useState('');
  const [price, setPrice] = useState('');
  const [attrValues, setAttrValues] = useState({}); // { Bao_hanh: "12 tháng", ... }

  // --- Dynamic fields config dựa trên L1 ---
  const [dynamicFields, setDynamicFields] = useState([]);

  // --- Thuộc tính tùy chỉnh do người dùng tự thêm ---
  // Mỗi phần tử: { id: number (unique key), key: string, value: string }
  const [customAttrs, setCustomAttrs] = useState([]);

  // --- Trạng thái submit ---
  const [loading, setLoading]   = useState(false);
  const [status, setStatus]     = useState(null); // { type: 'success'|'error', message }
  const [result, setResult]     = useState(null); // ProductResponseDto từ backend

  // -------------------------------------------------------
  // Load L1 categories khi mount
  // -------------------------------------------------------
  useEffect(() => {
    axios.get('/api/categories/roots')
      .then(res => setL1List(res.data))
      .catch(() => setStatus({ type: 'error', message: 'Không thể tải danh mục. Kiểm tra backend.' }));
  }, []);

  // -------------------------------------------------------
  // Khi L1 thay đổi → load L2, reset L2/L3/dynamic fields
  // -------------------------------------------------------
  useEffect(() => {
    setSelectedL2('');
    setSelectedL3('');
    setL2List([]);
    setL3List([]);
    setDynamicFields([]);
    setAttrValues({});
    setCustomAttrs([]);

    if (!selectedL1) return;

    axios.get(`/api/categories/${selectedL1}/children`)
      .then(res => {
        setL2List(res.data);
        // Nếu L1 không có con → L1 là leaf, hiển thị fields ngay
        if (res.data.length === 0) {
          const l1Name = l1List.find(c => String(c.id) === selectedL1)?.name || '';
          setDynamicFields(getFieldsForCategory(l1Name));
        }
      });
  }, [selectedL1]); // eslint-disable-line

  // -------------------------------------------------------
  // Khi L2 thay đổi → load L3, reset L3/dynamic fields
  // -------------------------------------------------------
  useEffect(() => {
    setSelectedL3('');
    setL3List([]);
    setDynamicFields([]);
    setAttrValues({});
    setCustomAttrs([]);

    if (!selectedL2) return;

    axios.get(`/api/categories/${selectedL2}/children`)
      .then(res => {
        setL3List(res.data);
        // Nếu L2 không có con → L2 là leaf, hiển thị fields
        if (res.data.length === 0) {
          const l1Name = l1List.find(c => String(c.id) === selectedL1)?.name || '';
          setDynamicFields(getFieldsForCategory(l1Name));
        }
      });
  }, [selectedL2]); // eslint-disable-line

  // -------------------------------------------------------
  // Khi L3 thay đổi → L3 luôn là leaf → hiển thị dynamic fields
  // -------------------------------------------------------
  useEffect(() => {
    if (!selectedL3) return;
    setAttrValues({});
    setCustomAttrs([]);
    const l1Name = l1List.find(c => String(c.id) === selectedL1)?.name || '';
    setDynamicFields(getFieldsForCategory(l1Name));
  }, [selectedL3]); // eslint-disable-line

  // -------------------------------------------------------
  // Handler: cập nhật giá trị predefined attribute
  // -------------------------------------------------------
  const handleAttrChange = (key, value) => {
    setAttrValues(prev => ({ ...prev, [key]: value }));
  };

  // -------------------------------------------------------
  // Handlers: thêm / xoá / sửa custom attribute (key-value tự do)
  // -------------------------------------------------------
  const addCustomAttr = () => {
    setCustomAttrs(prev => [...prev, { id: Date.now(), key: '', value: '' }]);
  };

  const removeCustomAttr = (id) => {
    setCustomAttrs(prev => prev.filter(a => a.id !== id));
  };

  const updateCustomAttr = (id, field, val) => {
    setCustomAttrs(prev =>
      prev.map(a => a.id === id ? { ...a, [field]: val } : a)
    );
  };

  // -------------------------------------------------------
  // Leaf category ID: ưu tiên L3 → L2 → L1
  // -------------------------------------------------------
  const leafCategoryId = selectedL3 || selectedL2 || selectedL1;

  // -------------------------------------------------------
  // SUBMIT: Gọi POST /api/products
  // -------------------------------------------------------
  const handleSubmit = async e => {
    e.preventDefault();
    setStatus(null);
    setResult(null);

    // Validate phía client trước khi gửi
    if (!name.trim()) {
      setStatus({ type: 'error', message: 'Vui lòng nhập tên sản phẩm.' });
      return;
    }
    if (!price || isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
      setStatus({ type: 'error', message: 'Vui lòng nhập giá hợp lệ (> 0).' });
      return;
    }
    if (!leafCategoryId) {
      setStatus({ type: 'error', message: 'Vui lòng chọn danh mục cho sản phẩm.' });
      return;
    }

    // Thu thập attributes — predefined fields + custom attrs
    const attributes = {};
    dynamicFields.forEach(field => {
      const val = (attrValues[field.key] || '').trim();
      if (val) attributes[field.key] = val;
    });
    customAttrs.forEach(attr => {
      const k = attr.key.trim();
      const v = attr.value.trim();
      if (k && v) attributes[k] = v; // bỏ qua dòng chưa điền
    });

    const payload = {
      name:       name.trim(),
      price:      parseFloat(price),
      categoryId: parseInt(leafCategoryId, 10),
      attributes,
    };

    try {
      setLoading(true);
      const res = await axios.post('/api/products', payload);
      setResult(res.data);  // ProductResponseDto
      setStatus({ type: 'success', message: 'Tạo sản phẩm thành công!' });
      // Reset form
      setName('');
      setPrice('');
      setAttrValues({});
      setCustomAttrs([]);
      setSelectedL1('');
      if (onCreated) onCreated();
    } catch (err) {
      const msg = err.response?.data || 'Có lỗi xảy ra. Vui lòng thử lại.';
      setStatus({ type: 'error', message: msg });
    } finally {
      setLoading(false);
    }
  };

  // =============================================================
  // RENDER
  // =============================================================
  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-base font-semibold text-[#1e3a5f] uppercase tracking-wide mb-6">
        Tạo sản phẩm mới
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* --- Thông tin cơ bản --- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-600">
              Tên sản phẩm <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="VD: iPhone 15 Pro"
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
              placeholder="VD: 25000000"
              min="0"
              step="1000"
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] transition"
            />
          </div>
        </div>

        {/* --- Cascading Dropdown (3 cấp) --- */}
        <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 space-y-3">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Danh mục sản phẩm
          </p>

          {/* L1: Danh mục gốc */}
          <CategorySelect
            label="Ngành hàng (Cấp 1)"
            value={selectedL1}
            options={l1List}
            onChange={setSelectedL1}
            disabled={l1List.length === 0}
            placeholder="-- Chọn ngành hàng --"
          />

          {/* L2: Danh mục con — chỉ hiện khi L1 đã chọn và có con */}
          {selectedL1 && l2List.length > 0 && (
            <CategorySelect
              label="Danh mục (Cấp 2)"
              value={selectedL2}
              options={l2List}
              onChange={setSelectedL2}
              disabled={false}
              placeholder="-- Chọn danh mục --"
            />
          )}

          {/* L3: Danh mục chi tiết — chỉ hiện khi L2 đã chọn và có con */}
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

          {/* Badge hiển thị danh mục đang chọn */}
          {leafCategoryId && (
            <p className="text-xs text-[#1e3a5f] font-medium">
              Danh mục đã chọn:{' '}
              <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                {[
                  l1List.find(c => String(c.id) === selectedL1)?.name,
                  l2List.find(c => String(c.id) === selectedL2)?.name,
                  l3List.find(c => String(c.id) === selectedL3)?.name,
                ].filter(Boolean).join(' › ')}
              </span>
            </p>
          )}
        </div>

        {/* --- Thuộc tính ngành hàng (predefined + custom) --- */}
        {leafCategoryId && (
          <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-3">
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
              Thuộc tính ngành hàng
              {dynamicFields.length > 0 && (
                <span className="ml-2 text-blue-500 font-normal normal-case">
                  (sinh động theo danh mục đã chọn)
                </span>
              )}
            </p>

            {/* Predefined fields (bắt buộc theo ngành hàng) */}
            {dynamicFields.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {dynamicFields.map(field => (
                  <DynamicField
                    key={field.key}
                    field={field}
                    value={attrValues[field.key] || ''}
                    onChange={handleAttrChange}
                  />
                ))}
              </div>
            )}

            {/* Custom attributes — mỗi dòng là một cặp key / value */}
            {customAttrs.length > 0 && (
              <div className="space-y-2">
                {dynamicFields.length > 0 && (
                  <p className="text-xs font-medium text-blue-600">Thuộc tính bổ sung:</p>
                )}
                {customAttrs.map(attr => (
                  <div key={attr.id} className="flex gap-2 items-center">
                    <input
                      type="text"
                      value={attr.key}
                      onChange={e => updateCustomAttr(attr.id, 'key', e.target.value)}
                      placeholder="Tên thuộc tính"
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm
                                 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-white transition"
                    />
                    <input
                      type="text"
                      value={attr.value}
                      onChange={e => updateCustomAttr(attr.id, 'value', e.target.value)}
                      placeholder="Giá trị"
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm
                                 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-white transition"
                    />
                    <button
                      type="button"
                      onClick={() => removeCustomAttr(attr.id)}
                      title="Xoá thuộc tính này"
                      className="w-8 h-8 flex items-center justify-center rounded-lg
                                 text-red-400 hover:text-red-600 hover:bg-red-50 transition flex-shrink-0"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Nút thêm thuộc tính */}
            <button
              type="button"
              onClick={addCustomAttr}
              className="flex items-center gap-1.5 text-sm font-medium text-blue-700
                         hover:text-blue-900 hover:underline transition"
            >
              <span className="text-lg leading-none">+</span> Thêm thuộc tính
            </button>
          </div>
        )}

        {/* --- Nút Submit --- */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#1e3a5f] hover:bg-[#16304f] text-white font-semibold
                     py-2.5 rounded-lg transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Đang xử lý...' : 'Tạo sản phẩm'}
        </button>

        {/* --- Thông báo kết quả --- */}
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

        {/* --- Kết quả từ Backend (ProductResponseDto) --- */}
        {result && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm space-y-1">
            <p className="font-semibold text-[#1e3a5f] mb-2">Thông tin sản phẩm vừa tạo:</p>
            <p><span className="text-gray-500">ID:</span> {result.id}</p>
            <p><span className="text-gray-500">Tên:</span> {result.name}</p>
            <p>
              <span className="text-gray-500">Giá:</span>{' '}
              {result.price?.toLocaleString('vi-VN')} ₫
            </p>
            <p><span className="text-gray-500">Danh mục:</span> {result.categoryName}</p>
            {result.attributes && Object.keys(result.attributes).length > 0 && (
              <p>
                <span className="text-gray-500">Thuộc tính: </span>
                <code className="bg-gray-100 px-1 rounded text-xs">
                  {JSON.stringify(result.attributes)}
                </code>
              </p>
            )}
            {/* formattedDescription: output từ DECORATOR pattern trên backend */}
            <p className="text-xs text-gray-500 italic mt-2 border-t pt-2">
              {result.formattedDescription}
            </p>
          </div>
        )}
      </form>
    </div>
  );
}