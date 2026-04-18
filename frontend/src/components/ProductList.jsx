import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function ProductList({ refreshKey, onEdit, onDeleted, onViewDetail }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    setLoading(true);
    axios.get('/api/products')
      .then(res => { setProducts(res.data); setError(null); })
      .catch(() => setError('Không thể tải danh sách sản phẩm.'))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const handleDelete = async (product) => {
    if (!window.confirm(`Xác nhận xóa sản phẩm "${product.name}" (ID: ${product.id})?`)) return;
    try {
      await axios.delete(`/api/products/${product.id}`);
      onDeleted();
    } catch {
      alert('Xóa thất bại. Vui lòng thử lại.');
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 text-center text-gray-400 text-sm py-10">
        Đang tải danh sách sản phẩm...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 text-center text-red-500 text-sm py-10">
        {error}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-base font-semibold text-[#1e3a5f] uppercase tracking-wide mb-4">
        Danh sách sản phẩm
        <span className="ml-2 text-sm font-normal text-gray-400 normal-case">
          ({products.length} sản phẩm)
        </span>
      </h2>

      {products.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-8">
          Chưa có sản phẩm nào. Hãy tạo sản phẩm đầu tiên ở trên.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-left text-xs uppercase tracking-wide">
                <th className="px-3 py-2.5 font-semibold rounded-tl-lg">ID</th>
                <th className="px-3 py-2.5 font-semibold">Tên sản phẩm</th>
                <th className="px-3 py-2.5 font-semibold">Giá</th>
                <th className="px-3 py-2.5 font-semibold">Danh mục</th>
                <th className="px-3 py-2.5 font-semibold">Thuộc tính</th>
                <th className="px-3 py-2.5 font-semibold text-center rounded-tr-lg">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-3 py-3 text-gray-400">{p.id}</td>
                  <td className="px-3 py-3 font-medium text-gray-900">{p.name}</td>
                  <td className="px-3 py-3 text-gray-700 whitespace-nowrap">
                    {p.price?.toLocaleString('vi-VN')} ₫
                  </td>
                  <td className="px-3 py-3">
                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-medium">
                      {p.category?.name || '—'}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-gray-400 max-w-[200px]">
                    {p.attributes && Object.keys(p.attributes).length > 0 ? (
                      <span className="truncate block" title={
                        Object.entries(p.attributes).map(([k, v]) => `${k}: ${v}`).join(', ')
                      }>
                        {Object.entries(p.attributes).map(([k, v]) => `${k}: ${v}`).join(', ')}
                      </span>
                    ) : (
                      <span className="italic">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => onViewDetail && onViewDetail(p.id)}
                        className="px-3 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100
                                   rounded-md text-xs font-semibold transition-colors border border-blue-200"
                      >
                        Chi tiết
                      </button>
                      <button
                        onClick={() => onEdit(p)}
                        className="px-3 py-1 bg-amber-50 text-amber-700 hover:bg-amber-100
                                   rounded-md text-xs font-semibold transition-colors border border-amber-200"
                      >
                        Sửa
                      </button>
                      <button
                        onClick={() => handleDelete(p)}
                        className="px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100
                                   rounded-md text-xs font-semibold transition-colors border border-red-200"
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}