import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

// ─── Attribute config per category ───────────────────────────────────────────
const CATEGORY_ATTRIBUTES = {
  Electronics: [
    { key: 'performance',      label: 'Hiệu năng' },
    { key: 'battery_life',     label: 'Thời lượng pin' },
    { key: 'durability',       label: 'Độ bền' },
    { key: 'build_quality',    label: 'Chất lượng build' },
    { key: 'value_for_money',  label: 'Giá trị tiền bỏ ra' },
    { key: 'after_sale_service', label: 'Dịch vụ sau bán' },
  ],
  Fashion: [
    { key: 'design',           label: 'Thiết kế' },
    { key: 'color_variety',    label: 'Màu sắc đa dạng' },
    { key: 'packaging',        label: 'Đóng gói' },
    { key: 'fabric_quality',   label: 'Chất liệu vải' },
    { key: 'comfort',          label: 'Độ thoải mái' },
    { key: 'value_for_money',  label: 'Giá trị tiền bỏ ra' },
    { key: 'durability',       label: 'Độ bền' },
  ],
  default: [
    { key: 'quality',          label: 'Chất lượng' },
    { key: 'value_for_money',  label: 'Giá trị tiền bỏ ra' },
    { key: 'durability',       label: 'Độ bền' },
    { key: 'customer_service', label: 'Dịch vụ khách hàng' },
  ],
};

const STAR_COLORS = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e'];

function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          onMouseEnter={() => setHover(s)}
          onMouseLeave={() => setHover(0)}
          className="text-2xl transition-transform hover:scale-110"
          style={{ color: (hover || value) >= s ? '#f59e0b' : '#d1d5db' }}
        >
          ★
        </button>
      ))}
    </div>
  );
}

// ─── AttributeStatsPanel ─────────────────────────────────────────────────────
function AttributeStatsPanel({ productId }) {
  const [stats, setStats] = useState([]);

  useEffect(() => {
    if (!productId) return;
    axios.get(`/api/feedbacks/product/${productId}/attribute-stats`)
      .then(r => setStats(r.data))
      .catch(() => setStats([]));
  }, [productId]);

  if (stats.length === 0) {
    return (
      <div className="text-center text-gray-400 py-8 text-sm">
        Chưa có đánh giá đa chiều nào cho sản phẩm này.
      </div>
    );
  }

  const radarData = stats.map(s => ({
    attribute: s.attributeName.replace(/_/g, ' '),
    'Weighted': parseFloat(s.weightedAvg.toFixed(2)),
    'Bayesian': parseFloat(s.bayesianAvg.toFixed(2)),
  }));

  const barData = stats.map(s => ({
    name: s.attributeName.replace(/_/g, ' '),
    bayesian: parseFloat(s.bayesianAvg.toFixed(2)),
    count: s.totalRatings,
  }));

  return (
    <div className="space-y-6">
      {/* Radar Chart */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">
          Biểu đồ radar — Weighted vs Bayesian Average
        </h4>
        <ResponsiveContainer width="100%" height={280}>
          <RadarChart data={radarData}>
            <PolarGrid />
            <PolarAngleAxis dataKey="attribute" tick={{ fontSize: 11 }} />
            <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fontSize: 10 }} />
            <Radar name="Weighted" dataKey="Weighted" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} />
            <Radar name="Bayesian" dataKey="Bayesian" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} />
            <Tooltip formatter={(v) => v.toFixed(2)} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Bar Chart */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">
          Điểm Bayesian theo thuộc tính (ổn định khi ít data)
        </h4>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={barData} layout="vertical" margin={{ left: 20, right: 30 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" domain={[0, 5]} tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={110} />
            <Tooltip formatter={(v, n) => [v.toFixed(2), n === 'bayesian' ? 'Bayesian avg' : n]} />
            <Bar dataKey="bayesian" radius={[0, 4, 4, 0]}>
              {barData.map((entry, i) => (
                <Cell key={i} fill={entry.bayesian >= 4 ? '#22c55e' : entry.bayesian >= 3 ? '#3b82f6' : '#ef4444'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left py-2 px-3 text-gray-500 font-medium">Thuộc tính</th>
              <th className="text-center py-2 px-3 text-blue-600 font-medium">Weighted Avg</th>
              <th className="text-center py-2 px-3 text-purple-600 font-medium">Bayesian Avg</th>
              <th className="text-center py-2 px-3 text-gray-500 font-medium">Số đánh giá</th>
            </tr>
          </thead>
          <tbody>
            {stats.map((s, i) => (
              <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-2 px-3 font-medium text-gray-700 capitalize">
                  {s.attributeName.replace(/_/g, ' ')}
                </td>
                <td className="py-2 px-3 text-center text-blue-700 font-mono">
                  {s.weightedAvg.toFixed(2)}
                </td>
                <td className="py-2 px-3 text-center text-purple-700 font-mono">
                  {s.bayesianAvg.toFixed(2)}
                </td>
                <td className="py-2 px-3 text-center text-gray-500">{s.totalRatings}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-400 italic">
        Bayesian Average ổn định hơn khi ít dữ liệu — kéo về prior mean 3.5 với C=5 (IMDB-style ranking).
        Weighted Average ưu tiên đánh giá gần đây hơn.
      </p>
    </div>
  );
}

// ─── MultiAttributeForm ───────────────────────────────────────────────────────
function MultiAttributeForm({ product, onSubmitted }) {
  const categoryName = product?.category?.name || 'default';
  const attributes = CATEGORY_ATTRIBUTES[categoryName] || CATEGORY_ATTRIBUTES.default;

  const [form, setForm] = useState({
    username: '',
    rating: 0,
    comment: '',
    attributeRatings: {},
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const setAttrRating = (key, val) => {
    setForm(f => ({ ...f, attributeRatings: { ...f.attributeRatings, [key]: val } }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.rating) { setResult({ error: 'Vui lòng chọn điểm tổng thể.' }); return; }

    setSubmitting(true);
    setResult(null);
    try {
      await axios.post('/api/feedbacks/multi', {
        productId: product.id,
        username:  form.username || null,
        rating:    form.rating,
        comment:   form.comment,
        attributeRatings: form.attributeRatings,
      });
      setResult({ success: true });
      setForm({ username: '', rating: 0, comment: '', attributeRatings: {} });
      onSubmitted?.();
    } catch (err) {
      setResult({ error: err.response?.data?.error || 'Lỗi khi gửi đánh giá.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Overall rating */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Điểm tổng thể <span className="text-red-500">*</span>
        </label>
        <StarPicker value={form.rating} onChange={(v) => setForm(f => ({ ...f, rating: v }))} />
      </div>

      {/* Username */}
      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">Tên người dùng</label>
        <input
          type="text"
          value={form.username}
          onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
          placeholder="Để trống nếu ẩn danh"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
      </div>

      {/* Comment */}
      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">Nhận xét</label>
        <textarea
          value={form.comment}
          onChange={e => setForm(f => ({ ...f, comment: e.target.value }))}
          rows={3}
          placeholder="Chia sẻ trải nghiệm của bạn..."
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
        />
      </div>

      {/* Per-attribute ratings */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Đánh giá từng chiều
          <span className="ml-2 text-xs text-gray-400 font-normal">
            (Chain of Responsibility: RatingRange → AttributeCount → DuplicateSubmit)
          </span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {attributes.map(attr => (
            <div key={attr.key} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
              <span className="text-sm text-gray-600 w-36">{attr.label}</span>
              <StarPicker
                value={form.attributeRatings[attr.key] || 0}
                onChange={(v) => setAttrRating(attr.key, v)}
              />
            </div>
          ))}
        </div>
      </div>

      {result?.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
          {result.error}
        </div>
      )}
      {result?.success && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-lg">
          Đánh giá của bạn đã được ghi nhận. Biểu đồ sẽ cập nhật tự động.
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg text-sm transition disabled:opacity-50"
      >
        {submitting ? 'Đang gửi...' : 'Gửi đánh giá đa chiều'}
      </button>
    </form>
  );
}

// ─── ProductVariantSelector ───────────────────────────────────────────────────
function ProductVariantSelector({ productId }) {
  const [variants, setVariants] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!productId) return;
    setSelected(null);
    axios.get(`/api/products/${productId}/variants`)
      .then(r => { setVariants(r.data); if (r.data.length > 0) setSelected(r.data[0].id); })
      .catch(() => setVariants([]));
  }, [productId]);

  if (variants.length === 0) return null;

  const current = variants.find(v => v.id === selected);

  const label = (v) => {
    const parts = [v.color, v.size].filter(Boolean);
    return parts.length ? parts.join(' / ') : `SKU: ${v.sku}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Chọn phiên bản</h3>
      <div className="flex flex-wrap gap-2 mb-4">
        {variants.map(v => (
          <button
            key={v.id}
            onClick={() => setSelected(v.id)}
            className={`px-3 py-1.5 rounded-lg text-sm border transition ${
              selected === v.id
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300'
            } ${v.stockQuantity === 0 ? 'opacity-40 cursor-not-allowed' : ''}`}
            disabled={v.stockQuantity === 0}
          >
            {label(v)}
            {v.stockQuantity === 0 && <span className="ml-1 text-xs">(Hết)</span>}
          </button>
        ))}
      </div>
      {current && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-400 mb-0.5">SKU</p>
            <p className="font-mono font-medium text-gray-700">{current.sku}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-400 mb-0.5">Tồn kho</p>
            <p className={`font-semibold ${current.stockQuantity > 0 ? 'text-green-600' : 'text-red-500'}`}>
              {current.stockQuantity > 0 ? `${current.stockQuantity} sản phẩm` : 'Hết hàng'}
            </p>
          </div>
          {current.color && (
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-400 mb-0.5">Màu sắc</p>
              <p className="font-medium text-gray-700">{current.color}</p>
            </div>
          )}
          {current.priceModifier !== 0 && (
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-400 mb-0.5">Giá thêm</p>
              <p className="font-semibold text-blue-600">
                +{current.priceModifier?.toLocaleString('vi-VN')}₫
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── ProductImageGallery ──────────────────────────────────────────────────────
function ProductImageGallery({ productId }) {
  const [images, setImages]   = useState([]);
  const [active, setActive]   = useState(null);

  useEffect(() => {
    if (!productId) return;
    axios.get(`/api/products/${productId}/images`)
      .then(r => {
        setImages(r.data);
        const primary = r.data.find(i => i.isPrimary) || r.data[0];
        setActive(primary?.id ?? null);
      })
      .catch(() => setImages([]));
  }, [productId]);

  if (images.length === 0) return null;

  const current = images.find(i => i.id === active);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Hình ảnh sản phẩm</h3>
      <div className="flex gap-4">
        {/* Main image */}
        <div className="flex-1 bg-gray-50 rounded-xl overflow-hidden flex items-center justify-center h-48">
          {current ? (
            <img
              src={current.imageUrl}
              alt="product"
              className="object-contain h-full w-full"
              onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }}
            />
          ) : null}
          <div className="hidden items-center justify-center h-full w-full text-gray-300 text-xs">
            Không tải được ảnh
          </div>
        </div>
        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex flex-col gap-2">
            {images.map(img => (
              <button
                key={img.id}
                onClick={() => setActive(img.id)}
                className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition ${
                  active === img.id ? 'border-blue-500' : 'border-gray-100 hover:border-blue-300'
                }`}
              >
                <img
                  src={img.imageUrl}
                  alt=""
                  className="object-cover w-full h-full"
                  onError={e => { e.target.parentElement.classList.add('bg-gray-100'); }}
                />
                {img.isPrimary && (
                  <span className="absolute text-xs bg-blue-500 text-white px-1 rounded">★</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── FeedbackList ─────────────────────────────────────────────────────────────
function FeedbackList({ productId, refreshKey }) {
  const [feedbacks,    setFeedbacks]    = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [voteCounts,   setVoteCounts]   = useState({});   // { feedbackId: count }
  const [votedIds,     setVotedIds]     = useState(new Set());

  useEffect(() => {
    if (!productId) return;
    setLoading(true);
    axios.get(`/api/feedbacks/product/${productId}`)
      .then(async r => {
        setFeedbacks(r.data);
        // Tải số vote cho từng feedback song song
        const counts = {};
        await Promise.all(r.data.map(async fb => {
          try {
            const res = await axios.get(`/api/feedbacks/${fb.id}/vote`);
            counts[fb.id] = res.data.helpfulCount;
          } catch { counts[fb.id] = 0; }
        }));
        setVoteCounts(counts);
      })
      .catch(() => setFeedbacks([]))
      .finally(() => setLoading(false));
  }, [productId, refreshKey]);

  const handleVote = async (feedbackId) => {
    if (votedIds.has(feedbackId)) return;
    try {
      // Dùng userId=1 (admin) tạm thời vì chưa có auth
      const res = await axios.post(`/api/feedbacks/${feedbackId}/vote?userId=1`);
      setVoteCounts(prev => ({ ...prev, [feedbackId]: res.data.helpfulCount }));
      setVotedIds(prev => new Set([...prev, feedbackId]));
    } catch (err) {
      const msg = err.response?.data?.error;
      if (msg) alert(msg);
    }
  };

  if (loading) {
    return <div className="text-center text-gray-400 py-8 text-sm">Đang tải...</div>;
  }
  if (feedbacks.length === 0) {
    return <div className="text-center text-gray-400 py-8 text-sm">Chưa có đánh giá nào.</div>;
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-400">{feedbacks.length} đánh giá</p>
      {feedbacks.map(fb => (
        <div key={fb.id} className="border border-gray-100 rounded-xl p-4 hover:bg-gray-50 transition">
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                {fb.user ? fb.user.username[0].toUpperCase() : '?'}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  {fb.user ? fb.user.username : 'Ẩn danh'}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(fb.createdAt).toLocaleDateString('vi-VN', {
                    day: '2-digit', month: '2-digit', year: 'numeric'
                  })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {fb.isVerifiedPurchase && (
                <span className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full">
                  ✓ Đã mua hàng
                </span>
              )}
              <div className="flex">
                {[1,2,3,4,5].map(s => (
                  <span key={s} className="text-lg"
                    style={{ color: s <= fb.overallRating ? '#f59e0b' : '#d1d5db' }}>★</span>
                ))}
              </div>
              <span className="text-sm font-bold text-gray-700">{fb.overallRating}/5</span>
            </div>
          </div>

          {/* Comment */}
          {fb.comment && (
            <p className="text-sm text-gray-600 leading-relaxed mb-3">{fb.comment}</p>
          )}

          {/* Helpful vote */}
          <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
            <button
              onClick={() => handleVote(fb.id)}
              disabled={votedIds.has(fb.id)}
              className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition ${
                votedIds.has(fb.id)
                  ? 'bg-blue-50 text-blue-600 border-blue-200 cursor-default'
                  : 'text-gray-500 border-gray-200 hover:bg-gray-100'
              }`}
            >
              👍 {votedIds.has(fb.id) ? 'Đã vote' : 'Hữu ích'}
            </button>
            {(voteCounts[fb.id] ?? 0) > 0 && (
              <span className="text-xs text-gray-400">
                {voteCounts[fb.id]} người thấy hữu ích
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main FeedbackAnalysis Component ─────────────────────────────────────────
export default function FeedbackAnalysis({ productId: initialId }) {
  const [allProducts, setAllProducts]   = useState([]);
  const [categories,  setCategories]    = useState([]);
  const [brands,      setBrands]        = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [selectedBrandId,    setSelectedBrandId]    = useState(null);
  const [selectedId,  setSelectedId]    = useState(null);
  const [product,     setProduct]       = useState(null);
  const [statsKey,    setStatsKey]      = useState(0);
  const [activePanel, setActivePanel]   = useState('list');

  // Load danh sách gốc
  useEffect(() => {
    axios.get('/api/products').then(r => setAllProducts(r.data));
    axios.get('/api/categories').then(r => setCategories(r.data));
    axios.get('/api/brands').then(r => setBrands(r.data));
  }, []);

  // Khi nhảy từ Module 1: auto-fill category, brand, product
  useEffect(() => {
    if (!initialId || allProducts.length === 0) return;
    const p = allProducts.find(p => p.id === initialId);
    if (!p) return;
    setSelectedCategoryId(p.category?.id ?? null);
    setSelectedBrandId(p.brand?.id ?? null);
    setSelectedId(initialId);
  }, [initialId, allProducts]);

  // Lấy tất cả ID con cháu (bao gồm chính nó) của một category
  const getDescendantIds = (catId) => {
    const result = new Set([catId]);
    const queue = [catId];
    while (queue.length > 0) {
      const current = queue.shift();
      categories
        .filter(c => c.parentId === current)
        .forEach(c => { result.add(c.id); queue.push(c.id); });
    }
    return result;
  };

  // Sản phẩm theo category (bao gồm tất cả danh mục con cháu)
  const productsByCategory = allProducts.filter(p => {
    if (!selectedCategoryId) return true;
    const ids = getDescendantIds(selectedCategoryId);
    return ids.has(p.category?.id);
  });

  // Brand có sản phẩm trong category đã chọn
  const availableBrands = brands.filter(b =>
    productsByCategory.some(p => p.brand?.id === b.id)
  );

  // Sản phẩm cuối cùng sau khi lọc cả category lẫn brand
  const filteredProducts = productsByCategory.filter(p =>
    !selectedBrandId || p.brand?.id === selectedBrandId
  );

  // Khi đổi category/brand → reset product nếu không còn trong danh sách lọc
  useEffect(() => {
    if (selectedId && !filteredProducts.find(p => p.id === selectedId)) {
      setSelectedId(null);
    }
  }, [selectedCategoryId, selectedBrandId]);

  useEffect(() => {
    if (!selectedId) { setProduct(null); return; }
    axios.get(`/api/products/${selectedId}`).then(r => setProduct(r.data));
  }, [selectedId]);

  const refreshStats = () => setStatsKey(k => k + 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-700 text-white rounded-xl p-6 shadow">
        <h2 className="text-xl font-bold">Module A — Phân tích phản hồi đa chiều</h2>
        <p className="text-blue-200 text-sm mt-1">
          Chain of Responsibility · Observer · Strategy (Weighted + Bayesian Average)
        </p>
      </div>

      {/* Bộ lọc: Danh mục → Thương hiệu → Sản phẩm */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-3">
        {/* Chọn danh mục */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Danh mục</label>
          <select
            value={selectedCategoryId || ''}
            onChange={e => {
              setSelectedCategoryId(e.target.value ? Number(e.target.value) : null);
              setSelectedBrandId(null);
              setSelectedId(null);
            }}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          >
            <option value="">-- Tất cả danh mục --</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Chọn thương hiệu */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Thương hiệu</label>
          <select
            value={selectedBrandId || ''}
            onChange={e => {
              setSelectedBrandId(e.target.value ? Number(e.target.value) : null);
              setSelectedId(null);
            }}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          >
            <option value="">-- Tất cả thương hiệu --</option>
            {availableBrands.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>

        {/* Chọn sản phẩm (đã được lọc) */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Sản phẩm
            {filteredProducts.length < allProducts.length && (
              <span className="ml-2 text-xs text-blue-500 font-normal">
                ({filteredProducts.length}/{allProducts.length})
              </span>
            )}
          </label>
          <select
            value={selectedId || ''}
            onChange={e => setSelectedId(e.target.value ? Number(e.target.value) : null)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          >
            <option value="">-- Chọn sản phẩm --</option>
            {filteredProducts.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {selectedId && product && (
        <>
          {/* Ảnh sản phẩm */}
          <ProductImageGallery productId={selectedId} />

          {/* Product info bar */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center gap-4">
            <div className="flex-1">
              <p className="font-semibold text-gray-800">{product.name}</p>
              <p className="text-xs text-gray-400">
                {product.category?.name || 'Không có danh mục'} · ID: {product.id}
              </p>
            </div>
            <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-1 rounded-full">
              {product.category?.name || 'default'}
            </span>
          </div>

          {/* Chọn phiên bản */}
          <ProductVariantSelector productId={selectedId} />

          {/* Tab switcher */}
          <div className="flex gap-2 bg-gray-100 p-1 rounded-xl w-fit">
            <button
              onClick={() => setActivePanel('list')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                activePanel === 'list' ? 'bg-white shadow text-blue-700' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Danh sách đánh giá
            </button>
            <button
              onClick={() => setActivePanel('stats')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                activePanel === 'stats' ? 'bg-white shadow text-blue-700' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Thống kê & Biểu đồ
            </button>
            <button
              onClick={() => setActivePanel('form')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                activePanel === 'form' ? 'bg-white shadow text-blue-700' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Gửi đánh giá
            </button>
          </div>

          {/* Feedback list panel */}
          {activePanel === 'list' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">Danh sách đánh giá</h3>
                <button
                  onClick={() => setStatsKey(k => k + 1)}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Làm mới
                </button>
              </div>
              <FeedbackList productId={selectedId} refreshKey={statsKey} />
            </div>
          )}

          {/* Stats panel */}
          {activePanel === 'stats' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">Phân tích đa chiều</h3>
                <button
                  onClick={refreshStats}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Làm mới
                </button>
              </div>
              <AttributeStatsPanel key={statsKey} productId={selectedId} />
            </div>
          )}

          {/* Submit form */}
          {activePanel === 'form' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-800 mb-4">
                Gửi đánh giá đa chiều cho "{product.name}"
              </h3>
              <MultiAttributeForm
                product={product}
                onSubmitted={() => { refreshStats(); setActivePanel('list'); }}
              />
            </div>
          )}
        </>
      )}

      {/* Pattern explanation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            title: 'Chain of Responsibility',
            color: 'amber',
            items: ['RatingRangeHandler: điểm 1-5', 'AttributeCountHandler: ≤10 chiều', 'DuplicateSubmitHandler: 1 lần/user'],
          },
          {
            title: 'Observer Pattern',
            color: 'green',
            items: ['FeedbackSubmittedEvent published', 'AttributeStatsObserver @EventListener', 'AttributeStatsCache cập nhật tự động'],
          },
          {
            title: 'Strategy Pattern',
            color: 'purple',
            items: ['IStatsStrategy interface', 'WeightedAverageStrategy (recent-bias)', 'BayesianAverageStrategy (IMDB-style)'],
          },
        ].map(panel => (
          <div key={panel.title} className={`bg-${panel.color}-50 border border-${panel.color}-200 rounded-xl p-4`}>
            <h4 className={`font-semibold text-${panel.color}-800 text-sm mb-2`}>{panel.title}</h4>
            <ul className="space-y-1">
              {panel.items.map((item, i) => (
                <li key={i} className={`text-xs text-${panel.color}-700 flex items-start gap-1`}>
                  <span className="mt-0.5">•</span> {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
