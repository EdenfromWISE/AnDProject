import React, { useState } from 'react';
import ProductCreationForm from './components/ProductCreationForm.jsx';
import ProductList from './components/ProductList.jsx';
import ProductEditModal from './components/ProductEditModal.jsx';
import FeedbackAnalysis from './components/FeedbackAnalysis.jsx';
import ProductRanking from './components/ProductRanking.jsx';

const TABS = [
  { id: 'module1', label: 'Module 1', sub: 'Quản lý sản phẩm' },
  { id: 'moduleA', label: 'Module A', sub: 'Phân tích phản hồi' },
  { id: 'moduleB', label: 'Module B', sub: 'Xếp hạng sản phẩm' },
];

export default function App() {
  const [activeTab, setActiveTab]           = useState('module1');
  const [refreshKey, setRefreshKey]         = useState(0);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);

  const refresh = () => setRefreshKey((k) => k + 1);

  // "Xem chi tiết" từ Module 1 → chuyển sang Module A với sản phẩm đã chọn
  const handleViewDetail = (id) => {
    setSelectedProductId(id);
    setActiveTab('moduleA');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-[#1e3a5f] text-white px-8 py-4 shadow-lg">
        <h1 className="text-xl font-bold tracking-tight">
          Hệ thống Quản lý Sản phẩm Đa ngành hàng
        </h1>
        <p className="text-blue-200 text-xs mt-0.5 font-mono">
          Builder · Decorator · Strategy · Facade · Chain of Responsibility · Observer · Strategy · Composite · Template Method · Factory
        </p>
      </header>

      {/* Tab Navigation */}
      <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-start px-6 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-[#1e3a5f] text-[#1e3a5f]'
                  : 'border-transparent text-gray-400 hover:text-gray-600 hover:border-gray-200'
              }`}
            >
              <span className={`font-bold text-xs uppercase tracking-wide ${
                tab.id === 'moduleA' ? 'text-blue-600' :
                tab.id === 'moduleB' ? 'text-amber-600' : ''
              }`}>{tab.label}</span>
              <span className="text-xs font-normal">{tab.sub}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-6xl mx-auto py-8 px-4 space-y-8">

        {/* ── Module 1: Quản lý sản phẩm ── */}
        {activeTab === 'module1' && (
          <>
            <ProductCreationForm onCreated={refresh} />
            <ProductList
              refreshKey={refreshKey}
              onEdit={setEditingProduct}
              onDeleted={refresh}
              onViewDetail={handleViewDetail}
            />
          </>
        )}

        {/* ── Module A: Phân tích phản hồi đa chiều ── */}
        {activeTab === 'moduleA' && (
          <FeedbackAnalysis productId={selectedProductId} />
        )}

        {/* ── Module B: Xếp hạng sản phẩm theo phản hồi ── */}
        {activeTab === 'moduleB' && <ProductRanking />}

      </main>

      {/* Edit Modal */}
      {editingProduct && (
        <ProductEditModal
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSaved={() => {
            setEditingProduct(null);
            refresh();
          }}
        />
      )}
    </div>
  );
}
