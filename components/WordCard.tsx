
import React, { useState } from 'react';
import { WordEntry } from '../types';
import { speakText } from '../geminiService';

interface WordCardProps {
  word: WordEntry;
  onDelete?: (id: string) => void;
  onEdit?: (word: WordEntry) => void;
  showActions?: boolean;
}

const WordCard: React.FC<WordCardProps> = ({ word, onDelete, onEdit, showActions }) => {
  // Trạng thái đang phát âm cho từng phần
  const [isSpeakingJrai, setIsSpeakingJrai] = useState(false);
  const [isSpeakingViet, setIsSpeakingViet] = useState(false);

  const handleSpeakJrai = async () => {
    if (isSpeakingJrai || isSpeakingViet) return;
    setIsSpeakingJrai(true);
    await speakText(word.jrai, 'jrai');
    setIsSpeakingJrai(false);
  };

  const handleSpeakViet = async () => {
    if (isSpeakingJrai || isSpeakingViet) return;
    setIsSpeakingViet(true);
    await speakText(word.viet, 'viet');
    setIsSpeakingViet(false);
  };

  return (
    <div className="bg-white rounded-xl p-5 mb-4 shadow-sm hover:shadow-md transition-shadow border-l-4 border-orange-500 flex justify-between items-center group">
      <div className="flex-1">
        <div className="flex items-center gap-3">
          <h3 className="text-xl font-bold text-orange-900 leading-none">
            {word.jrai}
          </h3>
          <button 
            onClick={handleSpeakJrai}
            disabled={isSpeakingJrai || isSpeakingViet}
            className={`p-1.5 rounded-full hover:bg-orange-100 text-orange-600 transition-colors ${isSpeakingJrai ? 'animate-pulse bg-orange-100' : ''}`}
            title="Nghe phát âm Tiếng Jrai"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.983 5.983 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.984 3.984 0 00-1.172-2.828a1 1 0 010-1.415z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
        
        <div className="flex items-center gap-2 mt-2">
          <p className="text-gray-700 font-medium">{word.viet}</p>
          <button 
            onClick={handleSpeakViet}
            disabled={isSpeakingJrai || isSpeakingViet}
            className={`p-1 rounded-full hover:bg-blue-100 text-blue-500 transition-colors ${isSpeakingViet ? 'animate-pulse bg-blue-100' : ''}`}
            title="Nghe phát âm Tiếng Việt"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.983 5.983 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.984 3.984 0 00-1.172-2.828a1 1 0 010-1.415z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>

      {showActions && (
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => onEdit?.(word)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Sửa từ"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
          </button>
          <button 
            onClick={() => onDelete?.(word.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Xóa từ"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default WordCard;
