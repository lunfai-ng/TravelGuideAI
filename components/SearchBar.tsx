
import React, { useState } from 'react';
import { TripType, UserProfile, TripDuration } from '../types';

interface SearchBarProps {
  onSearch: (destination: string, profile: UserProfile) => void;
  isLoading: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, isLoading }) => {
  const [destination, setDestination] = useState('');
  const [origin, setOrigin] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('男');
  const [tripType, setTripType] = useState<TripType>('SOLO');
  const [duration, setDuration] = useState<TripDuration>('1');
  const [additionalInfo, setAdditionalInfo] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (destination.trim() && origin.trim() && age) {
      onSearch(destination, {
        origin,
        age,
        gender,
        tripType,
        duration,
        additionalInfo
      });
    }
  };

  // Generate duration options
  const renderDurationOptions = () => {
    const options = [
      <option key="0.5" value="0.5">半日遊 (約4小時)</option>
    ];
    
    for (let i = 1; i <= 30; i++) {
      options.push(
        <option key={i} value={i.toString()}>
          {i}日遊 {i >= 2 ? '(含住宿)' : '(全天)'}
        </option>
      );
    }
    
    options.push(<option key="30+" value="30+">30日以上 (深度漫遊)</option>);
    return options;
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-5xl mx-auto mb-12 relative z-10">
      <div className="bg-white/95 backdrop-blur-md p-8 md:p-10 rounded-[2rem] shadow-2xl ring-1 ring-slate-900/5 border border-white/50">
        <h2 className="text-3xl font-bold text-slate-800 mb-8 text-center tracking-tight">規劃您的專屬行程</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Destination */}
          <div className="col-span-1 md:col-span-2">
            <label className="block text-xl font-bold text-slate-700 mb-3">你想去哪裡玩？</label>
            <input
              type="text"
              required
              className="w-full px-6 py-5 text-2xl text-slate-900 placeholder-slate-400 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-blue-500 focus:ring-0 focus:outline-none transition-colors shadow-inner"
              placeholder="例如: 台北101, 日月潭, 京都清水寺..."
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {/* Origin */}
          <div>
             <label className="block text-xl font-bold text-slate-700 mb-3">出發地點</label>
            <input
              type="text"
              required
              className="w-full px-6 py-4 text-xl text-slate-900 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-blue-500 focus:outline-none shadow-sm"
              placeholder="例如: 台中火車站"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              disabled={isLoading}
            />
          </div>

           {/* Trip Type */}
           <div>
            <label className="block text-xl font-bold text-slate-700 mb-3">出遊性質</label>
            <div className="relative">
              <select
                value={tripType}
                onChange={(e) => setTripType(e.target.value as TripType)}
                disabled={isLoading}
                className="w-full px-6 py-4 text-xl text-slate-900 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-blue-500 focus:outline-none appearance-none cursor-pointer shadow-sm"
              >
                <option value="SOLO">個人獨旅</option>
                <option value="COUPLE">情侶約會</option>
                <option value="FAMILY">家庭旅遊 (親子/長輩)</option>
                <option value="SMALL_GROUP">5人(含)以下團體</option>
                <option value="LARGE_GROUP">6-9人團體</option>
                <option value="GROUP_10_20">10-20人中型團體</option>
                <option value="GROUP_20_PLUS">20人以上大型團體</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-600">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>

          {/* Duration (Updated) */}
          <div>
            <label className="block text-xl font-bold text-slate-700 mb-3">預計旅遊天數</label>
            <div className="relative">
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value as TripDuration)}
                disabled={isLoading}
                className="w-full px-6 py-4 text-xl text-slate-900 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-blue-500 focus:outline-none appearance-none cursor-pointer shadow-sm"
              >
                {renderDurationOptions()}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-600">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>

          {/* Age */}
          <div>
            <label className="block text-xl font-bold text-slate-700 mb-3">年齡</label>
            <input
              type="number"
              required
              min="1"
              max="120"
              className="w-full px-6 py-4 text-xl text-slate-900 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-blue-500 focus:outline-none shadow-sm"
              placeholder="您的年齡"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {/* Gender */}
          <div className="col-span-1 md:col-span-2">
            <label className="block text-xl font-bold text-slate-700 mb-3">性別</label>
            <div className="flex space-x-4 h-[64px]">
              <button
                type="button"
                onClick={() => setGender('男')}
                className={`flex-1 rounded-2xl font-bold text-xl border-2 transition-all shadow-sm ${gender === '男' ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-md' : 'border-slate-200 text-slate-500 hover:bg-slate-100'}`}
              >
                男
              </button>
              <button
                type="button"
                onClick={() => setGender('女')}
                className={`flex-1 rounded-2xl font-bold text-xl border-2 transition-all shadow-sm ${gender === '女' ? 'border-pink-500 bg-pink-50 text-pink-700 shadow-md' : 'border-slate-200 text-slate-500 hover:bg-slate-100'}`}
              >
                女
              </button>
               <button
                type="button"
                onClick={() => setGender('其他')}
                className={`flex-1 rounded-2xl font-bold text-xl border-2 transition-all shadow-sm ${gender === '其他' ? 'border-purple-500 bg-purple-50 text-purple-700 shadow-md' : 'border-slate-200 text-slate-500 hover:bg-slate-100'}`}
              >
                其他
              </button>
            </div>
          </div>

          {/* Additional Info (New) */}
          <div className="col-span-1 md:col-span-2">
            <label className="block text-xl font-bold text-slate-700 mb-3">
              補充說明 (選填)
              <span className="text-base text-slate-400 font-normal ml-2">對行程有什麼特別要求？如: 無障礙設施、素食、預算限制...</span>
            </label>
            <textarea
              className="w-full px-6 py-4 text-xl text-slate-900 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-blue-500 focus:outline-none shadow-inner min-h-[120px]"
              placeholder="請輸入您的其他需求..."
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              disabled={isLoading}
            />
          </div>

        </div>

        <button
          type="submit"
          disabled={isLoading || !destination.trim() || !origin.trim() || !age}
          className={`w-full py-6 text-2xl text-white font-bold rounded-2xl transition-all duration-200 shadow-xl
            ${isLoading 
              ? 'bg-slate-400 cursor-not-allowed' 
              : 'bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 hover:scale-[1.01] active:scale-[0.99]'}`}
        >
          {isLoading ? (
            <div className="flex items-center justify-center space-x-4">
              <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>AI 正在規劃您的專屬行程...</span>
            </div>
          ) : (
            '開始規劃行程'
          )}
        </button>
      </div>
    </form>
  );
};

export default SearchBar;
