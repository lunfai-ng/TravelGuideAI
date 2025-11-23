import React, { useState } from 'react';
import SearchBar from './components/SearchBar';
import ResultCard from './components/ResultCard';
import { fetchTravelInfo } from './services/geminiService';
import { LoadingState, TravelResult, UserProfile, FontSize } from './types';

const App: React.FC = () => {
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [result, setResult] = useState<TravelResult | null>(null);
  const [currentDestination, setCurrentDestination] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [fontSize, setFontSize] = useState<FontSize>('large');

  const handleSearch = async (destination: string, profile: UserProfile) => {
    setLoadingState(LoadingState.LOADING);
    setCurrentDestination(destination);
    setResult(null);
    setErrorMsg('');

    try {
      const data = await fetchTravelInfo(destination, profile);
      setResult(data);
      setLoadingState(LoadingState.SUCCESS);
    } catch (error) {
      console.error(error);
      setErrorMsg('抱歉，查詢時發生錯誤，請稍後再試。');
      setLoadingState(LoadingState.ERROR);
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-slate-50 font-sans">
      {/* Font Size Controls - Fixed Top Right */}
      <div className="fixed top-4 right-4 z-50 bg-white/90 backdrop-blur-md p-2 rounded-2xl shadow-lg border border-slate-200 flex items-center gap-2">
        <span className="text-slate-500 text-sm font-bold ml-2 mr-1">字體大小</span>
        <button 
          onClick={() => setFontSize('normal')}
          className={`px-3 py-1 rounded-xl font-bold transition-all ${fontSize === 'normal' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          title="標準字體"
        >
          A
        </button>
        <button 
          onClick={() => setFontSize('large')}
          className={`px-3 py-1 rounded-xl font-bold text-lg transition-all ${fontSize === 'large' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          title="大字體"
        >
          A+
        </button>
        <button 
          onClick={() => setFontSize('extra')}
          className={`px-3 py-1 rounded-xl font-bold text-xl transition-all ${fontSize === 'extra' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          title="特大字體"
        >
          A++
        </button>
      </div>

      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-blue-600 via-blue-500 to-slate-50 overflow-hidden z-0">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/20 mix-blend-overlay filter blur-3xl opacity-50 animate-blob"></div>
        <div className="absolute top-20 right-10 w-72 h-72 rounded-full bg-teal-400/30 mix-blend-overlay filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
      </div>

      <main className="flex-grow container mx-auto px-4 pt-20 pb-12 relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6 tracking-tight drop-shadow-lg">
            TravelGuide AI
          </h1>
          <p className="text-blue-50 text-xl md:text-2xl font-medium max-w-3xl mx-auto leading-relaxed">
            輸入您的個人條件，為您量身打造最佳交通方案與遊玩攻略。
          </p>
        </div>

        <SearchBar onSearch={handleSearch} isLoading={loadingState === LoadingState.LOADING} />

        <div className="mt-8 transition-all duration-500">
          {loadingState === LoadingState.LOADING && (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
               <div className="w-20 h-20 border-8 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-6"></div>
               <p className="text-2xl font-semibold animate-pulse text-blue-800">正在分析您的需求並搜尋最新資訊...</p>
            </div>
          )}

          {loadingState === LoadingState.ERROR && (
             <div className="max-w-3xl mx-auto bg-red-50 border-l-8 border-red-500 p-6 rounded-r-xl shadow-md">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-8 w-8 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-xl text-red-700 font-bold">{errorMsg}</p>
                </div>
              </div>
            </div>
          )}

          {loadingState === LoadingState.SUCCESS && result && (
            <ResultCard data={result} title={currentDestination} fontSize={fontSize} />
          )}
          
          {loadingState === LoadingState.IDLE && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto mt-16 opacity-90">
                <div className="bg-white p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-shadow border border-slate-100 flex flex-col items-center text-center group">
                    <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6 text-blue-600 group-hover:scale-110 transition-transform">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                        </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-3">客製化交通</h3>
                    <p className="text-lg text-slate-500 leading-relaxed">
                      根據您的出發地與人數，<br/>提供最合適的移動建議。
                    </p>
                </div>
                <div className="bg-white p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-shadow border border-slate-100 flex flex-col items-center text-center group">
                    <div className="w-16 h-16 bg-teal-100 rounded-2xl flex items-center justify-center mb-6 text-teal-600 group-hover:scale-110 transition-transform">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-3">適齡遊玩建議</h3>
                    <p className="text-lg text-slate-500 leading-relaxed">
                      針對年齡與出遊夥伴，<br/>推薦最適合的行程亮點。
                    </p>
                </div>
                <div className="bg-white p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-shadow border border-slate-100 flex flex-col items-center text-center group">
                    <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mb-6 text-amber-600 group-hover:scale-110 transition-transform">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-3">重點注意事項</h3>
                    <p className="text-lg text-slate-500 leading-relaxed">
                      門票、季節、禁忌，<br/>即時掌握重要資訊。
                    </p>
                </div>
            </div>
          )}
        </div>
      </main>

      <footer className="w-full py-8 text-center text-slate-400 text-base relative z-10">
        <p>&copy; {new Date().getFullYear()} TravelGuide AI. Powered by Google Gemini.</p>
      </footer>
    </div>
  );
};

export default App;