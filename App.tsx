
import React, { useState, useEffect, useMemo } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";

// --- PHẦN 1: CẤU TRÚC DỮ LIỆU ---

// kiểu dữ liệu cho một từ vựng
interface WordEntry {
  id: string;
  jrai: string;
  viet: string;
}

// các mục chính trong ứng dụng
enum AppTab {
  SEARCH = 'SEARCH',
  LEARN = 'LEARN',
  MANAGE = 'MANAGE'
}

// hướng câu hỏi đố vui
enum QuizDirection {
  JRAI_TO_VIET,
  VIET_TO_JRAI
}

// --- PHẦN 2: DỮ LIỆU TỪ ĐIỂN MẪU ---
const INITIAL_DATA: Record<string, WordEntry> = {
  'ama': { id: 'ama', jrai: 'Ama', viet: 'Bố' },
  'amĭ': { id: 'amĭ', jrai: 'Amĭ', viet: 'Mẹ' },
  'adơi': { id: 'adơi', jrai: 'Adơi', viet: 'Em' },
  'amai': { id: 'amai', jrai: 'Amai', viet: 'Chị' },
  'ayong': { id: 'ayong', jrai: 'Ayong', viet: 'Anh' },
  'ia': { id: 'ia', jrai: 'Ia', viet: 'Nước' },
  'apui': { id: 'apui', jrai: 'Apui', viet: 'Lửa' },
  'sang': { id: 'sang', jrai: 'Sang', viet: 'Nhà' },
  'plơi': { id: 'plơi', jrai: 'Plơi', viet: 'Làng' },
  'hma': { id: 'hma', jrai: 'Hma', viet: 'Nương rẫy' }
};

// --- PHẦN 3: XỬ LÝ ÂM THANH BẰNG AI GEMINI ---

// hàm giải mã dữ liệu âm thanh từ ai gửi về
function decode(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// hàm biến mảng byte thành âm thanh mà loa phát được
async function playAudio(data: Uint8Array) {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const dataInt16 = new Int16Array(data.buffer);
  const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < dataInt16.length; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start();
}

// hàm yêu cầu ai phát âm từ vựng
async function speak(text: string, isJrai: boolean) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = isJrai 
      ? `hãy phát âm từ tiếng jrai này thật rõ ràng: "${text}"`
      : `hãy phát âm từ tiếng việt này: "${text}"`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: isJrai ? 'Kore' : 'Puck' }
          }
        }
      }
    });

    const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (audioBase64) {
      const audioBytes = decode(audioBase64);
      await playAudio(audioBytes);
    }
  } catch (err) {
    console.error("lỗi âm thanh:", err);
    alert(isJrai ? "đang kết nối âm thanh tiếng jrai..." : "lỗi phát âm tiếng việt");
  }
}

// --- PHẦN 4: THÀNH PHẦN HIỂN THỊ THẺ TỪ ---
const WordCard: React.FC<{ word: WordEntry }> = ({ word }) => (
  <div className="bg-white p-5 rounded-2xl mb-4 shadow-sm border-l-4 border-orange-500 flex justify-between items-center group animate-in">
    <div>
      <div className="flex items-center gap-3">
        <h3 className="text-xl font-bold text-orange-900">{word.jrai}</h3>
        {/* nút loa bấm để nghe tiếng jrai */}
        <button onClick={() => speak(word.jrai, true)} className="p-2 bg-orange-50 rounded-full hover:bg-orange-100 text-orange-600 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.983 5.983 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.984 3.984 0 00-1.172-2.828a1 1 0 010-1.415z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      <div className="flex items-center gap-2 mt-1">
        <p className="text-gray-600 font-medium">{word.viet}</p>
        {/* nút loa nhỏ để nghe tiếng việt */}
        <button onClick={() => speak(word.viet, false)} className="p-1 text-gray-400 hover:text-orange-400">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  </div>
);

// --- PHẦN 5: GIAO DIỆN CHÍNH ---
const App: React.FC = () => {
  // các biến quản lý trạng thái ứng dụng
  const [dictionary, setDictionary] = useState<Record<string, WordEntry>>({});
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.SEARCH);
  const [searchQuery, setSearchQuery] = useState('');
  const [randomList, setRandomList] = useState<WordEntry[]>([]);
  const [quizMode, setQuizMode] = useState(false);
  const [quizWord, setQuizWord] = useState<WordEntry | null>(null);
  const [quizDir, setQuizDir] = useState(QuizDirection.JRAI_TO_VIET);
  const [answer, setAnswer] = useState('');
  const [msg, setMsg] = useState('');

  // khi mở ứng dụng, nạp dữ liệu từ máy lên
  useEffect(() => {
    const saved = localStorage.getItem('jrai_dict_v3');
    if (saved) {
      try { setDictionary(JSON.parse(saved)); } catch { setDictionary(INITIAL_DATA); }
    } else {
      setDictionary(INITIAL_DATA);
    }
  }, []);

  // khi từ điển thay đổi, lưu lại vào bộ nhớ trình duyệt
  useEffect(() => {
    if (Object.keys(dictionary).length > 0) {
      localStorage.setItem('jrai_dict_v3', JSON.stringify(dictionary));
    }
  }, [dictionary]);

  // hàm lọc từ vựng khi gõ tìm kiếm
  const results = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return [];
    return Object.values(dictionary).filter(w => 
      w.jrai.toLowerCase().includes(q) || w.viet.toLowerCase().includes(q)
    );
  }, [searchQuery, dictionary]);

  // lấy bộ từ ngẫu nhiên để học
  const pickWords = () => {
    const arr = Object.values(dictionary);
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    setRandomList(shuffled.slice(0, 5));
    setQuizMode(false);
  };

  // bắt đầu một câu hỏi đố
  const startQuiz = () => {
    if (randomList.length === 0) return;
    const picked = randomList[Math.floor(Math.random() * randomList.length)];
    setQuizWord(picked);
    setQuizDir(Math.random() > 0.5 ? QuizDirection.JRAI_TO_VIET : QuizDirection.VIET_TO_JRAI);
    setAnswer('');
    setMsg('');
    setQuizMode(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 min-h-screen">
      <header className="bg-gradient-to-r from-orange-800 to-orange-600 text-white p-8 rounded-3xl shadow-xl text-center mb-8">
        <h1 className="text-3xl font-black uppercase tracking-tight">TRA TỪ JRAI - VIỆT PRO</h1>
        <p className="text-orange-100 font-light italic text-sm mt-1">phát triển bởi cộng đồng bảo tồn ngôn ngữ</p>
        <div className="mt-4 inline-block bg-white/20 px-4 py-1 rounded-full text-[10px] font-bold uppercase">
          hệ thống có {Object.keys(dictionary).length} từ vựng
        </div>
      </header>

      {/* thanh chọn các mục */}
      <nav className="flex bg-white p-1 rounded-2xl shadow-sm mb-6">
        {[
          { id: AppTab.SEARCH, label: 'TRA CỨU', icon: '🔍' },
          { id: AppTab.LEARN, label: 'HỌC TẬP', icon: '💡' },
          { id: AppTab.MANAGE, label: 'QUẢN LÝ', icon: '⚙️' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as AppTab)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${
              activeTab === tab.id ? 'bg-orange-600 text-white shadow-md' : 'text-gray-400 hover:bg-orange-50'
            }`}
          >
            <span className="text-lg">{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </nav>

      <main>
        {/* giao diện tra cứu */}
        {activeTab === AppTab.SEARCH && (
          <div className="animate-in">
            <input 
              type="text" 
              placeholder="nhập từ jrai hoặc tiếng việt cần tìm..."
              className="w-full p-5 rounded-2xl border-2 border-orange-100 focus:border-orange-500 outline-none text-lg mb-6 shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery ? (
              <div className="space-y-2">
                {results.length > 0 ? results.map(w => <WordCard key={w.id} word={w} />) : <p className="text-center text-gray-400 italic py-10">không tìm thấy từ này trong hệ thống...</p>}
              </div>
            ) : (
              <div className="text-center p-12 bg-white rounded-3xl border border-dashed border-orange-200 text-gray-400">
                nhập một từ bất kỳ để bắt đầu tra cứu nhé!
              </div>
            )}
          </div>
        )}

        {/* giao diện học tập */}
        {activeTab === AppTab.LEARN && (
          <div className="animate-in">
            {!quizMode ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-bold text-orange-900 uppercase text-sm tracking-widest">từ vựng hôm nay</h2>
                  <div className="flex gap-2">
                    <button onClick={pickWords} className="bg-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm">đổi bộ từ</button>
                    <button onClick={startQuiz} className="bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md">kiểm tra ngay</button>
                  </div>
                </div>
                {randomList.length > 0 ? randomList.map(w => <WordCard key={w.id} word={w} />) : <div className="text-center py-20 text-gray-400 italic">bấm "đổi bộ từ" để hiện danh sách học</div>}
              </div>
            ) : (
              <div className="bg-white p-10 rounded-3xl shadow-xl text-center max-w-md mx-auto border border-orange-100 animate-in">
                <p className="text-[10px] font-bold text-gray-400 mb-4 uppercase tracking-[0.2em]">thử thách trí nhớ</p>
                <div className="text-4xl font-black text-orange-600 mb-8 uppercase">
                  {quizDir === QuizDirection.JRAI_TO_VIET ? quizWord?.jrai : quizWord?.viet}
                </div>
                <input 
                  type="text" 
                  placeholder="nhập nghĩa của từ..."
                  className="w-full p-4 rounded-2xl border-2 border-gray-100 text-center text-xl outline-none focus:border-orange-500 mb-6"
                  value={answer}
                  onChange={e => setAnswer(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (document.getElementById('checkBtn') as any)?.click()}
                />
                {msg && <p className={`mb-6 font-bold ${msg.includes('đúng') ? 'text-green-600' : 'text-red-600'}`}>{msg}</p>}
                <div className="flex gap-2">
                  <button id="checkBtn" onClick={() => {
                    const target = quizDir === QuizDirection.JRAI_TO_VIET ? quizWord?.viet : quizWord?.jrai;
                    if (answer.toLowerCase().trim() === target?.toLowerCase().trim()) {
                      setMsg("chính xác! bạn giỏi quá.");
                    } else {
                      setMsg(`sai rồi, đáp án là: ${target}`);
                    }
                  }} className="flex-1 bg-orange-600 text-white py-4 rounded-2xl font-bold">trả lời</button>
                  <button onClick={() => setQuizMode(false)} className="px-6 bg-gray-50 py-4 rounded-2xl font-bold">thoát</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* giao diện quản lý */}
        {activeTab === AppTab.MANAGE && (
          <div className="animate-in bg-white p-10 rounded-3xl shadow-sm border border-orange-50">
            <h2 className="font-bold mb-2 uppercase text-orange-900">thêm từ vựng mới</h2>
            <p className="text-xs text-gray-400 mb-8">hệ thống sẽ lưu từ bạn thêm vào trình duyệt cá nhân này.</p>
            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">từ tiếng jrai</label>
                <input id="newJ" type="text" className="w-full p-4 rounded-2xl border border-gray-200 outline-none focus:border-orange-500" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">nghĩa tiếng việt</label>
                <input id="newV" type="text" className="w-full p-4 rounded-2xl border border-gray-200 outline-none focus:border-orange-500" />
              </div>
            </div>
            <button onClick={() => {
              const j = (document.getElementById('newJ') as HTMLInputElement).value;
              const v = (document.getElementById('newV') as HTMLInputElement).value;
              if (j && v) {
                const id = j.toLowerCase().trim();
                setDictionary(prev => ({...prev, [id]: {id, jrai: j, viet: v}}));
                (document.getElementById('newJ') as any).value = '';
                (document.getElementById('newV') as any).value = '';
                alert("đã thêm từ thành công!");
              }
            }} className="w-full bg-orange-600 text-white py-4 rounded-2xl font-bold shadow-lg hover:shadow-orange-200 transition-all">lưu từ vựng</button>
            
            <div className="mt-12 pt-8 border-t border-gray-100 flex justify-center">
                <button onClick={() => {
                   if (confirm("bạn có chắc muốn xóa hết từ điển và quay về mặc định?")) {
                       setDictionary(INITIAL_DATA);
                       localStorage.removeItem('jrai_dict_v3');
                   }
                }} className="text-[10px] font-bold text-red-300 hover:text-red-500 uppercase tracking-widest">khôi phục mặc định</button>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-20 py-12 border-t border-orange-100 text-center">
        <p className="font-bold text-orange-900 uppercase tracking-[0.3em] text-xs mb-4">tra từ jrai - việt v3.0 pro</p>
        <p className="text-gray-400 text-[10px] italic">dự án phi lợi nhuận phục vụ học tập và nghiên cứu văn hóa</p>
      </footer>
    </div>
  );
};

export default App;
