import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, Legend
} from 'recharts';

const RANK_COLORS = ['#f59e0b', '#9ca3af', '#b45309', '#3b82f6', '#8b5cf6'];
const RANK_LABELS = ['1st', '2nd', '3rd'];

function RankBadge({ rank }) {
  const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };
  if (rank <= 3) {
    return <span className="text-xl">{medals[rank]}</span>;
  }
  return (
    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-100 text-gray-600 text-sm font-bold">
      {rank}
    </span>
  );
}

function ScoreBar({ score, maxScore = 5 }) {
  const pct = Math.min((score / maxScore) * 100, 100);
  const color = score >= 4 ? '#22c55e' : score >= 3 ? '#3b82f6' : '#ef4444';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-100 rounded-full h-2">
        <div
          className="h-2 rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-xs font-mono text-gray-600 w-10 text-right">
        {score.toFixed(2)}
      </span>
    </div>
  );
}

export default function ProductRanking() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [mode, setMode] = useState('select'); // 'select' | 'category'
  const [categoryId, setCategoryId] = useState('');
  const [topLimit, setTopLimit] = useState(5);
  // Filters for select mode
  const [filterCategoryId, setFilterCategoryId] = useState('');
  const [filterBrandId, setFilterBrandId] = useState('');

  useEffect(() => {
    axios.get('/api/products').then(r => setProducts(r.data));
    axios.get('/api/categories').then(r => setCategories(r.data));
    axios.get('/api/brands').then(r => setBrands(r.data));
  }, []);

  // BFS: collect all descendant category IDs (inclusive)
  const getDescendantIds = (rootId) => {
    const id = Number(rootId);
    const result = new Set([id]);
    const queue = [id];
    while (queue.length > 0) {
      const cur = queue.shift();
      categories.forEach(c => {
        if (c.parentId === cur && !result.has(c.id)) {
          result.add(c.id);
          queue.push(c.id);
        }
      });
    }
    return result;
  };

  const productsByCategory = filterCategoryId
    ? products.filter(p => getDescendantIds(filterCategoryId).has(p.category?.id))
    : products;

  const availableBrands = filterCategoryId
    ? brands.filter(b => productsByCategory.some(p => p.brand?.id === b.id))
    : brands;

  const filteredProducts = filterBrandId
    ? productsByCategory.filter(p => p.brand?.id === Number(filterBrandId))
    : productsByCategory;

  const toggleProduct = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const runCompare = async () => {
    if (selectedIds.length < 2) {
      setError('Chọn ít nhất 2 sản phẩm để xếp hạng.');
      return;
    }
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await axios.get(`/api/ranking/compare?ids=${selectedIds.join(',')}`);
      setResult(res.data);
    } catch {
      setError('Lỗi khi tính xếp hạng. Hãy thử thêm đánh giá đa chiều trước.');
    } finally {
      setLoading(false);
    }
  };

  const runTop = async () => {
    if (!categoryId) { setError('Chọn danh mục trước.'); return; }
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await axios.get(`/api/ranking/top?categoryId=${categoryId}&limit=${topLimit}`);
      setResult(res.data);
    } catch {
      setError('Lỗi khi lấy top sản phẩm.');
    } finally {
      setLoading(false);
    }
  };

  // Prepare chart data from ranking result
  const chartData = result?.rankings?.map(r => {
    const row = { name: r.productName.length > 12 ? r.productName.slice(0, 12) + '…' : r.productName };
    Object.entries(r.breakdown || {}).forEach(([k, v]) => { row[k] = v; });
    row._total = r.totalScore;
    return row;
  }) || [];

  const breakdownKeys = result?.rankings?.[0]?.breakdown ? Object.keys(result.rankings[0].breakdown) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl p-6 shadow">
        <h2 className="text-xl font-bold">Module B — Xếp hạng theo phản hồi</h2>
        <p className="text-amber-100 text-sm mt-1">
          Composite · Template Method · Factory Method · Bayesian Average
        </p>
      </div>

      {/* Mode tabs */}
      <div className="flex gap-2 bg-gray-100 p-1 rounded-xl w-fit">
        <button
          onClick={() => setMode('select')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
            mode === 'select' ? 'bg-white shadow text-amber-700' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Chọn sản phẩm cụ thể
        </button>
        <button
          onClick={() => setMode('category')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
            mode === 'category' ? 'bg-white shadow text-amber-700' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Top theo danh mục
        </button>
      </div>

      {/* Select mode */}
      {mode === 'select' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          {/* Category / Brand filters */}
          <div className="flex flex-wrap gap-3 mb-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Danh mục</label>
              <select
                value={filterCategoryId}
                onChange={e => {
                  setFilterCategoryId(e.target.value);
                  setFilterBrandId('');
                  setSelectedIds([]);
                }}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
              >
                <option value="">-- Tất cả danh mục --</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Thương hiệu</label>
              <select
                value={filterBrandId}
                onChange={e => {
                  setFilterBrandId(e.target.value);
                  setSelectedIds([]);
                }}
                disabled={!filterCategoryId}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 disabled:opacity-50"
              >
                <option value="">-- Tất cả thương hiệu --</option>
                {availableBrands.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>

          <h3 className="font-semibold text-gray-700 mb-3 text-sm">
            Chọn sản phẩm để xếp hạng ({selectedIds.length} đã chọn)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
            {filteredProducts.map(p => (
              <button
                key={p.id}
                onClick={() => toggleProduct(p.id)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm border transition ${
                  selectedIds.includes(p.id)
                    ? 'border-amber-400 bg-amber-50 text-amber-800'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <div className="font-medium truncate">{p.name}</div>
                <div className="text-xs text-gray-400 mt-0.5">
                  {p.brand?.name ? `${p.brand.name} · ` : ''}{p.category?.name || '—'}
                </div>
              </button>
            ))}
            {filteredProducts.length === 0 && (
              <p className="col-span-3 text-sm text-gray-400 py-4 text-center">
                Không có sản phẩm nào trong bộ lọc này.
              </p>
            )}
          </div>
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <button
            onClick={runCompare}
            disabled={loading || selectedIds.length < 2}
            className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
          >
            {loading ? 'Đang tính...' : 'Xếp hạng'}
          </button>
        </div>
      )}

      {/* Category mode */}
      {mode === 'category' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex flex-wrap gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Danh mục</label>
              <select
                value={categoryId}
                onChange={e => setCategoryId(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
              >
                <option value="">-- Chọn danh mục --</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Top</label>
              <select
                value={topLimit}
                onChange={e => setTopLimit(Number(e.target.value))}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
              >
                {[3, 5, 10].map(n => <option key={n} value={n}>Top {n}</option>)}
              </select>
            </div>
            <button
              onClick={runTop}
              disabled={loading}
              className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
            >
              {loading ? 'Đang tính...' : 'Xem top'}
            </button>
          </div>
          {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-semibold text-gray-800">Kết quả xếp hạng</h3>
              <span className="text-xs bg-amber-100 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
                {result.category}
              </span>
            </div>
            <p className="text-xs text-gray-400 mb-4">
              Chiều tính điểm: {result.scoringDimensions?.join(' · ')}
            </p>

            <div className="space-y-3">
              {result.rankings.map((r, i) => (
                <div
                  key={r.productId}
                  className={`rounded-lg border p-4 ${
                    i === 0 ? 'border-amber-300 bg-amber-50' :
                    i === 1 ? 'border-gray-300 bg-gray-50' :
                    i === 2 ? 'border-orange-200 bg-orange-50' :
                    'border-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <RankBadge rank={r.rank} />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{r.productName}</p>
                      <p className="text-xs text-gray-400">ID: {r.productId}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-amber-600">{r.totalScore.toFixed(2)}</p>
                      <p className="text-xs text-gray-400">/ 5.00</p>
                    </div>
                  </div>
                  <ScoreBar score={r.totalScore} />

                  {/* Breakdown */}
                  {r.breakdown && Object.keys(r.breakdown).length > 0 && (
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {Object.entries(r.breakdown).map(([dim, score]) => (
                        <div key={dim} className="bg-white rounded-lg border border-gray-100 px-3 py-2">
                          <p className="text-xs text-gray-500 truncate">{dim}</p>
                          <ScoreBar score={score} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Comparison chart */}
          {chartData.length > 0 && breakdownKeys.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-800 mb-4">So sánh từng chiều</h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => v.toFixed(2)} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  {breakdownKeys.map((key, i) => (
                    <Bar key={key} dataKey={key} fill={RANK_COLORS[i % RANK_COLORS.length]} radius={[3, 3, 0, 0]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Pattern explanation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <h4 className="font-semibold text-amber-800 text-sm mb-2">Composite Pattern</h4>
          <ul className="space-y-1">
            {[
              'IScoreComponent: leaf + composite interface',
              'AttributeScore (leaf): điểm 1 thuộc tính × weight',
              'CompositeScore: nhóm nhiều AttributeScore',
              'Tổng điểm = tổng đệ quy qua cây',
            ].map((item, i) => (
              <li key={i} className="text-xs text-amber-700 flex items-start gap-1">
                <span className="mt-0.5">•</span> {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
          <h4 className="font-semibold text-orange-800 text-sm mb-2">Template Method + Factory</h4>
          <ul className="space-y-1">
            {[
              'FeedbackRankingTemplate: skeleton cố định',
              'buildScoreTree() abstract → category-specific',
              'ElectronicsFeedbackRanking: Hiệu năng 40%, Độ bền 30%, Giá trị 30%',
              'FashionFeedbackRanking: Ngoại quan 35%, Chất liệu 35%, Giá trị 30%',
              'FeedbackRankingFactory: auto-registry từ Spring DI',
            ].map((item, i) => (
              <li key={i} className="text-xs text-orange-700 flex items-start gap-1">
                <span className="mt-0.5">•</span> {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
