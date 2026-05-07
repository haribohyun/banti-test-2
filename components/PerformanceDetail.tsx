import React, { useState, useRef, useEffect } from 'react';
import Features from './Features';
import ScrollToTop from './ScrollToTop';
import { ArrowLeft, Search, Heart, Share2, Info, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PerformanceDetailProps {
  onBack?: () => void;
  onStartBooking?: () => void;
}

const PerformanceDetail: React.FC<PerformanceDetailProps> = ({ onBack, onStartBooking }) => {
  const [isLiked, setIsLiked] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'sale'>('info');
  
  // Generic Scroll Handler
  const scrollToId = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Ensure scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const posterUrl = "https://i.postimg.cc/1zmJHPjF/Screenshot-20260120-154217-Gallery.jpg";

  return (
    <div className="relative w-full min-h-screen bg-white text-zinc-900 font-sans">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-zinc-100 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 -ml-2 hover:bg-zinc-100 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold truncate max-w-[200px] md:max-w-md">적옥춘(赤玉春) : VOL.2</h1>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
            <Search className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Hero Poster Section */}
      <div className="relative w-full overflow-hidden">
        {/* Blurred Background Filter */}
        <div className="absolute inset-0 z-0">
          <img 
            src={posterUrl} 
            className="w-full h-full object-cover blur-2xl opacity-40 scale-110" 
            alt="background"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent" />
        </div>

        {/* Content Container */}
        <div className="relative z-10 px-6 pt-10 pb-12 flex flex-col md:flex-row gap-8 items-center md:items-start max-w-7xl mx-auto">
          {/* Main Poster Image */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative w-64 md:w-80 aspect-[3/4] rounded-lg overflow-hidden shadow-2xl shrink-0"
          >
            <img src={posterUrl} className="w-full h-full object-cover" alt="Poster" />
          </motion.div>

          {/* Performance Summary Details */}
          <div className="flex flex-col gap-6 w-full max-w-xl">
            {/* Title & Subtitle */}
            <div className="flex flex-col gap-2">
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
                콘서트 〈적옥춘(赤玉春) : VOL.2〉 in Seoul
              </h2>
              <p className="text-zinc-500 font-medium tracking-tight">콘서트 · 만 15세 이상</p>
            </div>

            {/* Venue & Time Info Table */}
            <div className="flex flex-col gap-3 py-6 border-t border-zinc-100">
              <div className="flex items-start">
                <span className="w-16 text-zinc-400 font-bold shrink-0">장소</span>
                <button 
                  onClick={() => scrollToId('location-card')}
                  className="flex items-center gap-1 font-bold hover:text-black transition-colors"
                >
                  홍대 클럽 빵 <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-start">
                <span className="w-16 text-zinc-400 font-bold shrink-0">기간</span>
                <p className="font-bold">2026.02.14 ~ 2026.02.14</p>
              </div>
            </div>

            {/* Buttons row */}
            <div className="flex items-center gap-4 mt-2">
              <button 
                onClick={() => setIsLiked(!isLiked)}
                className={`flex items-center gap-2 px-6 py-2 rounded-full border transition-all ${isLiked ? 'bg-red-50 border-red-200 text-red-500' : 'bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50'}`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                <span className="font-bold text-sm">342</span>
              </button>
              <button className="p-3 border border-zinc-200 rounded-full hover:bg-zinc-50 transition-colors">
                <Share2 className="w-5 h-5 text-zinc-600" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-[60px] z-40 bg-white border-b border-zinc-200">
        <div className="flex max-w-7xl mx-auto">
          <button 
            onClick={() => setActiveTab('info')}
            className={`flex-1 py-4 text-sm font-bold border-b-2 transition-all ${activeTab === 'info' ? 'border-zinc-900 text-zinc-900' : 'border-transparent text-zinc-400'}`}
          >
            공연정보
          </button>
          <button 
            onClick={() => setActiveTab('sale')}
            className={`flex-1 py-4 text-sm font-bold border-b-2 transition-all ${activeTab === 'sale' ? 'border-zinc-900 text-zinc-900' : 'border-transparent text-zinc-400'}`}
          >
            판매정보
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="w-full max-w-7xl mx-auto pb-32">
        {/* Redundant "Notice" section as requested in image style */}
        <section className="px-6 py-10 border-b border-zinc-100">
           <h3 className="text-xl font-bold mb-6">NOTICE</h3>
           <div className="bg-zinc-50 p-6 rounded-xl text-sm font-medium leading-relaxed text-zinc-600">
             <p>* 2026년 02월 14일 16:00 공연 티켓은 한정 수량으로 조기 매진될 수 있습니다.</p>
             <p className="mt-2">* 무통장 입금은 신청 후 1시간 이내에 완료되어야 예매가 확정됩니다.</p>
             <p className="mt-2 text-black font-bold">▶ 적옥춘 VOL.2 특별 이벤트 안내: 현장 참여 시 굿즈 증정</p>
           </div>
        </section>

        {/* PRICE section */}
        <section className="px-6 py-10 border-b border-zinc-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">PRICE</h3>
          </div>
          <div className="space-y-4">
             <div className="flex justify-between items-center">
                <span className="font-bold text-black">기본가</span>
                <div className="flex items-center gap-4">
                   <span className="px-3 py-1 bg-zinc-100 text-zinc-500 text-xs font-bold rounded">지정석</span>
                   <span className="text-xl font-black">5,000원</span>
                </div>
             </div>
          </div>
        </section>

        {/* Original Content Sections inside Features */}
        <Features />
      </div>

      {/* Sticky Bottom Booking Button */}
      <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-white/80 backdrop-blur-md border-t border-zinc-100">
         <div className="max-w-2xl mx-auto">
            <button 
              onClick={onStartBooking}
              className="w-full py-4 bg-black text-white rounded-xl text-lg font-black shadow-xl hover:bg-zinc-800 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              예매하기
            </button>
         </div>
      </div>

      {/* Floating Scroll Top Button */}
      <ScrollToTop />
    </div>
  );
};

export default PerformanceDetail;
