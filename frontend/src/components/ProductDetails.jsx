import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  Star, Package, ArrowLeft, Tag, Info, FileText,
  ShoppingCart, Zap, MessageSquare, Send, User, Loader2,
} from 'lucide-react';

const USE_MOCK = false;

// ─── Helpers ─────────────────────────────────────────────────────────────────
function StarRating({ rating, total }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((i) => {
          const full = i <= Math.floor(rating);
          const half = !full && i === Math.ceil(rating) && rating % 1 >= 0.3;
          return (
            <Star key={i} size={18} className={
              full ? 'text-amber-400 fill-amber-400'
              : half ? 'text-amber-400 fill-amber-200'
              : 'text-gray-200 fill-gray-100'
            } />
          );
        })}
      </div>
      <span className="font-bold text-gray-800">{Number(rating).toFixed(1)}</span>
      <span className="text-gray-400 text-sm">({Number(total).toLocaleString('vi-VN')} đánh giá)</span>
    </div>
  );
}

// Clickable stars dùng trong form
function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i} type="button"
          onClick={() => onChange(i)}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          className="transition-transform hover:scale-110"
        >
          <Star size={26} className={
            i <= (hover || value)
              ? 'text-amber-400 fill-amber-400'
              : 'text-gray-200 fill-gray-100'
          } />
        </button>
      ))}
    </div>
  );
}

function PatternBadge({ label }) {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] text-blue-600 font-mono bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">
      <Zap size={9} />{label}
    </span>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

// ─── Review Card ─────────────────────────────────────────────────────────────
function ReviewCard({ review }) {
  return (
    <div className="flex gap-3 py-4 border-b border-gray-100 last:border-0">
      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#2a52a0] flex items-center justify-center flex-shrink-0">
        <User size={16} className="text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-sm text-gray-800">{review.username || 'Ẩn danh'}</span>
          <div className="flex">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} size={12} className={
                i <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-100'
              } />
            ))}
          </div>
          <span className="text-xs text-gray-400 ml-auto">{formatDate(review.createdAt)}</span>
        </div>
        <p className="text-sm text-gray-600 mt-1 leading-relaxed">{review.comment}</p>
      </div>
    </div>
  );
}

// ─── Submit Form ─────────────────────────────────────────────────────────────
function ReviewForm({ productId, onSubmitted }) {
  const [username, setUsername] = useState('');
  const [rating, setRating]     = useState(0);
  const [comment, setComment]   = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]       = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating)   { setError('Vui lòng chọn số sao.'); return; }
    if (!comment.trim()) { setError('Vui lòng nhập nội dung đánh giá.'); return; }

    setSubmitting(true);
    setError('');
    try {
      await axios.post('/api/feedbacks', {
        productId,
        username: username.trim() || 'Ẩn danh',
        rating,
        comment: comment.trim(),
      });
      setUsername(''); setRating(0); setComment('');
      onSubmitted();
    } catch {
      setError('Gửi đánh giá thất bại. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-3">
      <p className="text-xs font-bold text-[#1e3a5f] uppercase tracking-widest">Viết đánh giá</p>

      <input
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="Tên của bạn (để trống = Ẩn danh)"
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/30 bg-white"
      />

      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-500 font-medium">Đánh giá:</span>
        <StarPicker value={rating} onChange={setRating} />
        {rating > 0 && (
          <span className="text-xs text-amber-500 font-semibold">
            {['','Tệ','Không tốt','Bình thường','Tốt','Xuất sắc'][rating]}
          </span>
        )}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..."
        rows={3}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/30 bg-white resize-none"
      />

      {error && <p className="text-xs text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="flex items-center gap-2 bg-[#1e3a5f] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#2a52a0] transition-colors disabled:opacity-50"
      >
        {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
        {submitting ? 'Đang gửi...' : 'Gửi đánh giá'}
      </button>
    </form>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function ProductDetails({ productId, onBack }) {
  const [product,  setProduct]  = useState(null);
  const [reviews,  setReviews]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);

  // Fetch decorated product details
  useEffect(() => {
    if (!productId) { setProduct(null); return; }
    setLoading(true); setError(null);
    axios.get(`/api/products/${productId}`)
      .then((res) => setProduct(res.data))
      .catch(() => setError('Không thể tải thông tin sản phẩm.'))
      .finally(() => setLoading(false));
  }, [productId]);

  // Fetch individual reviews từ feedback-service
  const fetchReviews = useCallback(() => {
    if (!productId) return;
    axios.get(`/api/feedbacks/product/${productId}`)
      .then((res) => setReviews(res.data))
      .catch(() => setReviews([]));
  }, [productId]);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);

  // ── States ──
  if (!productId)
    return (
      <div className="bg-white rounded-xl shadow-md p-12 text-center">
        <Package size={48} className="text-gray-200 mx-auto mb-3" />
        <p className="text-gray-400 text-sm">
          Nhấn <span className="font-semibold text-[#1e3a5f]">Chi tiết</span> trên một sản phẩm để xem.
        </p>
      </div>
    );

  if (loading)
    return (
      <div className="bg-white rounded-xl shadow-md p-12 text-center animate-pulse">
        <p className="text-gray-400 text-sm">Đang tải chi tiết sản phẩm...</p>
      </div>
    );

  if (error)
    return (
      <div className="bg-white rounded-xl shadow-md p-12 text-center">
        <p className="text-red-500 text-sm">{error}</p>
      </div>
    );

  if (!product) return null;

  const attrs = product.attributes || {};

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      {/* Back */}
      {onBack && (
        <div className="px-6 pt-5">
          <button onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-[#1e3a5f] transition-colors">
            <ArrowLeft size={15} /> Quay lại danh sách
          </button>
        </div>
      )}

      {/* ── Top: Image + Info ── */}
      <div className="p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left */}
        <div className="flex flex-col gap-4">
          <div className="bg-gradient-to-br from-slate-50 to-gray-100 rounded-2xl border-2 border-dashed border-gray-200 aspect-square flex flex-col items-center justify-center gap-3 select-none">
            <Package size={72} className="text-gray-200" />
            <span className="text-xs text-gray-300 font-medium">{product.category}</span>
          </div>
          <div className="flex items-center gap-2">
            <Tag size={13} className="text-[#1e3a5f]" />
            <span className="text-sm font-semibold text-[#1e3a5f] bg-blue-50 px-3 py-1 rounded-full">
              {product.category}
            </span>
            <span className="text-xs text-gray-300 ml-auto">ID #{product.id}</span>
          </div>
        </div>

        {/* Right */}
        <div className="flex flex-col gap-5">
          <h1 className="text-2xl font-bold text-gray-900 leading-snug">{product.name}</h1>

          <div className="flex flex-col gap-1.5">
            <StarRating rating={product.avgRating ?? 0} total={product.totalReviews ?? 0} />
            <PatternBadge label={`FeedbacksDecorator → ${product.starDisplay}`} />
          </div>

          <div className="bg-gradient-to-r from-[#1e3a5f] to-[#2a52a0] rounded-2xl px-5 py-4">
            <p className="text-xs text-blue-200 uppercase tracking-widest mb-1 font-medium">Giá bán</p>
            <p className="text-3xl font-extrabold text-white tracking-tight">
              {product.price?.toLocaleString('vi-VN')} ₫
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center justify-center gap-2 bg-[#1e3a5f] text-white py-2.5 rounded-xl font-semibold hover:bg-[#2a52a0] transition-colors text-sm">
              <ShoppingCart size={15} /> Thêm giỏ hàng
            </button>
            <button className="flex items-center justify-center gap-2 border-2 border-[#1e3a5f] text-[#1e3a5f] py-2.5 rounded-xl font-semibold hover:bg-blue-50 transition-colors text-sm">
              Mua ngay
            </button>
          </div>
        </div>
      </div>

      {/* ── Specifications ── */}
      <div className="px-6 lg:px-8 pb-6">
        <div className="flex items-center gap-2 mb-3">
          <Info size={15} className="text-[#1e3a5f]" />
          <h2 className="text-xs font-bold text-[#1e3a5f] uppercase tracking-widest">Thông số kỹ thuật</h2>
          <PatternBadge label={`ProductAttributeDecorator (${product.attributeCount} thuộc tính)`} />
        </div>
        {Object.keys(attrs).length === 0 ? (
          <p className="text-sm text-gray-400 italic">Không có thông số kỹ thuật.</p>
        ) : (
          <div className="rounded-xl border border-gray-100 overflow-hidden">
            {Object.entries(attrs).map(([key, val], i) => (
              <div key={key} className={`grid grid-cols-2 text-sm border-t border-gray-100 first:border-0 ${i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                <div className="px-4 py-3 font-medium text-gray-500 border-r border-gray-100">
                  {key.replace(/_/g, ' ')}
                </div>
                <div className="px-4 py-3 font-semibold text-gray-900">{String(val)}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Full Description ── */}
      <div className="px-6 lg:px-8 pb-6">
        <div className="flex items-center gap-2 mb-3">
          <FileText size={15} className="text-[#1e3a5f]" />
          <h2 className="text-xs font-bold text-[#1e3a5f] uppercase tracking-widest">Mô tả đầy đủ</h2>
          <PatternBadge label="Decorator chain output" />
        </div>
        <div className="bg-slate-50 rounded-xl p-4 text-xs text-gray-500 leading-relaxed font-mono border border-slate-100 break-words">
          {product.fullDescription || product.formattedAttributes || '—'}
        </div>
      </div>

      {/* ── Reviews Section ── */}
      <div className="px-6 lg:px-8 pb-8 border-t border-gray-100 pt-6">
        <div className="flex items-center gap-2 mb-5">
          <MessageSquare size={15} className="text-[#1e3a5f]" />
          <h2 className="text-xs font-bold text-[#1e3a5f] uppercase tracking-widest">
            Đánh giá từ khách hàng
          </h2>
          <span className="ml-2 text-xs text-gray-400 font-normal normal-case">
            ({reviews.length} đánh giá)
          </span>
          <PatternBadge label="GET /api/feedbacks/product/{id}" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Review list */}
          <div>
            {reviews.length === 0 ? (
              <p className="text-sm text-gray-400 italic py-4">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {reviews.map((r) => <ReviewCard key={r.id} review={r} />)}
              </div>
            )}
          </div>

          {/* Submit form */}
          <div>
            <ReviewForm productId={productId} onSubmitted={fetchReviews} />
          </div>
        </div>
      </div>
    </div>
  );
}