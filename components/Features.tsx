import React, { useState, useEffect, useRef } from 'react';
import { Guitar, Users, Music, Play, ChevronRight, User, Phone, Ticket, Copy, Check, Sparkles, ChevronDown, ArrowLeft, ScanBarcode, Loader2, DollarSign, X, QrCode, AlertCircle, Search, Mic, Disc, Drum } from 'lucide-react';

interface FeaturesProps {
  initialStage?: 'intro' | 'form';
  onBack?: () => void;
  isStandalone?: boolean;
}

const Features: React.FC<FeaturesProps> = ({ initialStage = 'intro', onBack, isStandalone = false }) => {
  // Reservation Stages: 'intro' | 'form' | 'countSelection' | 'guestInfo' | 'confirm' | 'success' | 'finalGuide' | 'lookup' | 'checkLoading' | 'result' | 'duplicateError'
  const [reserveStage, setReserveStage] = useState<'intro' | 'form' | 'countSelection' | 'guestInfo' | 'confirm' | 'success' | 'finalGuide' | 'lookup' | 'checkLoading' | 'result' | 'duplicateError'>(initialStage);
  
  // Info/Location Card Stage: 'info' | 'map' | 'parking'
  const [infoStage, setInfoStage] = useState<'info' | 'map' | 'parking'>('info');

  // States for animation and logic
  const [isTearing, setIsTearing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  
  // New states for copy enforcement & constraints
  const [hasCopied, setHasCopied] = useState(false);
  const [showCopyWarning, setShowCopyWarning] = useState(false);
  const [showMaxCountWarning, setShowMaxCountWarning] = useState(false);

  // Playlist Animation State
  const [isListExpanded, setIsListExpanded] = useState(false);

  // Progressive Form State (Toss Style)
  const [formStep, setFormStep] = useState(0); // 0: Name, 1: Phone, 2: Referral (Wheel)
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  
  // Wheel Picker Ref
  const wheelRef = useRef<HTMLDivElement>(null);
  const [wheelIndex, setWheelIndex] = useState(0);

  // Form Data
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    referral: '',
    count: 1
  });
  
  // Guest Names State
  const [guestNames, setGuestNames] = useState<string[]>([]);

  // Lookup Form Data
  const [lookupData, setLookupData] = useState({
    name: '',
    phone: ''
  });

  // Lookup Result State - Updated to handle status: 'success' | 'pending' | 'notFound'
  const [lookupResult, setLookupResult] = useState<{ status: 'success' | 'pending' | 'notFound'; count?: number; name?: string; phone?: string } | null>(null);

  const TICKET_PRICE = 5000;
  // Members List Sorted Alphabetically (Korean)
  const MEMBERS = [
    '강정구', '강정은', '고예은', '공지윤', '김선우', '류보현', '박이다', 
    '안성준', '안소희', '윤태훈', '이서린', '이정대', '이주영', '이혁준', 
    '최영훈', '한지성'
  ];
  
  // Create looped members for infinite scroll effect (5 sets to minimize jump glitches and provide smoother scroll)
  const LOOP_MEMBERS = [...MEMBERS, ...MEMBERS, ...MEMBERS, ...MEMBERS, ...MEMBERS];

  // Validation Logic
  const isNameValid = /^[가-힣]+$/.test(formData.name);
  const isLookupNameValid = /^[가-힣]+$/.test(lookupData.name);
  
  // Phone Validation: Check for full mobile number format (010-XXXX-XXXX)
  const isPhoneValid = /^010-\d{4}-\d{4}$/.test(formData.phone);
  
  const isFormValid = isNameValid && isPhoneValid && formData.referral !== "";
  
  // Guest Info Validation
  const isGuestInfoValid = guestNames.every(name => /^[가-힣]+$/.test(name) && name.length > 0);

  // Script URL - Updated
  const scriptUrl = "https://script.google.com/macros/s/AKfycbylcNsoYiqrXncqdwL_W0p8XekrE-d-yve6GVu-EooiUsJ5Duocx6rC0UK95UA69m__Mw/exec";

  useEffect(() => {
    // Playlist animation loop: Expand for 4s, Collapse for 2s (Total 6s cycle)
    const playlistInterval = setInterval(() => {
        setIsListExpanded(prev => !prev);
    }, 4000); 
    
    return () => { clearInterval(playlistInterval); };
  }, []);

  // Auto-scroll logic (Focus restored for user convenience)
  useEffect(() => {
    if (reserveStage === 'form') {
        // Scroll the card to the top of the viewport for better visibility
        // This ensures the input area is visible even when keyboard opens
        if (window.innerWidth < 768) {
            const card = document.getElementById('reserve-card');
            if (card) {
                card.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }

        if (formStep === 0) {
            // Restore Name Focus with preventScroll: true
            setTimeout(() => {
                nameInputRef.current?.focus({ preventScroll: true });
            }, 600); 
        } else if (formStep === 1) {
            // Restore Phone Focus with preventScroll: true
            setTimeout(() => {
                phoneInputRef.current?.focus({ preventScroll: true });
            }, 600);
        } else if (formStep === 2) {
             // Initialize Referral if empty
             const currentReferral = formData.referral || MEMBERS[0];
             if (!formData.referral) {
                 handleInputChange('referral', currentReferral);
             }
             // Ensure wheel is scrolled to middle set (Set 2 of 5, which is index 2)
             setTimeout(() => {
                 if (wheelRef.current) {
                     const idx = MEMBERS.indexOf(currentReferral);
                     const targetIndex = idx + (MEMBERS.length * 2); // Start in the middle set (Set 2)
                     wheelRef.current.scrollTo({ top: targetIndex * 50, behavior: 'instant' });
                     setWheelIndex(idx);
                 }
             }, 100);
        }
    }
  }, [formStep, reserveStage]);

  // Wheel Scroll Handler with Infinite Wrap Logic (Optimized for 5 sets)
  const handleWheelScroll = (e: React.UIEvent<HTMLDivElement>) => {
      const itemHeight = 50;
      const totalCount = MEMBERS.length;
      const setHeight = totalCount * itemHeight;
      let scrollTop = e.currentTarget.scrollTop;
      
      // Infinite Scroll Wrapping logic for 5 sets.
      // We aim to keep the user in Set 2 (the middle set).
      // Set 0: [0, setHeight)
      // Set 1: [setHeight, 2*setHeight)
      // Set 2: [2*setHeight, 3*setHeight) <- Target
      // Set 3: [3*setHeight, 4*setHeight)
      // Set 4: [4*setHeight, 5*setHeight)

      // If user scrolls up into Set 1 (or 0), jump forward to Set 2
      if (scrollTop < setHeight * 1.5) {
          e.currentTarget.scrollTo({ top: scrollTop + setHeight, behavior: 'instant' });
      } 
      // If user scrolls down into Set 3 (or 4), jump backward to Set 2
      else if (scrollTop > setHeight * 3.5) {
          e.currentTarget.scrollTo({ top: scrollTop - setHeight, behavior: 'instant' });
      }
      
      const index = Math.round(scrollTop / itemHeight);
      const realIndex = index % totalCount;
      
      if (realIndex !== wheelIndex) {
          setWheelIndex(realIndex);
          handleInputChange('referral', MEMBERS[realIndex]);
      }
  };

  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTo({
            top: scrollContainerRef.current.scrollHeight,
            behavior: 'smooth'
        });
    }
  };

  // Effect to handle real data fetching for ticket lookup
  useEffect(() => {
    if (reserveStage === 'checkLoading') {
        const fetchTicketStatus = async () => {
            try {
                // Construct URL with query params
                const queryParams = new URLSearchParams({
                    name: lookupData.name,
                    phone: lookupData.phone,
                    t: String(Date.now()) // Anti-cache
                });

                const response = await fetch(`${scriptUrl}?${queryParams.toString()}`);
                if (!response.ok) throw new Error("Network error");
                
                const data = await response.json();
                
                // Handle response (could be array or single object depending on server logic)
                const list = Array.isArray(data) ? data : (data.data || [data]);
                
                // Find matching user (Robustness: check again client side just in case)
                const user = list.find((item: any) => {
                    const itemName = item.name || item['성함'] || item['입금자성함'];
                    // Update: Support 'phoneSuffix' and '뒷번호' keys as well. 
                    // Also handle full phone numbers if stored in DB (match last 4 digits)
                    const itemPhone = String(item.phoneSuffix || item.phone || item['연락처'] || item['전화번호'] || item['뒷번호'] || "");
                    const cleanItemPhone = itemPhone.replace(/[^0-9]/g, '');
                    const cleanLookupPhone = String(lookupData.phone).trim();
                    
                    // Match logic: Name must match AND Phone must end with the lookup phone (last 4 digits)
                    return itemName === lookupData.name && cleanItemPhone.endsWith(cleanLookupPhone);
                });

                if (user) {
                    // Check ticketStatus directly
                    // Condition: ticketStatus must be '0' or 0
                    const ticketStatus = user.ticketStatus ?? user['ticketStatus'];
                    const isTicketReady = String(ticketStatus) === '0';
                    
                    // Quantity Check: E column data (mapped to keys like count, amount, or qty)
                    const count = user.count || user.amount || user['수량'] || user.qty || 1;
                    
                    if (isTicketReady) {
                        setLookupResult({
                            status: 'success',
                            count: parseInt(String(count), 10) || 1,
                            name: lookupData.name,
                            phone: lookupData.phone
                        });
                    } else {
                        // Pending approval (or any other status)
                        setLookupResult({ status: 'pending' });
                    }
                } else {
                    // User not found
                    setLookupResult({ status: 'notFound' });
                }
            } catch (error) {
                console.error("Lookup failed", error);
                setLookupResult({ status: 'notFound' });
            } finally {
                setReserveStage('result');
            }
        };

        fetchTicketStatus();
    }
  }, [reserveStage, lookupData.name, lookupData.phone]);

  // Phone Formatter for Suffix
  const formatPhoneSuffix = (value: string) => {
    const numbers = value.replace(/[^\d]/g, '');
    if (numbers.length <= 4) return numbers;
    return `${numbers.slice(0, 4)}-${numbers.slice(4, 8)}`;
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleStartTicket = () => {
    if (isTearing) return;
    setIsTearing(true);
    
    // Smooth Press-and-Release Animation Sequence
    // Phase 1: Press In (controlled by isTearing=true)
    
    // Phase 2: Release (controlled by isTearing=false)
    setTimeout(() => {
        setIsTearing(false);
    }, 200); // 200ms press duration for responsive feel

    // Phase 3: Navigate (after release animation completes)
    setTimeout(() => {
        setReserveStage('form');
        // Reset form step when starting new
        setFormStep(0);
    }, 500); // 500ms total duration before navigation
  };

  const handleNameSubmit = () => {
    if (isNameValid) {
        setFormStep(1);
    }
  };

  const handlePhoneSubmit = () => {
    if (isPhoneValid) {
        setFormStep(2);
    }
  };

  const handleReferralSelect = (member: string) => {
    handleInputChange('referral', member);
    // Optional: Auto advance to next stage or just let user click next
    // User requested "stacking", so we just keep the form filled.
    // The "Next Step" button becomes active.
  };

  const handleGoToCount = () => {
    setReserveStage('countSelection');
  };

  const handleCountNext = () => {
    if (formData.count > 1) {
        // Prepare guest names array
        setGuestNames(prev => {
            const needed = formData.count - 1;
            const next = [...prev];
            if (next.length > needed) return next.slice(0, needed);
            while (next.length < needed) next.push('');
            return next;
        });
        setReserveStage('guestInfo');
    } else {
        setReserveStage('confirm');
    }
  };

  const handleGuestNameChange = (index: number, value: string) => {
    const newNames = [...guestNames];
    newNames[index] = value;
    setGuestNames(newNames);
  };

  const handleGuestInfoSubmit = () => {
    setReserveStage('confirm');
  };

  const handleFinalSubmit = () => {
    setIsSubmitting(true);
    
    // Construct Note (isModified) - Only for edit status now, backend handles guests via 'friends'
    const note = isEditing ? "수정" : "";

    // Payload now sends full phone number in 'phone' field and friends list
    const payload = {
      name: formData.name, 
      phone: formData.phone, // Changed key to 'phone' to store full number
      phoneSuffix: formData.phone.slice(-4), // Keep this for backup if needed
      category: formData.referral, 
      count: formData.count, 
      amount: formData.count * TICKET_PRICE, 
      isModified: note,
      friends: guestNames // Add friends array for backend to process into G column
    };

    fetch(scriptUrl, { 
      method: 'POST', 
      body: JSON.stringify(payload) 
    })
    .then(response => response.json())
    .then(data => {
      // Check for duplicate result from server
      if (data.result === 'duplicate') {
        // CHANGED: Instead of alert, show duplicateError stage
        setReserveStage('duplicateError');
      } else {
        // Reset copy enforcement states
        setHasCopied(false);
        setShowCopyWarning(false);
        
        // Proceed to success (Account Check) only if successful
        setReserveStage('success');
      }
    })
    .catch(() => { alert("전송 오류가 발생했습니다."); })
    .finally(() => setIsSubmitting(false));
  };

  const handleLookup = () => {
    if (!lookupData.name || lookupData.phone.length !== 8) {
      alert("정확한 성함과 연락처 8자리를 입력해주세요.");
      return;
    }
    // Go to loading screen first
    setReserveStage('checkLoading');
  };

  // Back button handler
  const handleBack = () => {
      if (reserveStage === 'guestInfo') {
          setReserveStage('countSelection');
      } else if (reserveStage === 'countSelection') {
          setReserveStage('form');
      } else if (reserveStage === 'form') {
          // If in wheel stage (step 2), go back to step 1
          if (formStep === 2) {
              setFormStep(1);
          } else if (formStep === 1) {
              // If in phone stage (step 1), go back to name (step 0)
              setFormStep(0);
          } else {
              if (isStandalone && onBack) {
                  onBack();
                  return;
              }
              setFormData({
                  name: '',
                  phone: '',
                  referral: '',
                  count: 1
              });
              setFormStep(0);
              setReserveStage('intro');
          }
      } else {
          if (isStandalone && onBack) {
              onBack();
              return;
          }
          setReserveStage('intro');
      }
  };

  if (isStandalone) {
    return (
      <div className="fixed inset-0 z-[100] bg-white overflow-hidden flex flex-col">
        {/* Mobile-styled container for balanced layout on all screens */}
        <div className="flex-1 w-full max-w-xl mx-auto flex flex-col p-6 md:p-8 relative">
           
           {/* Header Section */}
           <div className="relative z-20 mb-8 flex justify-between items-start">
            <div className="flex-1 pr-4">
                <h3 className="text-2xl font-black text-stone-900 mb-1 leading-tight">
                    {reserveStage === 'intro' ? '티켓 예매' : 
                     reserveStage === 'form' ? (formStep === 2 ? '지인 선택' : '반가워요👋') :
                     reserveStage === 'countSelection' ? '매수 선택' :
                     reserveStage === 'guestInfo' ? '지인 정보' :
                     reserveStage === 'confirm' ? '정보 확인' :
                     reserveStage === 'success' ? '거의 다 됐어요!' :
                     reserveStage === 'finalGuide' ? '입금 확인' :
                     reserveStage === 'duplicateError' ? '안내사항' :
                     reserveStage === 'lookup' ? '예매 조회' : 
                     reserveStage === 'checkLoading' ? '조회 중' : '티켓 현황'}
                </h3>
                <p className="text-sm font-bold text-stone-400">
                    {reserveStage === 'intro' ? '2026.02.14 SAT | 적옥춘 VOL.2' :
                     reserveStage === 'form' ? (formStep === 2 ? '멤버 중 누구의 지인인가요?' : '입금 확인을 위해 정보를 입력해주세요.') :
                     reserveStage === 'countSelection' ? '최대 5매까지 예매 가능합니다.' :
                     reserveStage === 'guestInfo' ? '현장 확인을 위해 실명을 입력해주세요.' :
                     reserveStage === 'confirm' ? '입력하신 내용이 정확한지 확인해주세요.' :
                     reserveStage === 'success' ? '아래 계좌로 입금하면 예매가 완료됩니다.' :
                     reserveStage === 'finalGuide' ? '중요한 안내사항을 확인해주세요.' :
                     reserveStage === 'duplicateError' ? '중요한 안내사항을 확인해주세요.' :
                     reserveStage === 'lookup' ? '성함과 연락처를 입력해주세요.' :
                     reserveStage === 'checkLoading' ? '데이터를 불러오고 있습니다.' :
                     (reserveStage === 'result' && lookupResult?.status === 'notFound') ? '정보를 찾을 수 없습니다.' :
                     (reserveStage === 'result' && lookupResult?.status === 'pending') ? '입금 확인 대기 중입니다.' :
                     '본 화면을 캡쳐하여 보관해주세요.'}
                </p>
            </div>
            
            <button 
              onClick={handleBack}
              className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center hover:bg-stone-200 transition-colors shrink-0"
            >
              <ArrowLeft className="w-5 h-5 text-stone-800" />
            </button>
          </div>

          <div className="flex-1 relative overflow-hidden">
             {/* Stage contents */}
             {reserveStage === 'intro' && (
                <div className="absolute inset-0 flex flex-col items-center animate-fade-in py-4">
                   <div className="flex-1 flex flex-col items-center justify-center w-full">
                    <img 
                          src="https://i.postimg.cc/tTKMPmJ2/Gemini-Generated-Image-g0sjmqg0sjmqg0sj-removebg-preview.png"
                          alt="Ticket Visual"
                          onClick={handleStartTicket}
                          className={`w-full max-w-[260px] aspect-square object-contain drop-shadow-2xl cursor-pointer transition-all duration-300 ${isTearing ? 'scale-95' : 'hover:scale-105'}`}
                      />
                   </div>
                    <div className="w-full space-y-3 mt-auto mb-2">
                        <button onClick={() => setReserveStage('lookup')} className="w-full py-4 bg-stone-100 text-stone-900 border border-stone-200 text-base font-black rounded-2xl transition-all active:scale-95">이미 예매하셨나요?</button>
                        <button onClick={handleStartTicket} className="w-full py-4 bg-stone-900 text-white text-base font-black rounded-2xl shadow-xl transition-all active:scale-95">티켓 예매 시작하기</button>
                    </div>
                </div>
             )}

             {/* Form Screen */}
             {reserveStage === 'form' && (
                <div className="absolute inset-0 flex flex-col animate-fade-in">
                    <div className="relative overflow-hidden flex-1">
                      <div className="flex h-full w-[200%] transition-transform duration-500" style={{ transform: `translateX(${formStep >= 2 ? '-50%' : '0%'})` }}>
                         {/* Name & Phone Info */}
                         <div className="w-1/2 flex flex-col h-full pr-2">
                            <div className="space-y-10 py-6">
                               {formStep === 0 && (
                                  <div className="animate-fade-in-up">
                                     <label className="text-xs font-black text-stone-400 block mb-2 uppercase tracking-widest">입금자 성함</label>
                                     <input 
                                        ref={nameInputRef}
                                        type="text" 
                                        placeholder="실명을 입력해주세요" 
                                        value={formData.name} 
                                        onChange={(e) => handleInputChange('name', e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && isNameValid && handleNameSubmit()}
                                        className="w-full bg-transparent border-b-2 border-stone-200 focus:border-stone-900 py-4 text-3xl font-black focus:outline-none transition-all placeholder-stone-200"
                                     />
                                  </div>
                               )}
                               {formStep === 1 && (
                                  <div className="animate-fade-in-up">
                                     <label className="text-xs font-black text-stone-400 block mb-2 uppercase tracking-widest">연락처</label>
                                     <div className="flex items-center gap-3">
                                        <span className="text-3xl font-black text-stone-300">010</span>
                                        <div className="h-8 w-px bg-stone-200"></div>
                                        <input 
                                           ref={phoneInputRef}
                                           type="tel" 
                                           maxLength={9} 
                                           placeholder="1234 5678" 
                                           value={formData.phone.startsWith('010-') ? formData.phone.slice(4).replace('-', ' ') : ''} 
                                           onChange={(e) => handleInputChange('phone', `010-${formatPhoneSuffix(e.target.value)}`)}
                                           onKeyDown={(e) => e.key === 'Enter' && isPhoneValid && handlePhoneSubmit()}
                                           className="flex-1 bg-transparent border-b-2 border-stone-200 focus:border-stone-900 py-4 text-3xl font-black focus:outline-none transition-all placeholder-stone-200"
                                        />
                                     </div>
                                  </div>
                               )}
                            </div>
                            {formStep <= 1 && (
                               <button 
                                  disabled={formStep === 0 ? !isNameValid : !isPhoneValid}
                                  onClick={() => formStep === 0 ? setFormStep(1) : setFormStep(2)}
                                  className={`w-full py-4 rounded-2xl text-lg font-black transition-all shadow-lg mt-auto mb-2 ${((formStep === 0 ? isNameValid : isPhoneValid)) ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-300'}`}
                               >
                                  다음으로
                               </button>
                            )}
                         </div>

                         {/* Member Wheel */}
                         <div className="w-1/2 flex flex-col h-full pl-2">
                            <div className="flex-1 flex flex-col items-center justify-center">
                                <div className="relative h-[300px] w-full max-w-xs overflow-hidden rounded-[32px] bg-stone-50 border border-stone-100">
                                   <div className="absolute top-[125px] left-4 right-4 h-[50px] bg-white rounded-2xl shadow-sm border border-stone-200 z-0"></div>
                                   <div ref={wheelRef} onScroll={handleWheelScroll} className="h-full w-full overflow-y-auto snap-y snap-mandatory relative z-10 scrollbar-hide">
                                      <div className="h-[125px]"></div>
                                      {LOOP_MEMBERS.map((m, i) => (
                                         <div key={`${m}-${i}-standalone`} onClick={() => wheelRef.current?.scrollTo({ top: i * 50, behavior: 'smooth' })} className={`h-[50px] flex items-center justify-center snap-center transition-all ${(i % MEMBERS.length) === wheelIndex ? 'font-black text-2xl text-stone-900' : 'font-bold text-stone-300 text-lg opacity-40'}`}>{m}</div>
                                      ))}
                                      <div className="h-[125px]"></div>
                                   </div>
                                   {/* Gradients */}
                                   <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-stone-50 to-transparent z-20 pointer-events-none"></div>
                                   <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-stone-50 to-transparent z-20 pointer-events-none"></div>
                                </div>
                            </div>
                            <button onClick={handleGoToCount} className="w-full py-4 bg-stone-900 text-white text-lg font-black rounded-2xl shadow-xl mt-auto mb-2">선택 완료</button>
                         </div>
                      </div>
                    </div>
                </div>
             )}

             {/* Count Selection */}
             {reserveStage === 'countSelection' && (
                <div className="absolute inset-0 flex flex-col items-center animate-fade-in py-8">
                    <div className="flex-1 flex flex-col items-center justify-center space-y-10">
                       <label className="text-sm font-black text-stone-400 uppercase tracking-widest">예매 매수 선택</label>
                       <div className="flex items-center gap-10">
                         <button 
                            onClick={() => handleInputChange('count', Math.max(1, formData.count - 1))} 
                            className="text-5xl font-light text-stone-400 w-16 h-16 flex items-center justify-center rounded-full bg-stone-50 hover:bg-stone-100 transition-colors"
                         >
                            -
                         </button>
                         <div className="flex flex-col items-center">
                            <span className="text-6xl font-black text-stone-900">{formData.count}매</span>
                            <span className="text-sm font-bold text-red-500 mt-2">총 {(formData.count * TICKET_PRICE).toLocaleString()}원</span>
                         </div>
                         <button 
                            onClick={() => formData.count < 5 ? handleInputChange('count', formData.count + 1) : null} 
                            className="text-5xl font-light text-stone-400 w-16 h-16 flex items-center justify-center rounded-full bg-stone-50 hover:bg-stone-100 transition-colors"
                         >
                            +
                         </button>
                       </div>
                    </div>
                    <button onClick={handleCountNext} className="w-full py-4 bg-stone-900 text-white text-lg font-black rounded-2xl shadow-xl mb-2">정보 확인하기</button>
                </div>
             )}

             {/* Confirm Stage */}
             {reserveStage === 'confirm' && (
                <div className="absolute inset-0 flex flex-col animate-fade-in py-4">
                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
                        <div className="bg-stone-50 rounded-[32px] p-8 space-y-5 border border-stone-100 mb-6 mt-2">
                            {[
                              { label: '성함', value: formData.count > 1 ? `${formData.name} 외 ${formData.count - 1}명` : formData.name },
                              { label: '연락처', value: formData.phone },
                              { label: '지인', value: formData.referral },
                              { label: '매수', value: `${formData.count}매` }
                            ].map(item => (
                              <div key={item.label} className="flex justify-between items-center py-1">
                                 <span className="text-stone-400 font-bold text-sm tracking-tight">{item.label}</span>
                                 <span className="text-lg font-black text-stone-800">{item.value}</span>
                              </div>
                            ))}
                            <div className="h-px bg-stone-200 my-2"></div>
                            <div className="flex justify-between items-center pt-2">
                               <span className="text-stone-400 font-black text-sm uppercase">총 결제 금액</span>
                               <span className="text-2xl font-black text-red-500">{(formData.count * TICKET_PRICE).toLocaleString()}원</span>
                            </div>
                        </div>
                        <p className="text-xs font-bold text-stone-400 bg-stone-100 p-4 rounded-2xl leading-relaxed">
                            ⚠️ 예매 확정 후에는 정보를 변경하기 번거로우니, 입력하신 내용을 꼼꼼히 확인해 주세요.
                        </p>
                    </div>
                    <div className="flex gap-3 mt-auto pt-6 mb-2">
                       <button onClick={() => setReserveStage('form')} className="flex-1 py-4 bg-stone-100 text-stone-900 rounded-2xl text-base font-black">정보 수정</button>
                       <button onClick={handleFinalSubmit} disabled={isSubmitting} className="flex-[2] py-4 bg-stone-900 text-white rounded-2xl text-base font-black shadow-xl flex items-center justify-center">
                          {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : '예매 확정'}
                       </button>
                    </div>
                </div>
             )}

             {/* Success Stage */}
             {reserveStage === 'success' && (
                <div className="absolute inset-0 flex flex-col animate-fade-in py-4">
                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
                        <div className="text-center py-6 mb-6">
                           <h2 className="text-4xl font-black text-stone-900 mb-1">{(formData.count * TICKET_PRICE).toLocaleString()}원</h2>
                           <p className="text-sm font-bold text-stone-400">1매 5,000원 × {formData.count}매</p>
                        </div>
                        <div className="bg-stone-50 rounded-[40px] p-8 space-y-8 border border-stone-100 shadow-inner">
                            <div className="text-center space-y-3">
                               <p className="text-xs font-black text-stone-300 uppercase tracking-widest">입금자 확인용 성함</p>
                               <div className="inline-block px-8 py-3 bg-white rounded-2xl border border-stone-200">
                                  <p className="text-2xl font-black text-red-500">'{formData.name}'</p>
                               </div>
                               <p className="text-sm font-bold text-stone-400">반드시 위 성함으로 입금해 주세요.</p>
                            </div>
                            <div className="h-px bg-stone-200 w-full" />
                            <div className="flex flex-col items-center gap-6">
                               <div className="text-center space-y-2">
                                  <div className="flex items-center justify-center gap-2 mb-2">
                                      <span className="bg-[#FAE100] text-[#3B1E1E] px-2 py-0.5 rounded-md font-black text-[10px]">KB국민</span>
                                      <span className="text-sm font-bold text-stone-400">214902-04-079748</span>
                                  </div>
                                  <p className="text-xl font-black text-stone-800">예금주: 안성준</p>
                               </div>
                               <button 
                                  onClick={() => { 
                                      navigator.clipboard.writeText("21490204079748"); 
                                      setIsCopied(true); 
                                      setHasCopied(true); 
                                      setTimeout(() => setIsCopied(false), 2000); 
                                  }} 
                                  className="w-full py-4 rounded-2xl bg-white border border-stone-200 flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95"
                               >
                                  {isCopied ? (
                                    <>
                                      <Check className="w-5 h-5 text-green-500" />
                                      <span className="font-bold text-green-500">복사되었습니다</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-5 h-5 text-stone-400" />
                                      <span className="font-bold text-stone-600">계좌번호 복사하기</span>
                                    </>
                                  )}
                               </button>
                            </div>
                        </div>
                    </div>
                    <div className="mt-auto py-6 mb-2">
                       {showCopyWarning && <p className="text-center text-red-500 font-bold mb-4 animate-bounce text-sm">계좌번호 복사 버튼을 먼저 눌러주세요</p>}
                       <button onClick={() => hasCopied ? setReserveStage('finalGuide') : setShowCopyWarning(true)} className="w-full py-4 bg-stone-900 text-white rounded-2xl text-lg font-black shadow-xl">입금을 완료했습니다</button>
                    </div>
                </div>
             )}

             {/* Guest Info Input Stage */}
             {reserveStage === 'guestInfo' && (
                <div className="absolute inset-0 flex flex-col py-4 animate-fade-in">
                    <div className="flex-1 overflow-y-auto custom-scrollbar space-y-10 py-4 pr-2">
                        {guestNames.map((name, index) => (
                            <div key={index} className="space-y-3 animate-fade-in-up" style={{ animationDelay: `${index * 80}ms` }}>
                                <label className="text-xs font-black text-stone-400 uppercase tracking-widest">일행 {index + 1} 성함</label>
                                <input 
                                    type="text" 
                                    placeholder="실명을 입력해주세요"
                                    value={name}
                                    onChange={(e) => handleGuestNameChange(index, e.target.value)}
                                    className={`w-full bg-transparent border-b-2 ${name && !/^[가-힣]+$/.test(name) ? 'border-red-300' : 'border-stone-200 focus:border-stone-900'} py-3 text-2xl font-black focus:outline-none transition-colors placeholder-stone-200`}
                                />
                            </div>
                        ))}
                    </div>
                    <button 
                        disabled={!isGuestInfoValid} 
                        onClick={handleGuestInfoSubmit} 
                        className={`w-full py-4 rounded-2xl text-lg font-black transition-all shadow-xl mt-auto mb-2 ${isGuestInfoValid ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-300'}`}
                    >
                        선택 완료
                    </button>
                </div>
             )}

             {/* Final Guide Screen */}
             {reserveStage === 'finalGuide' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center animate-fade-in p-4">
                    <img src="https://i.postimg.cc/fTJ0pX42/Gemini-Generated-Image-65evuh65evuh65ev-removebg-preview.png" alt="Confirm" className="w-64 h-64 object-contain mb-12" />
                    <div className="space-y-8 w-full max-w-xs mb-12">
                       {[
                         { id: 1, text: "이미 예매하셨나요? 클릭" },
                         { id: 2, text: "관계자 이체 내역 승인" },
                         { id: 3, text: "모바일 티켓 발급" }
                       ].map(item => (
                         <div key={item.id} className="flex items-center gap-6">
                            <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center font-black text-xl shadow-sm shrink-0">{item.id}</div>
                            <p className="text-xl font-black text-stone-900">{item.text}</p>
                         </div>
                       ))}
                    </div>
                    <button onClick={() => setReserveStage('intro')} className="w-full max-w-sm py-5 bg-stone-900 text-white text-xl font-black rounded-2xl shadow-xl mt-auto">내 티켓 발급하러 가기</button>
                </div>
             )}

             {/* Duplicate Error Stage */}
             {reserveStage === 'duplicateError' && (
                <div className="absolute inset-0 flex flex-col items-center animate-fade-in py-8">
                   <div className="flex-1 flex flex-col items-center justify-center w-full">
                      <img src="https://i.postimg.cc/wMtTfXtc/Gemini-Generated-Image-hzepojhzepojhzep-removebg-preview.png" alt="Notice" className="w-40 h-40 object-contain mb-8" />
                      <div className="w-full space-y-6 text-center">
                         <div className="bg-stone-50 rounded-3xl p-6 border border-stone-100">
                            <p className="text-xs font-black text-stone-300 uppercase tracking-widest mb-2">입력 정보</p>
                            <p className="text-lg font-black text-stone-900">{formData.name} / {formData.phone} / {formData.count}매</p>
                         </div>
                         <div className="space-y-4">
                            <p className="text-lg text-red-500 font-black leading-tight">
                               이미 예매가 완료된 정보입니다.
                            </p>
                            <p className="text-sm text-stone-400 font-bold leading-relaxed">
                                수정이 필요하시거나 문의사항이 있다면<br/>
                                <span className="text-stone-600">010-4237-9528</span> 로 문자주세요.
                            </p>
                         </div>
                      </div>
                   </div>
                   <button onClick={() => setReserveStage('intro')} className="w-full py-4 bg-stone-900 text-white text-lg font-black rounded-2xl shadow-xl transition-all active:scale-95 mb-2">닫기</button>
                </div>
             )}

             {/* Lookup Stage */}
             {reserveStage === 'lookup' && (
                <div className="absolute inset-0 flex flex-col animate-fade-in py-4">
                    <div className="flex-1 flex flex-col justify-center space-y-12">
                       <div className="space-y-10">
                          <div className="space-y-3">
                             <label className="text-xs font-black text-stone-400 uppercase tracking-widest">예매자 성함</label>
                             <input 
                                type="text" 
                                placeholder="실명을 입력해주세요" 
                                value={lookupData.name} 
                                onChange={(e) => setLookupData(prev => ({...prev, name: e.target.value}))} 
                                className={`w-full bg-transparent border-b-2 ${lookupData.name && !isLookupNameValid ? 'border-red-300' : 'border-stone-200 focus:border-stone-900'} py-3 text-3xl font-black focus:outline-none transition-all placeholder-stone-100`} 
                             />
                          </div>
                          <div className="space-y-3">
                             <label className="text-xs font-black text-stone-400 uppercase tracking-widest">연락처 뒤 8자리</label>
                             <input 
                                type="tel" 
                                maxLength={8} 
                                placeholder="숫자만 입력해주세요" 
                                value={lookupData.phone} 
                                onChange={(e) => setLookupData(prev => ({...prev, phone: e.target.value.replace(/[^0-9]/g, '')}))} 
                                className="w-full bg-transparent border-b-2 border-stone-200 focus:border-stone-900 py-3 text-3xl font-black tracking-widest focus:outline-none transition-all placeholder-stone-100" 
                             />
                          </div>
                       </div>
                       <div className="bg-stone-50 rounded-2xl p-5 flex gap-3 border border-stone-100">
                          <AlertCircle className="w-5 h-5 text-stone-300 shrink-0 mt-0.5" />
                          <p className="text-xs text-stone-400 font-bold leading-relaxed">입금 확인은 수동으로 진행되며, 입금 대조 후 발급까지 최대 24시간이 소요될 수 있습니다.</p>
                       </div>
                    </div>
                    <button onClick={handleLookup} className="w-full py-4 bg-stone-900 text-white text-lg font-black rounded-2xl shadow-xl transition-all active:scale-95 mb-2 mt-auto">정보 확인하기</button>
                </div>
             )}

             {/* Loading Stage */}
             {reserveStage === 'checkLoading' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center animate-fade-in">
                    <div className="space-y-10 text-center w-full">
                       <div className="space-y-2">
                          <p className="text-xs text-stone-300 font-black tracking-[0.4em] uppercase">적옥춘 VOL.2</p>
                          <h3 className="text-2xl font-black text-stone-900">{lookupData.name}님</h3>
                       </div>
                       <div className="relative">
                          <div className="absolute inset-0 bg-stone-100 rounded-full blur-2xl opacity-50 animate-pulse"></div>
                          <Loader2 className="w-12 h-12 text-stone-900 animate-spin mx-auto relative z-10" />
                       </div>
                       <div className="bg-stone-50 text-stone-400 px-6 py-3 rounded-full inline-block border border-stone-100">
                          <p className="text-sm font-black animate-pulse">데이터를 안전하게 불러오는 중</p>
                       </div>
                    </div>
                </div>
             )}

             {/* Result Stage */}
             {reserveStage === 'result' && (lookupResult?.status === 'success' ? (
                <div className="absolute inset-0 flex flex-col animate-fade-in py-4">
                    <div className="flex-1 flex flex-col items-center py-4 overflow-hidden">
                       <div className="text-center space-y-1 mb-8">
                          <p className="text-[10px] font-black tracking-[0.5em] text-stone-300 uppercase">Mobile Entry Pass</p>
                          <h3 className="text-3xl font-black text-stone-900">적옥춘 VOL.2</h3>
                       </div>
                       <div className="flex-1 flex items-center justify-center w-full py-4">
                          <img src="https://i.postimg.cc/bNxns0z7/Gemini-Generated-Image-mkkkzcmkkkzcmkkk-removebg-preview.png" alt="Ticket" className="max-h-[35vh] w-auto object-contain drop-shadow-2xl" />
                       </div>
                       <div className="w-full bg-stone-900 text-white p-8 rounded-[40px] shadow-2xl space-y-6 mt-4">
                          <div className="text-center space-y-1">
                             <p className="text-stone-500 font-bold text-[10px] uppercase tracking-widest">Admission Pass</p>
                             <p className="font-black text-sm text-stone-400">입장 시 직원에게 이 화면을 보여주세요</p>
                          </div>
                          <div className="h-px bg-white/10 w-full" />
                          <div className="space-y-3">
                             {[
                               { label: '예매자', value: lookupResult.name },
                               { label: '연락처', value: lookupResult.phone },
                               { label: '예매매수', value: `${lookupResult.count}매` }
                             ].map(item => (
                               <div key={item.label} className="flex justify-between items-center text-sm">
                                  <span className="text-stone-500 font-bold uppercase tracking-tight">{item.label}</span>
                                  <span className="text-lg font-black">{item.value}</span>
                               </div>
                             ))}
                          </div>
                       </div>
                    </div>
                    <button onClick={() => setReserveStage('intro')} className="w-full py-4 bg-stone-100 text-stone-900 text-base font-black rounded-2xl mt-4 mb-2">닫기</button>
                </div>
             ) : (
                <div className="absolute inset-0 flex flex-col items-center animate-fade-in py-8">
                   <div className="flex-1 flex flex-col items-center justify-center w-full">
                      <img 
                          src={lookupResult?.status === 'notFound' ? "https://i.postimg.cc/0QbwnWY3/Gemini-Generated-Image-94x63x94x63x94x6-removebg-preview.png" : "https://i.postimg.cc/D0GbkSYg/Gemini-Generated-Image-fd2u5jfd2u5jfd2u-removebg-preview.png"} 
                          alt="Status" 
                          className="w-56 h-56 object-contain mb-8" 
                      />
                      <div className="space-y-3 text-center">
                         <h4 className="text-2xl font-black text-stone-900">{lookupResult?.status === 'notFound' ? '정보를 찾을 수 없어요' : '입금 확인 중입니다'}</h4>
                         <p className="text-base font-bold text-stone-400 whitespace-pre-wrap leading-relaxed">
                            {lookupResult?.status === 'notFound' 
                              ? '입력하신 정보를 확인하시거나\n입금 확인까지 조금만 더 기다려 주세요.' 
                              : '현재 입금 내역을 수동으로 대조하고 있어요.\n조금만 더 기다려 주시면 티켓이 발급됩니다!'}
                         </p>
                      </div>
                   </div>
                   <button onClick={() => setReserveStage('intro')} className="w-full py-4 bg-stone-900 text-white text-lg font-black rounded-2xl shadow-xl transition-all active:scale-95 mb-2">메인으로</button>
                </div>
             ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full py-24 px-6 md:px-12 lg:px-24 relative z-10 pointer-events-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Card 1: Ticket Reservation / Lookup - Height restored to prevent overlap */}
        <div id="reserve-card" className="order-1 md:order-2 group relative bg-white/90 backdrop-blur-md rounded-[40px] p-10 overflow-hidden transition-all duration-500 min-h-[640px] flex flex-col shadow-xl">
          
          {/* Header Section */}
          <div className="relative z-10 mb-4 flex justify-between items-start min-h-[48px]">
            <div className="flex-1 pr-4">
                <h3 className="text-2xl font-bold text-stone-900 mb-1">
                    {reserveStage === 'intro' ? '티켓 예매' : 
                     reserveStage === 'form' ? (formStep === 2 ? '지인 선택' : '반가워요👋') :
                     reserveStage === 'countSelection' ? '몇 장을 예매할까요?' :
                     reserveStage === 'guestInfo' ? '일행을 알려주세요' :
                     reserveStage === 'confirm' ? '입력한 정보가 맞나요?' :
                     reserveStage === 'success' ? '거의 다 됐어요!' :
                     reserveStage === 'finalGuide' ? '입금을 완료하셨나요?' :
                     reserveStage === 'duplicateError' ? '안내사항' :
                     reserveStage === 'lookup' ? '예매 조회' : 
                     reserveStage === 'checkLoading' ? '조회 중' : '티켓 현황'}
                </h3>
                <p className={`text-sm font-medium transition-colors duration-300 text-[#1A1A1A]/60`}>
                    {reserveStage === 'intro' ? '2026.02.14 SAT | 적옥춘 VOL.2' :
                     reserveStage === 'form' ? (formStep === 2 ? '멤버를 선택해주세요.' : '입금 확인을 위해 정보를 알려주세요.') :
                     reserveStage === 'countSelection' ? '최대 5매까지 가능해요' :
                     reserveStage === 'guestInfo' ? '공연 당일 확인을 위해 필요해요' :
                     reserveStage === 'confirm' ? '마지막으로 한 번 더 확인해 주세요.' :
                     reserveStage === 'success' ? '아래 계좌로 입금하면 예매가 끝나요.' :
                     reserveStage === 'finalGuide' ? '반드시 아래 내용을 확인해주세요.' :
                     reserveStage === 'duplicateError' ? '반드시 아래 내용을 확인해주세요.' :
                     reserveStage === 'lookup' ? '신청하신 성함과 연락처를 입력해주세요.' :
                     reserveStage === 'checkLoading' ? '입금 내역을 대조하고 있습니다.' :
                     (reserveStage === 'result' && lookupResult?.status === 'notFound') ? '조회 결과 정보 없음.' :
                     (reserveStage === 'result' && lookupResult?.status === 'pending') ? '현재 확인중 입니다.' :
                     '본 화면을 캡쳐해 주세요.'}
                </p>
            </div>
            
            {(reserveStage === 'form' || reserveStage === 'countSelection' || reserveStage === 'guestInfo' || reserveStage === 'lookup' || reserveStage === 'result') && (
                <button 
                  onClick={handleBack}
                  className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors shrink-0"
                >
                  <ArrowLeft className="w-5 h-5 text-stone-800" />
                </button>
            )}
          </div>

          {/* Intro Screen */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'intro' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             
             {/* Ticket Visual */}
             <div className="flex-1 flex items-center justify-center w-full">
                <div className="animate-float-slow">
                    <img 
                        src="https://i.postimg.cc/tTKMPmJ2/Gemini-Generated-Image-g0sjmqg0sjmqg0sj-removebg-preview.png"
                        alt="Ticket Visual"
                        onClick={handleStartTicket}
                        className={`
                            w-full max-w-[220px] md:max-w-[280px] max-h-[220px] object-contain drop-shadow-lg cursor-pointer
                            transition-all duration-300 ease-out select-none
                            ${isTearing ? 'scale-95 opacity-90' : 'hover:scale-105'}
                        `}
                    />
                </div>
             </div>

             {/* Action Buttons */}
             <div className="mt-8 w-full space-y-3">
                <button 
                    onClick={() => setReserveStage('lookup')}
                    className="w-full py-4 bg-[#F7F5F0]/80 hover:bg-[#F0EBE0] backdrop-blur-md text-stone-900 border border-[#E8E6df] text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
                >
                    이미 예매하셨나요?
                </button>
                <button 
                    onClick={handleStartTicket}
                    className="w-full py-4 bg-stone-900 text-[#F7F5F0] text-sm font-bold rounded-xl hover:bg-stone-800 transition-all flex items-center justify-center gap-2 shadow-lg active:scale-[0.98]"
                >
                    티켓 예매 시작하기
                </button>
             </div>

          </div>

          {/* Form Screen (Slide Transition) */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'form' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none translate-x-10'}`}>
             <div className="relative overflow-hidden flex-1 w-full h-full flex flex-col">
                <div 
                    className="flex w-[200%] h-full transition-transform duration-500 ease-in-out"
                    style={{ transform: `translateX(${formStep >= 2 ? '-50%' : '0%'})` }}
                >
                    {/* Slide 1: Inputs - Added shrink-0 to prevent flex shrinking issues */}
                    <div className="w-1/2 px-1 flex flex-col h-full overflow-y-auto custom-scrollbar shrink-0">
                         <div className="flex flex-col gap-8 flex-1">
                            {/* 1. Name Input */}
                            {formStep === 0 && (
                                <div 
                                    className="animate-fade-in-up"
                                >
                                    <label className="text-sm font-bold text-stone-900 flex items-center gap-2 mb-2">
                                        입금자 성함 (실명)
                                    </label>
                                    <input 
                                        ref={nameInputRef}
                                        type="text" 
                                        placeholder="예: 홍길동" 
                                        value={formData.name} 
                                        onChange={(e) => handleInputChange('name', e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && isNameValid) handleNameSubmit();
                                        }}
                                        enterKeyHint="next"
                                        className={`w-full bg-transparent border-b-2 ${formData.name && !isNameValid ? 'border-red-400' : (formStep > 0 ? 'border-stone-200' : 'border-stone-900')} py-4 text-2xl font-bold text-stone-900 focus:outline-none focus:border-stone-900 transition-all placeholder-stone-300 rounded-none`} 
                                    />
                                    {formData.name && !isNameValid && (
                                        <p className="text-xs text-red-500 font-medium pl-1 mt-2">한글 성함만 입력 가능합니다</p>
                                    )}
                                </div>
                            )}

                            {/* 2. Phone Input (Updated for Fixed 010 and Continuous Bottom Border) */}
                            {formStep === 1 && (
                                <div 
                                    className="animate-fade-in-up"
                                >
                                    <label className="text-sm font-bold text-stone-900 flex items-center gap-2 mb-2">
                                        연락처
                                    </label>
                                    <div className="flex items-center gap-2 border-b-2 border-stone-900">
                                        <span className="text-2xl md:text-3xl font-bold text-stone-900 tracking-wider py-4 pl-1">010</span>
                                        <span className="text-2xl md:text-3xl font-bold text-stone-900 py-4">-</span>
                                        <input 
                                            ref={phoneInputRef}
                                            type="tel" 
                                            maxLength={9} 
                                            placeholder="1234-5678" 
                                            // Extract suffix (remove 010-)
                                            value={formData.phone.startsWith('010-') ? formData.phone.slice(4) : ''} 
                                            onChange={(e) => {
                                                const formattedSuffix = formatPhoneSuffix(e.target.value);
                                                handleInputChange('phone', `010-${formattedSuffix}`);
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && isPhoneValid) handlePhoneSubmit();
                                            }}
                                            enterKeyHint="done"
                                            className="flex-1 min-w-0 bg-transparent py-4 text-2xl md:text-3xl font-bold text-stone-900 tracking-wider focus:outline-none placeholder-stone-300 rounded-none pl-1" 
                                        />
                                    </div>
                                </div>
                            )}
                         </div>
                         
                         {/* Next Button for Slide 1 - Name & Phone Steps */}
                         {formStep <= 1 && (
                            <div className="mt-8 w-full bg-white/95 pt-4">
                                <button 
                                    disabled={(formStep === 0 ? !isNameValid : !isPhoneValid) || isSubmitting} 
                                    onClick={() => formStep === 0 ? setFormStep(1) : setFormStep(2)} 
                                    className={`w-full py-4 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg ${((formStep === 0 ? isNameValid : isPhoneValid) && !isSubmitting) ? 'bg-stone-900 text-[#F7F5F0] hover:bg-stone-800 active:scale-[0.98]' : 'bg-stone-200 text-stone-400 cursor-not-allowed'}`}
                                >
                                다음단계
                                </button>
                            </div>
                         )}
                    </div>

                    {/* Slide 2: Wheel Picker (Infinite Loop) - Added shrink-0 */}
                    <div className="w-1/2 px-1 flex flex-col h-full relative shrink-0">
                        <div className="flex-1 flex flex-col items-center justify-center w-full">
                            <h4 className="text-xl font-bold text-stone-900 mb-8">누구의 지인인가요?</h4>
                            
                            {/* Wheel Container */}
                            <div className="relative h-[250px] w-full max-w-[320px] overflow-hidden select-none">
                                {/* Middle Highlight Bar */}
                                <div className="absolute top-[100px] left-0 right-0 h-[50px] bg-stone-100/80 rounded-xl border border-stone-200 pointer-events-none z-0"></div>
                                
                                {/* Scrollable Area */}
                                <div 
                                    ref={wheelRef}
                                    onScroll={handleWheelScroll}
                                    className="h-full w-full overflow-y-auto snap-y snap-mandatory relative z-10 scrollbar-hide"
                                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                                >
                                    <div className="h-[100px]"></div> {/* Top Spacer */}
                                    {LOOP_MEMBERS.map((m, i) => (
                                        <div 
                                            key={`${m}-${i}`} 
                                            onClick={() => {
                                                if (wheelRef.current) {
                                                    // Map click to direct scroll position (smooth), logic will handle snapping if needed or just let it be
                                                    wheelRef.current.scrollTo({ top: i * 50, behavior: 'smooth' });
                                                    // State update happens on scroll end or scroll event
                                                }
                                            }}
                                            className={`h-[50px] flex items-center justify-center snap-center transition-all duration-300 cursor-pointer ${
                                                // Check modulo to highlight the correct member in all 5 duplicated sets
                                                (i % MEMBERS.length) === wheelIndex 
                                                ? 'font-black text-2xl text-stone-900 scale-100 opacity-100' 
                                                : 'font-medium text-stone-400 text-lg scale-95 opacity-40'
                                            }`}
                                        >
                                            {m}
                                        </div>
                                    ))}
                                    <div className="h-[100px]"></div> {/* Bottom Spacer */}
                                </div>
                                
                                {/* Gradients */}
                                <div className="absolute top-0 left-0 right-0 h-[80px] bg-gradient-to-b from-white to-transparent pointer-events-none z-20"></div>
                                <div className="absolute bottom-0 left-0 right-0 h-[80px] bg-gradient-to-t from-white to-transparent pointer-events-none z-20"></div>
                            </div>
                        </div>

                        {/* Next Button for Slide 2 */}
                        <div className="mt-8 w-full bg-white/95 pt-4">
                            <button 
                                disabled={!isFormValid || isSubmitting} 
                                onClick={handleGoToCount} 
                                className={`w-full py-4 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg ${isFormValid && !isSubmitting ? 'bg-stone-900 text-[#F7F5F0] hover:bg-stone-800 active:scale-[0.98]' : 'bg-stone-200 text-stone-400 cursor-not-allowed'}`}
                            >
                            다음단계
                            </button>
                        </div>
                    </div>
                </div>
             </div>
          </div>

          {/* Count Selection Screen (Intermediate Stage) */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'countSelection' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none translate-x-10'}`}>
             <div className="flex-1 flex flex-col gap-5 flex-1 justify-center">
                <div className="space-y-4 relative">
                    
                    {/* Max Count Warning Toast - Moved Above Label */}
                    <div className={`absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-stone-900 text-[#F7F5F0] text-xs font-bold px-3 py-1.5 rounded-full transition-all duration-300 z-20 ${showMaxCountWarning ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'}`}>
                        최대 5매까지 가능합니다
                    </div>

                    <label className="text-sm font-bold text-stone-500 flex items-center justify-center gap-2">예매 매수</label>
                    <div className="flex items-center justify-center gap-10 py-4 relative">
                        <button onClick={() => handleInputChange('count', Math.max(1, formData.count - 1))} className="text-4xl font-light text-stone-800 hover:opacity-50 transition-opacity w-12 h-12 flex items-center justify-center">-</button>
                        <span className="font-black text-stone-900 text-5xl">{formData.count}매</span>
                        <button 
                            onClick={() => {
                                if (formData.count < 5) {
                                    handleInputChange('count', formData.count + 1);
                                    setShowMaxCountWarning(false);
                                } else {
                                    setShowMaxCountWarning(true);
                                    setTimeout(() => setShowMaxCountWarning(false), 2000);
                                }
                            }} 
                            className="text-4xl font-light text-stone-800 hover:opacity-50 transition-opacity w-12 h-12 flex items-center justify-center"
                        >
                            +
                        </button>
                    </div>
                    <div className="text-center">
                         <p className="text-lg font-bold text-stone-500 mt-4">
                            총 결제 금액: {(formData.count * TICKET_PRICE).toLocaleString()}원
                         </p>
                    </div>
                </div>
             </div>
             <div className="mt-8 w-full">
                <button 
                    onClick={handleCountNext} 
                    className={`w-full py-4 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg bg-stone-900 text-[#F7F5F0] hover:bg-stone-800 active:scale-[0.98]`}
                >
                   {isSubmitting ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        formData.count > 1 ? <>다음단계</> : <>정보 확인하기 <ChevronRight className="w-4 h-4" /></>
                    )}
                </button>
             </div>
          </div>

          {/* Guest Info Input Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'guestInfo' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none translate-x-10'}`}>
             <div className="flex-1 flex flex-col overflow-y-auto custom-scrollbar">
                <div className="flex flex-col gap-6 py-2">
                    {guestNames.map((name, index) => (
                        <div key={index} className="space-y-2 animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                            <label className="text-sm font-bold text-stone-900">지인 {index + 1}</label>
                            <input 
                                type="text" 
                                placeholder="성함 (실명)"
                                value={name}
                                onChange={(e) => handleGuestNameChange(index, e.target.value)}
                                className={`w-full bg-transparent border-b-2 ${name && !/^[가-힣]+$/.test(name) ? 'border-red-400' : 'border-stone-200'} py-3 text-xl font-medium text-stone-900 focus:outline-none focus:border-stone-900 transition-all placeholder-stone-300 rounded-none`}
                            />
                        </div>
                    ))}
                </div>
             </div>
             <div className="mt-8 w-full pt-4">
                <button 
                    disabled={!isGuestInfoValid} 
                    onClick={handleGuestInfoSubmit} 
                    className={`w-full py-4 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg ${isGuestInfoValid ? 'bg-stone-900 text-[#F7F5F0] hover:bg-stone-800 active:scale-[0.98]' : 'bg-stone-200 text-stone-400 cursor-not-allowed'}`}
                >
                    정보 확인하기 <ChevronRight className="w-4 h-4" />
                </button>
             </div>
          </div>

          {/* Confirm Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'confirm' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col justify-center overflow-y-auto custom-scrollbar">
                <div className="text-center space-y-2 mb-8">
                    <p className="text-sm text-red-500 font-medium leading-relaxed">예매 확정 후에는 정보를 바꾸기 어려워요.</p>
                </div>
                <div className="bg-stone-50 backdrop-blur-md rounded-2xl p-6 space-y-4">
                    <div className="flex justify-between border-b border-stone-200 pb-2">
                        <span className="text-xs text-stone-500">성함</span>
                        <span className="text-sm font-bold text-stone-900">
                            {formData.count > 1 
                                ? `${formData.name} 외 ${formData.count - 1}명` 
                                : formData.name}
                        </span>
                    </div>
                    <div className="flex justify-between border-b border-stone-200 pb-2">
                        <span className="text-xs text-stone-500">연락처</span>
                        <span className="text-sm font-bold text-stone-900">{formData.phone}</span>
                    </div>
                    <div className="flex justify-between border-b border-stone-200 pb-2">
                        <span className="text-xs text-stone-500">지인</span>
                        <span className="text-sm font-bold text-stone-900">{formData.referral}</span>
                    </div>
                    <div className="flex justify-between border-b border-stone-200 pb-2">
                        <span className="text-xs text-stone-500">예매 수량</span>
                        <span className="text-sm font-bold text-stone-900">{formData.count}매</span>
                    </div>
                    <div className="flex justify-between pt-2">
                        <span className="text-xs text-stone-500">최종 결제 금액</span>
                        <span className="text-lg font-bold text-red-500">{ (formData.count * TICKET_PRICE).toLocaleString() }원</span>
                    </div>
                </div>
             </div>
             <div className="mt-8 w-full flex gap-3">
                <button 
                  onClick={() => !isSubmitting && setReserveStage('form')} 
                  disabled={isSubmitting}
                  className="flex-1 py-4 bg-stone-100 border border-stone-200 text-sm font-bold text-stone-900 rounded-xl active:scale-[0.98] transition-all disabled:opacity-50 hover:bg-stone-200"
                >
                  수정
                </button>
                <button 
                  onClick={handleFinalSubmit} 
                  disabled={isSubmitting} 
                  className={`flex-1 py-4 bg-stone-900 text-[#F7F5F0] text-sm font-bold rounded-xl flex items-center justify-center active:scale-[0.98] transition-all relative overflow-hidden shadow-lg hover:bg-stone-800 ${!isSubmitting ? 'gap-2' : ''}`}
                >
                    {isSubmitting ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      '확정'
                    )}
                </button>
             </div>
          </div>

          {/* Success Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'success' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col justify-center overflow-y-auto custom-scrollbar">
                <div className="flex flex-col items-center py-4">
                    <h2 className="text-2xl font-bold text-stone-900 mb-1">{(formData.count * TICKET_PRICE).toLocaleString()}원</h2>
                    <p className="text-sm text-stone-500 font-medium">1매 5,000원 × {formData.count}매</p>
                </div>
                <div className="w-full border-t border-stone-200 my-2"></div>
                <div className="flex flex-col items-center text-center py-5">
                    <p className="text-sm font-bold text-stone-900 mb-2">입금자명</p>
                    <p className="text-xl font-bold text-red-500 mb-2">'{formData.name}'</p>
                    <p className="text-sm font-bold text-stone-900 mb-2">(으)로 입금해주세요.</p>
                    <p className="text-[11px] text-stone-400 font-medium">* 이름이 다를 시 입금 확인이 지연될 수 있습니다.</p>
                </div>
                <div className="w-full border-t border-stone-200 my-2"></div>
                <div className="flex items-center justify-between py-4 px-2">
                    <div className="space-y-1">
                        <span className="bg-[#FAE100] text-[#3B1E1E] text-[10px] font-bold px-1.5 py-0.5 rounded inline-block">국민은행</span>
                        <p className="text-xl font-bold text-stone-900 tracking-tighter mt-1">21490204079748</p>
                        <p className="text-xs text-stone-500 font-medium">예금주: 안성준</p>
                    </div>
                    <button 
                        onClick={() => { 
                            navigator.clipboard.writeText("21490204079748"); 
                            setIsCopied(true);
                            // Set hasCopied to true and hide warning
                            setHasCopied(true);
                            setShowCopyWarning(false);
                            setTimeout(() => setIsCopied(false), 2000); 
                        }}
                        className="w-12 h-12 rounded-full bg-stone-100 backdrop-blur-md border border-stone-200 shadow-lg flex items-center justify-center hover:bg-stone-200 transition-all active:scale-95 group/copy"
                    >
                        {isCopied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5 text-stone-400 group-hover/copy:text-stone-600" />}
                    </button>
                </div>
             </div>
             <div className="mt-4 w-full">
                {showCopyWarning && (
                     <p className="text-center text-xs text-red-500 font-bold mb-2 animate-pulse">
                        계좌번호 복사버튼을 먼저 눌러주세요
                     </p>
                )}
                <button onClick={() => {
                    if (hasCopied) {
                        setReserveStage('finalGuide');
                    } else {
                        setShowCopyWarning(true);
                    }
                }} className="w-full py-4 bg-stone-900 text-[#F7F5F0] text-sm font-bold rounded-xl hover:bg-stone-800 transition-all shadow-lg active:scale-[0.98]">
                    입금 완료했어요
                </button>
             </div>
          </div>

          {/* Final Guide Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'finalGuide' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col justify-center items-center text-center overflow-y-auto custom-scrollbar">
                
                {/* Image Replaces Bank Box */}
                <div className="w-full flex justify-center mb-8">
                    <img 
                        src="https://i.postimg.cc/fTJ0pX42/Gemini-Generated-Image-65evuh65evuh65ev-removebg-preview.png"
                        alt="Confirmation"
                        className="w-40 h-40 object-contain drop-shadow-sm"
                    />
                </div>

                <div className="flex flex-col gap-5 w-full max-w-[280px]">
                    <div className="flex items-center gap-4 text-left">
                        <div className="w-8 h-8 rounded-full bg-stone-100 border border-stone-200 text-stone-900 flex items-center justify-center text-sm font-black shrink-0 shadow-sm">1</div>
                        <p className="text-base font-bold text-stone-900 break-keep">이미 예매하셨나요? 클릭</p>
                    </div>
                    <div className="flex items-center gap-4 text-left">
                        <div className="w-8 h-8 rounded-full bg-stone-100 border border-stone-200 text-stone-900 flex items-center justify-center text-sm font-black shrink-0 shadow-sm">2</div>
                        <p className="text-base font-bold text-stone-900 break-keep">관계자 이체 내역 승인</p>
                    </div>
                    <div className="flex items-center gap-4 text-left">
                        <div className="w-8 h-8 rounded-full bg-stone-100 border border-stone-200 text-stone-900 flex items-center justify-center text-sm font-black shrink-0 shadow-sm">3</div>
                        <p className="text-base font-bold text-stone-900 break-keep">모바일 티켓 발급</p>
                    </div>
                </div>

             </div>
             <div className="mt-8 w-full">
                <button onClick={() => setReserveStage('intro')} className="w-full py-4 bg-stone-900 text-[#F7F5F0] text-sm font-bold rounded-xl hover:bg-stone-800 transition-all shadow-lg active:scale-[0.98]">
                    내 티켓 발급하러 가기
                </button>
             </div>
          </div>

          {/* Duplicate Error Stage - UPDATED LAYOUT */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'duplicateError' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col items-center justify-center text-center overflow-y-auto custom-scrollbar">
                
                {/* Image */}
                <div className="w-full flex justify-center mb-8 shrink-0">
                    <img 
                        src="https://i.postimg.cc/wMtTfXtc/Gemini-Generated-Image-hzepojhzepojhzep-removebg-preview.png"
                        alt="Notice"
                        className="w-32 h-32 object-contain drop-shadow-sm"
                    />
                </div>

                {/* User Info */}
                <div className="w-full mb-8 space-y-2 shrink-0">
                     <p className="text-xs text-stone-400 font-medium mb-1">입력하신 정보</p>
                     <p className="text-lg font-bold text-stone-900">{formData.name} / {formData.phone} / {formData.count}매</p>
                </div>

                {/* Divider */}
                <div className="w-full border-t border-stone-200 mb-8 shrink-0"></div>

                {/* Error Message */}
                <div className="w-full shrink-0">
                    <p className="text-sm text-red-500 font-bold leading-relaxed whitespace-pre-wrap">
                        이미 입력된 정보입니다.<br/>
                        수정이 필요하다면<br/>
                        010-4237-9528 로 문자주세요.
                    </p>
                </div>

             </div>
             <div className="mt-8 w-full shrink-0">
                <button onClick={() => setReserveStage('intro')} className="w-full py-4 bg-stone-900 text-[#F7F5F0] text-sm font-bold rounded-xl hover:bg-stone-800 transition-all shadow-lg active:scale-[0.98]">
                    내 티켓 발급하러 가기
                </button>
             </div>
          </div>

          {/* Lookup Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'lookup' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none translate-x-10'}`}>
             <div className="flex-1 flex flex-col justify-center gap-6">
                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-stone-500">예매자 성함</label>
                        <input type="text" placeholder="홍길동" value={lookupData.name} onChange={(e) => setLookupData(prev => ({...prev, name: e.target.value}))} className={`w-full bg-stone-50 border rounded-xl px-4 py-4 text-sm text-stone-900 focus:outline-none placeholder-stone-400 ${lookupData.name && !isLookupNameValid ? 'border-red-400' : 'border-stone-200'}`} />
                        {lookupData.name && !isLookupNameValid && (
                             <p className="text-xs text-red-500 font-medium pl-1 mt-1">숫자 및 특수기호는 불가합니다</p>
                        )}
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-stone-500">연락처 8자리 (010 제외)</label>
                        <input type="tel" maxLength={8} placeholder="12345678" value={lookupData.phone} onChange={(e) => setLookupData(prev => ({...prev, phone: e.target.value.replace(/[^0-9]/g, '')}))} className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-4 text-sm text-stone-900 tracking-widest focus:outline-none placeholder-stone-400" />
                    </div>
                </div>
                <div className="bg-stone-50 rounded-xl p-4 flex gap-3">
                    <AlertCircle className="w-5 h-5 text-stone-400 shrink-0" />
                    <p className="text-[11px] text-stone-500 leading-relaxed">입금 확인은 수동으로 진행되며, 입금 후 최대 24시간이 소요될 수 있습니다.</p>
                </div>
             </div>
             <div className="mt-8 w-full">
                <button onClick={handleLookup} className="w-full py-4 bg-stone-900 text-[#F7F5F0] text-sm font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 hover:bg-stone-800 active:scale-[0.98]">
                    정보 확인하기 <ChevronRight className="w-4 h-4" />
                </button>
             </div>
          </div>

          {/* Loading Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'checkLoading' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col items-center justify-center gap-10">
                <div className="flex flex-col items-center gap-2">
                     <p className="text-[10px] text-[#1A1A1A]/60 font-bold tracking-[0.2em] uppercase">2026.02.14 SAT | 적옥춘 VOL.2</p>
                     <h3 className="text-2xl font-black text-stone-900">{lookupData.name} {lookupData.phone}</h3>
                </div>
                
                <div className="relative">
                    <Loader2 className="w-12 h-12 text-stone-900 animate-spin" />
                </div>

                <div className="bg-stone-100 px-6 py-3 rounded-full">
                    <p className="text-xs font-bold text-stone-500 animate-pulse">데이터를 검색 중입니다</p>
                </div>
             </div>
          </div>

          {/* Result Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'result' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col items-center justify-center gap-2 overflow-hidden">
                {lookupResult?.status === 'success' ? (
                    <div className="w-full h-full flex flex-col items-center justify-between py-2">
                        
                        {/* Header */}
                        <div className="space-y-1 text-center shrink-0">
                            <p className="text-[10px] font-bold tracking-[0.3em] text-stone-400 uppercase">Mobile Ticket</p>
                            <h3 className="text-2xl font-black text-stone-900">적옥춘 VOL.2</h3>
                        </div>

                        {/* Image Area - Flexible */}
                        <div className="flex-1 w-full flex items-center justify-center min-h-0 py-4">
                            <img 
                                src="https://i.postimg.cc/bNxns0z7/Gemini-Generated-Image-mkkkzcmkkkzcmkkk-removebg-preview.png"
                                alt="Ticket"
                                className="w-auto h-full max-h-[350px] object-contain drop-shadow-2xl"
                            />
                        </div>

                        {/* Bottom Info Area */}
                        <div className="w-full max-w-[280px] space-y-5 shrink-0">
                            {/* Status Text - Removed Badge */}
                             <div className="text-center">
                                <p className="text-stone-500 text-sm font-bold">직원에게 이 화면을 보여주세요</p>
                            </div>

                            {/* Divider - Simplified */}
                            <div className="w-full border-t-2 border-solid border-stone-200"></div>

                            {/* Details */}
                            <div className="space-y-2">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-stone-400 font-bold">예매자</span>
                                    <span className="text-stone-900 font-black text-lg">{lookupResult.name}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-stone-400 font-bold">연락처</span>
                                    <span className="text-stone-900 font-black text-lg">{lookupResult.phone}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-stone-400 font-bold">수량</span>
                                    <span className="text-stone-900 font-black text-lg">{lookupResult.count}매</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : lookupResult?.status === 'notFound' ? (
                    <div className="flex flex-col items-center gap-6 py-10 text-center">
                        <div className="w-48 h-48 flex items-center justify-center">
                            <img 
                                src="https://i.postimg.cc/0QbwnWY3/Gemini-Generated-Image-94x63x94x63x94x6-removebg-preview.png" 
                                alt="Not Found" 
                                className="w-full h-full object-contain" 
                            />
                        </div>
                        <div className="space-y-1">
                            <h4 className="text-xl font-bold text-stone-900">정보 없음</h4>
                            <p className="text-sm text-stone-500">입력 정보를 다시 확인해주세요.</p>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-6 py-10 text-center">
                        <div className="w-48 h-48 flex items-center justify-center">
                            <img 
                                src="https://i.postimg.cc/D0GbkSYg/Gemini-Generated-Image-fd2u5jfd2u5jfd2u-removebg-preview.png" 
                                alt="Pending Verification" 
                                className="w-full h-full object-contain" 
                            />
                        </div>
                        <div className="space-y-1">
                            <h4 className="text-xl font-bold text-stone-900">입금 확인 중입니다</h4>
                            <p className="text-sm text-stone-500">입금 내역을 확인하고 있습니다. <br/>조금만 더 기다려 주세요!</p>
                        </div>
                    </div>
                )}
             </div>
             <div className="mt-3 w-full shrink-0">
                <button onClick={() => setReserveStage('intro')} className="w-full py-4 bg-stone-900 text-[#F7F5F0] text-sm font-bold rounded-xl hover:bg-stone-800 transition-all shadow-lg active:scale-[0.98]">
                    닫기
                </button>
             </div>
          </div>
        </div>

        {/* Card 2: Combined Info & Location Hub - Height restored to prevent overlap */}
        <div id="location-card" className="order-2 md:order-1 group relative bg-white/90 backdrop-blur-md rounded-[40px] p-10 overflow-hidden transition-all duration-500 min-h-[640px] flex flex-col shadow-xl">
           
           {/* Stage 1: Info Details */}
           <div className={`absolute inset-0 top-0 p-10 flex flex-col transition-all duration-500 overflow-y-auto custom-scrollbar ${infoStage === 'info' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none -translate-x-10'}`}>
                {/* Header - Matches Reserve Card Style */}
                <div className="relative z-10 mb-4 flex justify-between items-start min-h-[48px] shrink-0">
                    <div className="flex-1 pr-4">
                        <h3 className="text-2xl font-bold text-stone-900 mb-1">공연 정보</h3>
                        <p className="text-sm font-medium text-[#1A1A1A]/60">밴드 공연 | 180분</p>
                    </div>
                </div>

                {/* Center Content */}
                <div className="flex-1 flex flex-col items-center justify-center w-full min-h-0">
                    {/* Poster Image */}
                    <div className="relative w-full flex items-center justify-center mb-6 mt-2">
                        <img 
                            src="https://i.postimg.cc/1zmJHPjF/Screenshot-20260120-154217-Gallery.jpg" 
                            alt="Performance Poster"
                            className="max-h-[200px] md:max-h-[260px] w-auto object-contain rounded-lg shadow-2xl"
                        />
                    </div>
                    
                    {/* Detail Table */}
                    <div className="w-full shrink-0 mb-4">
                        {/* Changed Header to match SET.3 style */}
                        <h4 className="text-stone-900 font-black text-lg block mb-2">관람 정보</h4>
                        {/* Updated content wrapper to match Band Members style */}
                        <div className="space-y-2 border-t border-stone-200 pt-3 text-sm text-[#1A1A1A]/60 font-medium leading-relaxed">
                            <div className="flex justify-between items-center">
                                <span className="shrink-0">제목</span>
                                <span className="text-right">赤玉春 VOL.2</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="shrink-0">장소</span>
                                <span className="text-right">펄스 라이브홀</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="shrink-0">날짜</span>
                                <span className="text-right">02.14 SAT</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="shrink-0">시간</span>
                                <span className="text-right">16:00 - 19:00</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Button - Go to Map */}
                <div className="mt-auto w-full shrink-0">
                    <button 
                        onClick={() => setInfoStage('map')}
                        className="w-full py-4 bg-stone-900 text-[#F7F5F0] text-sm font-bold rounded-xl hover:bg-stone-800 transition-all shadow-lg active:scale-[0.98]"
                    >
                        찾아오시는 길
                    </button>
                </div>
           </div>

           {/* Stage 2: Map View */}
           <div className={`absolute inset-0 top-0 p-10 flex flex-col h-full w-full transition-all duration-500 ease-in-out ${infoStage === 'map' ? 'opacity-100 translate-x-0 z-10' : (infoStage === 'info' ? 'opacity-0 translate-x-10 pointer-events-none' : 'opacity-0 -translate-x-10 pointer-events-none')}`}>
              <div className="flex items-center justify-between mb-4 shrink-0">
                  <h3 className="text-xl font-bold text-stone-900">찾아오시는 길</h3>
                  <button 
                      onClick={() => setInfoStage('info')}
                      className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors shrink-0"
                  >
                      <ArrowLeft className="w-5 h-5 text-stone-800" />
                  </button>
              </div>
              
              <div className="relative z-10 shrink-0 flex flex-col gap-4">
                <div>
                    <p className="text-base font-bold text-stone-900 flex items-center gap-2">
                        <span>📍</span> 서울 서초구 주흥길 12, B1
                    </p>
                    <p className="text-sm text-stone-500 font-medium pl-7 mt-0.5">
                        (펄스 라이브홀)
                    </p>
                </div>
                <div>
                    <p className="text-base font-bold text-stone-900 flex items-center gap-2">
                        <span>🚇</span> 9호선 신논현역 1번 출구 도보 350m
                    </p>
                    <p className="text-sm text-stone-500 font-medium pl-7 mt-0.5">
                        (반포동 741, 교보타워 사거리 인근)
                    </p>
                </div>
              </div>
              <div className="flex-1 w-full mt-6 mb-6 rounded-3xl overflow-hidden relative bg-stone-50 shadow-inner min-h-[200px]">
                 <iframe width="100%" height="100%" frameBorder="0" title="Location Map" scrolling="no" src="https://maps.google.com/maps?q=서울특별시+서초구+주흥길+12&hl=ko&z=16&output=embed" className="w-full h-full opacity-70 transition-all duration-500" />
              </div>
              <div className="w-full shrink-0">
                  <button 
                      onClick={() => setInfoStage('parking')}
                      className="w-full py-4 bg-stone-900 text-[#F7F5F0] text-sm font-bold rounded-xl hover:bg-stone-800 transition-all flex items-center justify-center gap-2 shadow-lg active:scale-[0.98]"
                  >
                      주차 위치 확인하기
                  </button>
              </div>
          </div>

          {/* Stage 3: Parking View */}
          <div className={`absolute inset-0 top-0 p-10 flex flex-col h-full w-full transition-all duration-500 ease-in-out ${infoStage === 'parking' ? 'opacity-100 translate-x-0 z-10' : 'opacity-0 translate-x-10 pointer-events-none'}`}>
              <div className="flex items-center justify-between mb-6 shrink-0">
                  <h3 className="text-xl font-bold text-stone-900">공영 주차장 안내</h3>
                  <button 
                      onClick={() => setInfoStage('map')}
                      className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors shrink-0"
                  >
                      <ArrowLeft className="w-5 h-5 text-stone-800" />
                  </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4">
                   {/* Parking Item 1 */}
                   <div className="bg-stone-50 rounded-2xl p-5">
                       <h4 className="font-bold text-stone-900 text-lg mb-1">1. 언구비 공영 주차장</h4>
                       <p className="text-xs text-red-500 font-bold mb-3">공연장과 20M 거리</p>
                       <div className="space-y-1 text-sm text-stone-700">
                          <p>강남대로83길 55</p>
                          <div className="flex gap-3 font-medium text-stone-500 mt-2 text-xs">
                              <span>60분 2,000원</span>
                              <div className="w-px h-3 bg-stone-300"></div>
                              <span>120분 4,000원</span>
                          </div>
                       </div>
                   </div>

                   {/* Parking Item 2 */}
                   <div className="bg-stone-50 rounded-2xl p-5">
                       <h4 className="font-bold text-stone-900 text-lg mb-1">2. 방음언덕형 공영 주차장</h4>
                       <p className="text-xs text-red-500 font-bold mb-3">공연장과 150M 거리</p>
                       <div className="space-y-1 text-sm text-stone-700">
                          <p>주흥3길 34</p>
                          <div className="flex gap-3 font-medium text-stone-500 mt-2 text-xs">
                              <span>60분 2,000원</span>
                              <div className="w-px h-3 bg-stone-300"></div>
                              <span>120분 4,000원</span>
                          </div>
                       </div>
                   </div>
              </div>
              
              <div className="mt-6 w-full shrink-0">
                   <button onClick={() => setInfoStage('info')} className="w-full py-4 bg-stone-900 text-[#F7F5F0] text-sm font-bold rounded-xl hover:bg-stone-800 transition-all shadow-lg active:scale-[0.98]">
                      돌아가기
                   </button>
              </div>
          </div>
        </div>

        {/* Members Card - UPDATED ANIMATION */}
        <div id="members-card" className="order-4 md:order-4 group relative bg-white/90 backdrop-blur-md rounded-[40px] p-10 overflow-hidden transition-all duration-500 min-h-[500px] flex flex-col shadow-xl">
          <div className="relative z-10 mb-8">
            {/* CHANGED: text-xl -> text-2xl */}
            <h3 className="text-2xl font-bold text-stone-900 mb-6">밴드 구성원</h3>
            <div className="space-y-2 text-sm text-[#1A1A1A]/60 font-medium leading-relaxed">
              <div className="flex items-start">
                  <span className="shrink-0">보컬 -&nbsp;</span>
                  <span>강정은,고예은,공지윤,김선우,이정대,이혁준,최영훈</span>
              </div>
              <p>드럼 - 박이다,안성준,윤태훈,한지성</p>
              <p>기타 - 류보현,안성준,안소희</p>
              <p>건반 - 안소희,이주영</p>
              <p>베이스 - 강정구,이서린</p>
            </div>
          </div>
        </div>

        {/* Playlist Card - UPDATED COLOR & ANIMATION */}
        <div id="playlist-card" className="order-5 md:order-5 group relative bg-white/90 backdrop-blur-md rounded-[40px] p-10 overflow-hidden transition-all duration-500 min-h-[500px] flex flex-col shadow-xl">
          <div className="relative z-10 w-full mb-10">
            {/* CHANGED: text-xl -> text-2xl */}
            <h3 className="text-2xl font-bold text-stone-900 mb-8">플레이 리스트</h3>
            <div className="flex flex-col gap-8 text-sm text-[#1A1A1A]/60 font-medium leading-relaxed">
              <div>
                <span className="text-stone-900 font-black text-lg block mb-2">SET.1</span>
                <p>등대</p>
                <p>FIND ME!</p>
              </div>
              <div>
                <span className="text-stone-900 font-black text-lg block mb-2">SET.2</span>
                <p>Boulevard of broken dreams</p>
                <p>Valerie</p>
                <p>Don't look back in anger</p>
                <p>타잔</p>
              </div>
              <div>
                <span className="text-stone-900 font-black text-lg block mb-2">SET.3</span>
                <p>시퍼런 봄</p>
                <p>꽃에 망령</p>
                <p>계속 웃을 순 없어!</p>
                <p>숙명</p>
              </div>
              <div>
                <span className="text-stone-900 font-black text-lg block mb-2">SET.4</span>
                <p>불꽃놀이</p>
                <p>ㅈㅣㅂ</p>
                <p>Drowning</p>
                <p>항해</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Features;