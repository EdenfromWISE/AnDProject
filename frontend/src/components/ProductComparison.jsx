import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  ArrowLeftRight,
  Package,
  ShoppingCart,
  CheckCircle2,
  XCircle,
  BarChart3,
  Loader2,
  Zap,
  Equal,
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// MOCK DATA — mirrors exactly ComparisonResultDto from:
//   GET /api/compare?id1={}&id2={}
//
// matrix: Map<String, Object[]>  →  key → [val_product1, val_product2]
// comparedKeys: List<String>     →  ordered list of specs to display
// ─────────────────────────────────────────────────────────────────────────────
const MOCK_COMPARISON = {
  productId1: 1,
  productId2: 2,
  productName1: 'iPhone 15 Pro Max',
  productName2: 'Samsung Galaxy S24 Ultra',
  category: 'Điện tử',
  comparedKeys: ['RAM', 'Storage', 'Bao_hanh', 'Pin', 'Man_hinh', 'Chip'],
  matrix: {
    RAM:       ['8GB',        '12GB'],
    Storage:   ['256GB',      '512GB'],
    Bao_hanh:  ['12 tháng',   '12 tháng'],
    Pin:       ['4422 mAh',   '5000 mAh'],
    Man_hinh:  ['6.7 inch',   '6.8 inch'],
    Chip:      ['Apple A17 Pro', 'Snapdragon 8 Gen 3'],
  },
  matchCount: 1,
  diffCount: 5,
};

// Set true để dùng mock, false để gọi API thật
const USE_MOCK = false;

// ─── Pattern Badge ────────────────────────────────────────────────────────────
function PatternBadge({ label }) {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] text-blue-600 font-mono bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">
      <Zap size={9} />
      {label}
    </span>
  );
}

// ─── Product Header Card ─────────────────────────────────────────────────────
function ProductHeader({ name, id, price, side }) {
  const accent = side === 1
    ? 'from-[#1e3a5f] to-[#2a52a0]'
    : 'from-slate-600 to-slate-800';

  return (
    <div className="flex flex-col items-center gap-3 text-center p-4">
      <div
        className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${accent} flex items-center justify-center shadow-md`}
      >
        <Package size={36} className="text-white/60" />
      </div>
      <div>
        <p className="font-bold text-gray-900 text-sm leading-snug max-w-[140px]">{name}</p>
        <p className="text-xs text-gray-400 mt-0.5">ID #{id}</p>
        {price != null && (
          <p className="text-sm font-bold text-[#1e3a5f] mt-1">
            {Number(price).toLocaleString('vi-VN')} ₫
          </p>
        )}
      </div>
      <button
        className={`flex items-center gap-1.5 bg-gradient-to-r ${accent} text-white px-4 py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity w-full justify-center`}
      >
        <ShoppingCart size={11} /> Thêm vào giỏ
      </button>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function ProductComparison() {
  const [products, setProducts] = useState([]);
  const [id1, setId1] = useState('');
  const [id2, setId2] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch product list for selectors
  useEffect(() => {
    axios.get('/api/products').then((res) => setProducts(res.data)).catch(() => {});
  }, []);

  const handleCompare = async () => {
    if (!id1 || !id2) { setError('Vui lòng chọn 2 sản phẩm.'); return; }
    if (id1 === id2)  { setError('Vui lòng chọn 2 sản phẩm khác nhau.'); return; }

    setLoading(true);
    setError(null);
    setResult(null);

    if (USE_MOCK) {
      setTimeout(() => { setResult(MOCK_COMPARISON); setLoading(false); }, 500);
      return;
    }

    try {
      const res = await axios.get(`/api/compare?id1=${id1}&id2=${id2}`);
      setResult(res.data);
    } catch (e) {
      const msg = typeof e.response?.data === 'string' ? e.response.data : null;
      setError(msg || 'So sánh thất bại. Hai sản phẩm phải cùng ngành hàng gốc.');
    } finally {
      setLoading(false);
    }
  };

  const isDiff = (v1, v2) => String(v1 ?? '').trim() !== String(v2 ?? '').trim();

  const getProductInfo = (id) =>
    products.find((p) => Number(p.id) === Number(id));

  return (
    <div className="space-y-6">
      {/* ── Selector Panel ── */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <ArrowLeftRight size={17} className="text-[#1e3a5f]" />
          <h2 className="text-xs font-bold text-[#1e3a5f] uppercase tracking-widest">
            Chọn sản phẩm để so sánh
          </h2>
          <div className="ml-auto flex flex-wrap gap-1.5">
            <PatternBadge label="Factory Method Pattern" />
            <PatternBadge label="Template Method Pattern" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_32px_1fr] gap-3 items-end">
          {/* Product 1 */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
              Sản phẩm 1
            </label>
            <select
              value={id1}
              onChange={(e) => setId1(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/30 bg-white"
            >
              <option value="">-- Chọn sản phẩm --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (#{p.id})
                </option>
              ))}
            </select>
          </div>

          {/* VS icon */}
          <div className="flex items-center justify-center pb-0.5">
            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-400">
              VS
            </div>
          </div>

          {/* Product 2 */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
              Sản phẩm 2
            </label>
            <select
              value={id2}
              onChange={(e) => setId2(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/30 bg-white"
            >
              <option value="">-- Chọn sản phẩm --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (#{p.id})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <button
            onClick={handleCompare}
            disabled={loading}
            className="flex items-center gap-2 bg-[#1e3a5f] text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#2a52a0] transition-colors disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <BarChart3 size={14} />
            )}
            {loading ? 'Đang so sánh...' : 'So sánh ngay'}
          </button>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </div>

      {/* ── Result ── */}
      {result && (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          {/* Stats header */}
          <div className="bg-gradient-to-r from-[#1e3a5f] to-[#2a52a0] px-6 py-3 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-white font-semibold text-sm">Danh mục:</span>
              <span className="text-blue-200 text-sm">{result.category}</span>
            </div>
            <div className="ml-auto flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1.5 text-green-300">
                <CheckCircle2 size={14} />
                <span>{result.matchCount} giống nhau</span>
              </span>
              <span className="flex items-center gap-1.5 text-amber-300">
                <XCircle size={14} />
                <span>{result.diffCount} khác nhau</span>
              </span>
            </div>
          </div>

          {/* ── Comparison Table ── */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px]">
              {/* Sticky product headers */}
              <thead>
                <tr className="border-b-2 border-gray-100">
                  {/* Spec column header */}
                  <th className="w-[30%] px-4 py-3 bg-gray-50 border-r border-gray-100 text-left">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                      Thông số
                    </span>
                  </th>
                  {/* Product 1 */}
                  <th className="w-[35%] border-r border-gray-100">
                    <ProductHeader
                      name={result.productName1}
                      id={result.productId1}
                      price={getProductInfo(result.productId1)?.price}
                      side={1}
                    />
                  </th>
                  {/* Product 2 */}
                  <th className="w-[35%]">
                    <ProductHeader
                      name={result.productName2}
                      id={result.productId2}
                      price={getProductInfo(result.productId2)?.price}
                      side={2}
                    />
                  </th>
                </tr>
              </thead>

              <tbody>
                {result.comparedKeys.map((key, i) => {
                  const vals = result.matrix[key] ?? [];
                  const v1 = String(vals[0] ?? '—');
                  const v2 = String(vals[1] ?? '—');
                  const different = isDiff(v1, v2);

                  return (
                    <tr
                      key={key}
                      className={`border-b border-gray-50 last:border-0 transition-colors ${
                        different ? 'bg-amber-50/60' : i % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'
                      }`}
                    >
                      {/* Spec name */}
                      <td
                        className={`px-4 py-3.5 border-r border-gray-100 ${
                          different ? 'bg-amber-100/50' : 'bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            {key.replace(/_/g, ' ')}
                          </span>
                          {!different && (
                            <Equal size={11} className="text-green-400 ml-auto flex-shrink-0" />
                          )}
                          {different && (
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 ml-auto flex-shrink-0" />
                          )}
                        </div>
                      </td>

                      {/* Val 1 */}
                      <td
                        className={`px-4 py-3.5 text-center border-r border-gray-100 ${
                          different ? 'text-red-600' : 'text-gray-700'
                        }`}
                      >
                        <span
                          className={`text-sm ${
                            different
                              ? 'font-semibold bg-red-50 px-2 py-0.5 rounded-md'
                              : ''
                          }`}
                        >
                          {v1}
                        </span>
                      </td>

                      {/* Val 2 */}
                      <td
                        className={`px-4 py-3.5 text-center ${
                          different ? 'text-green-700' : 'text-gray-700'
                        }`}
                      >
                        <span
                          className={`text-sm ${
                            different
                              ? 'font-semibold bg-green-50 px-2 py-0.5 rounded-md'
                              : ''
                          }`}
                        >
                          {v2}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* Footer: legend */}
              <tfoot>
                <tr className="bg-gray-50 border-t-2 border-gray-100">
                  <td colSpan={3} className="px-4 py-2.5">
                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                        Giá trị khác nhau
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Equal size={11} className="text-green-400" />
                        Giá trị giống nhau
                      </span>
                      <span className="ml-auto font-mono text-[10px] text-blue-400">
                        Backend: Factory → ComparatorFactory | Template → compare()
                      </span>
                    </div>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}