import React, { useState } from 'react';
import { Search, ChevronRight, Home as HomeIcon, User, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SearchPage from './SearchPage';
import MyPage from './MyPage';

interface RecentlyViewedItem {
  id: string;
  title: string;
  image: string;
}

interface HomeProps {
  onSelectPerformance: () => void;
}

type TabType = 'home' | 'search' | 'my';

const Home: React.FC<HomeProps> = ({ onSelectPerformance }) => {
  const [currentTab, setCurrentTab] = useState<TabType>('home');
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedItem[]>([]);
  const [recentKeywords, setRecentKeywords] = useState<string[]>([]);

  const addToHistory = () => {
    const newItem = {
      id: 'jeog-ok-chun',
      title: '콘서트 〈적옥춘(赤玉春) : VOL.2〉',
      image: 'https://i.postimg.cc/1zmJHPjF/Screenshot-20260120-154217-Gallery.jpg'
    };

    setRecentlyViewed(prev => {
      const filtered = prev.filter(item => item.id !== newItem.id);
      return [newItem, ...filtered];
    });
    onSelectPerformance();
  };

  const removeRecentlyViewed = (id: string) => {
    setRecentlyViewed(prev => prev.filter(item => item.id !== id));
  };

  const clearRecentlyViewed = () => {
    setRecentlyViewed([]);
  };

  const addKeyword = (keyword: string) => {
    setRecentKeywords(prev => {
      const filtered = prev.filter(k => k !== keyword);
      return [keyword, ...filtered].slice(0, 5);
    });
  };

  const removeKeyword = (kw: string) => {
    setRecentKeywords(prev => prev.filter(k => k !== kw));
  };

  const clearKeywords = () => {
    setRecentKeywords([]);
  };

  const renderContent = () => {
    switch (currentTab) {
      case 'search':
        return (
          <SearchPage 
            onBack={() => setCurrentTab('home')} 
            recentlyViewed={recentlyViewed}
            onRemoveRecentlyViewed={removeRecentlyViewed}
            onClearRecentlyViewed={clearRecentlyViewed}
            onSelectPerformance={onSelectPerformance}
            recentKeywords={recentKeywords}
            onAddKeyword={addKeyword}
            onRemoveKeyword={removeKeyword}
            onClearKeywords={clearKeywords}
          />
        );
      case 'my':
        return <MyPage onBack={() => setCurrentTab('home')} />;
      default:
        return (
          <>
            {/* Header */}
            <header className="sticky top-0 z-40 bg-white px-4 py-3 flex items-center justify-between border-b border-gray-100">
              <div className="flex items-center gap-1 cursor-pointer">
                <span className="text-2xl font-black tracking-tight text-black">
                  BANTI
                </span>
              </div>
              <button onClick={() => setCurrentTab('search')} className="p-2">
                <Search className="w-6 h-6 text-gray-800" />
              </button>
            </header>

            <main className="flex-1">
              {/* Genre Ranking Section */}
              <section className="px-4 py-4">
                <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-hide">
                  {/* Main Featured Performance: Jeog-ok-chun */}
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={addToHistory}
                    className="min-w-[220px] md:min-w-[280px] flex flex-col gap-3 cursor-pointer group"
                  >
                    <div className="relative aspect-[3/4] rounded-xl overflow-hidden shadow-md">
                      <img 
                        src="https://i.postimg.cc/1zmJHPjF/Screenshot-20260120-154217-Gallery.jpg" 
                        alt="적옥춘" 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-base font-bold line-clamp-1">콘서트 〈적옥춘(赤玉春) : VOL.2〉</span>
                      <span className="text-sm text-zinc-500">홍대 클럽 빵</span>
                      <span className="text-sm text-zinc-500">2026.02.14 ~ 02.14</span>
                    </div>
                  </motion.div>

                  {[2, 3].map((num) => (
                    <div key={num} className="min-w-[220px] md:min-w-[280px] flex flex-col gap-3 opacity-40 blur-[1px]">
                      <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-zinc-100 shadow-sm border border-zinc-200"></div>
                      <div className="h-20 bg-zinc-50 rounded-lg"></div>
                    </div>
                  ))}
                </div>

                <button className="w-full py-4 mt-4 bg-zinc-50 border border-zinc-200 rounded-xl text-sm font-bold flex items-center justify-center gap-1 hover:bg-zinc-100 transition-colors">
                  공연 전체보기 <ChevronRight className="w-4 h-4" />
                </button>
              </section>

              <div className="h-2 bg-gray-100 my-8"></div>

              <section className="px-4 py-4 font-sans">
                <div className="flex items-center justify-center mb-8">
                  <h2 className="text-2xl font-bold tracking-tight">오픈 예정</h2>
                </div>

                <div className="space-y-6">
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    className="flex gap-4 cursor-pointer"
                    onClick={addToHistory}
                  >
                    <div className="w-24 h-32 flex-shrink-0 bg-stone-900 rounded-lg overflow-hidden border border-zinc-200">
                      <img 
                        src="https://i.postimg.cc/fy7TfmPs/Gemini-Generated-Image-15hc9v15hc9v15hc-removebg-preview.png"
                        alt="적옥춘"
                        className="w-full h-full object-contain p-2"
                      />
                    </div>
                    <div className="flex flex-col justify-center gap-1">
                      <span className="text-black font-bold text-sm">오늘 19:00</span>
                      <span className="font-bold text-base leading-tight">2026 적옥춘(赤玉春) VOL.2 - 홍대</span>
                      <span className="text-xs text-zinc-400">일반예매</span>
                      <div className="flex gap-1 mt-1">
                        <span className="px-1.5 py-0.5 bg-red-50 text-red-500 text-[10px] font-bold rounded">HOT</span>
                      </div>
                    </div>
                  </motion.div>
                </div>

                <button className="w-full py-4 mt-10 bg-zinc-50 border border-zinc-200 rounded-xl text-sm font-bold flex items-center justify-center gap-1 hover:bg-zinc-100 transition-colors">
                  오픈 예정 공연 전체보기 <ChevronRight className="w-4 h-4" />
                </button>
              </section>
            </main>
          </>
        );
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white text-black font-sans pb-20">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="flex-1 flex flex-col"
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 flex items-center justify-around py-3 px-4 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <button 
          onClick={() => setCurrentTab('home')}
          className={`flex flex-col items-center gap-1 transition-all ${currentTab === 'home' ? 'text-black scale-110' : 'text-gray-300'}`}
        >
          <HomeIcon className="w-6 h-6" fill={currentTab === 'home' ? "currentColor" : "none"} />
          <span className={`text-[10px] font-bold ${currentTab === 'home' ? 'opacity-100' : 'opacity-60'}`}>홈</span>
        </button>
        
        <button 
          onClick={() => setCurrentTab('search')}
          className={`flex flex-col items-center gap-1 transition-all ${currentTab === 'search' ? 'text-black scale-110' : 'text-gray-300'}`}
        >
          <Search className="w-6 h-6" strokeWidth={currentTab === 'search' ? 3 : 2} />
          <span className={`text-[10px] font-bold ${currentTab === 'search' ? 'opacity-100' : 'opacity-60'}`}>검색</span>
        </button>
        
        <button 
          onClick={() => setCurrentTab('my')}
          className={`flex flex-col items-center gap-1 transition-all ${currentTab === 'my' ? 'text-black scale-110' : 'text-gray-300'}`}
        >
          <User className="w-6 h-6" fill={currentTab === 'my' ? "currentColor" : "none"} />
          <span className={`text-[10px] font-bold ${currentTab === 'my' ? 'opacity-100' : 'opacity-60'}`}>마이</span>
        </button>
      </nav>
    </div>
  );
};

export default Home;
