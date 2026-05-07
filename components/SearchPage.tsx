import React, { useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { motion } from 'motion/react';

interface RecentlyViewedItem {
  id: string;
  title: string;
  image: string;
}

interface SearchPageProps {
  onBack: () => void;
  recentlyViewed: RecentlyViewedItem[];
  onRemoveRecentlyViewed: (id: string) => void;
  onClearRecentlyViewed: () => void;
  onSelectPerformance: () => void;
  recentKeywords: string[];
  onAddKeyword: (keyword: string) => void;
  onRemoveKeyword: (keyword: string) => void;
  onClearKeywords: () => void;
}

const SearchPage: React.FC<SearchPageProps> = ({ 
  onBack, 
  recentlyViewed, 
  onRemoveRecentlyViewed, 
  onClearRecentlyViewed,
  onSelectPerformance,
  recentKeywords,
  onAddKeyword,
  onRemoveKeyword,
  onClearKeywords
}) => {
  const [searchValue, setSearchValue] = useState('');
  
  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchValue.trim()) {
      onAddKeyword(searchValue.trim());
      setSearchValue('');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white text-black font-sans pb-20 overflow-y-auto">
      {/* Search Header */}
      <header className="sticky top-0 z-50 bg-white px-4 py-3 flex items-center gap-3">
        <button onClick={onBack} className="p-1">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex-1 relative">
          <input 
            type="text" 
            placeholder="" 
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={handleSearch}
            className="w-full bg-[#F5F5F5] rounded-full py-2.5 pl-4 pr-10 text-sm focus:outline-none"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        </div>
      </header>

      <div className="px-5 py-6 space-y-10">
        {/* Recent Search Keywords */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">최근검색어</h2>
            {recentKeywords.length > 0 && (
              <button onClick={onClearKeywords} className="text-sm text-gray-400">전체삭제</button>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {recentKeywords.length > 0 ? (
              recentKeywords.map((kw, i) => (
                <div key={i} className="flex items-center gap-1 bg-[#EEF2FF] text-[#6366F1] px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium">
                  {kw} 
                  <button onClick={() => onRemoveKeyword(kw)}>
                    <X className="w-3.5 h-3.5 opacity-60 ml-1" />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-300">최근 검색어가 없습니다.</p>
            )}
          </div>
        </section>

        {/* Recently Viewed Products */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">최근본상품</h2>
            {recentlyViewed.length > 0 && (
              <button onClick={onClearRecentlyViewed} className="text-sm text-gray-400">전체삭제</button>
            )}
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {recentlyViewed.length > 0 ? (
              recentlyViewed.map((item) => (
                <div key={item.id} className="min-w-[110px] flex flex-col gap-2 relative">
                  <div 
                    onClick={onSelectPerformance}
                    className="aspect-[3/4.2] rounded-lg overflow-hidden bg-gray-100 relative group cursor-pointer"
                  >
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveRecentlyViewed(item.id);
                      }}
                      className="absolute top-1.5 right-1.5 bg-black/50 rounded-full p-1 text-white z-10"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  <span className="text-[13px] font-medium line-clamp-2 leading-relaxed text-gray-700">
                    {item.title}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-300">최근 본 상품이 없습니다.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default SearchPage;
