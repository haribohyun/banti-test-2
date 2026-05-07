import React from 'react';
import { Bell, Settings, ChevronRight, User, MessageSquare, Heart, CreditCard, Ticket, Clock, ShoppingBag, ReceiptText } from 'lucide-react';

interface MyPageProps {
  onBack: () => void;
}

const MyPage: React.FC<MyPageProps> = () => {
  return (
    <div className="flex flex-col min-h-screen bg-white text-black font-sans pb-20">
      {/* My Page Header */}
      <header className="sticky top-0 z-50 bg-white px-4 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">마이페이지</h1>
        <div className="flex items-center gap-4">
          <Bell className="w-6 h-6 text-gray-800" />
          <Settings className="w-6 h-6 text-gray-800" />
        </div>
      </header>

      {/* User Banner */}
      <section className="bg-[#F8F8FB] px-6 py-8">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black">류보현</span>
            <span className="text-gray-400 font-medium">Welcome &gt;</span>
          </div>
          <button className="bg-white border border-[#E9E9F0] text-[#7E69FE] text-[11px] font-black px-3 py-1.5 rounded-full shadow-sm">
            toping 시작하기
          </button>
        </div>

        <div className="bg-white rounded-2xl p-5 flex justify-between items-center shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-[#EEF2FF] rounded-full flex items-center justify-center text-[#6366F1] font-black text-[10px]">P</div>
            <span className="text-sm font-bold text-gray-800 uppercase tracking-tight">NOL 포인트</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-base font-black">0</span>
            <ChevronRight className="w-4 h-4 text-gray-300" />
          </div>
        </div>
      </section>

      {/* Activity Summary */}
      <section className="px-6 py-8">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-lg font-black tracking-tight">내 활동</h2>
        </div>

        <div className="flex justify-around py-6 text-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 bg-[#F1F3FF] rounded-2xl flex items-center justify-center">
              <Ticket className="w-8 h-8 text-[#7E69FE]" />
            </div>
            <span className="text-xl font-black mt-1">0</span>
            <span className="text-xs font-bold text-gray-500">관람</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 bg-[#EBFFF8] rounded-2xl flex items-center justify-center">
              <MessageSquare className="w-8 h-8 text-[#00DDA3]" />
            </div>
            <span className="text-xl font-black mt-1">0</span>
            <span className="text-xs font-bold text-gray-500">후기</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 bg-[#F5F5F5] rounded-2xl flex items-center justify-center relative">
              <Heart className="w-8 h-8 text-gray-300 fill-gray-300" />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center text-gray-400 border border-gray-100 shadow-sm">
                <span className="text-sm font-black">+</span>
              </div>
            </div>
            <span className="text-xl font-black mt-1">0</span>
            <span className="text-xs font-bold text-gray-500">티켓캐스트</span>
          </div>
        </div>
      </section>

      {/* Separator */}
      <div className="h-2 bg-gray-100"></div>

      {/* Menu List */}
      <section className="flex-1">
        <MenuItem icon={<ReceiptText className="w-5 h-5" />} label="예매 · 취소 내역" />
        <MenuItem icon={<Clock className="w-5 h-5" />} label="예매대기 내역" />
        <MenuItem icon={<CreditCard className="w-5 h-5" />} label="받은 모바일티켓" />
      </section>
    </div>
  );
};

const MenuItem = ({ icon, label }: { icon: React.ReactNode, label: string }) => (
  <div className="flex items-center justify-between px-6 py-5 border-b border-gray-50 active:bg-gray-50 transition-colors cursor-pointer">
    <div className="flex items-center gap-2">
      <span className="text-gray-400">{icon}</span>
      <span className="text-[15px] font-bold text-gray-800">{label}</span>
    </div>
    <ChevronRight className="w-5 h-5 text-gray-200" />
  </div>
);

export default MyPage;
