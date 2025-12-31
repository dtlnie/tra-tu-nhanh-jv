
import { GoogleGenAI, Modality } from "@google/genai";

// Hàm giải mã dữ liệu base64 sang mảng byte
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Hàm giải mã âm thanh raw PCM sang định dạng AudioBuffer của trình duyệt
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

/**
 * Hàm xử lý phát âm sử dụng Trí Tuệ Nhân Tạo Gemini
 * @param text Văn bản cần phát âm
 * @param lang Ngôn ngữ ('jrai' hoặc 'viet')
 */
export async function speakText(text: string, lang: 'jrai' | 'viet') {
  try {
    if (!process.env.API_KEY) {
       throw new Error("Missing API Key");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Tùy chỉnh prompt dựa trên ngôn ngữ
    let prompt = "";
    if (lang === 'jrai') {
      prompt = `Làm ơn phát âm từ tiếng Jrai này thật rõ ràng và chuẩn xác: "${text}". Nếu là từ cổ hoặc lạ, hãy phát âm dựa trên quy tắc âm tiết ký tự Latin.`;
    } else {
      prompt = `Hãy phát âm cụm từ Tiếng Việt sau đây với giọng đọc tự nhiên, truyền cảm và chuẩn xác: "${text}".`;
    }
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            // Sử dụng giọng nói phù hợp
            prebuiltVoiceConfig: { voiceName: lang === 'jrai' ? 'Kore' : 'Puck' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (base64Audio) {
      const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const outputNode = outputAudioContext.createGain();
      outputNode.connect(outputAudioContext.destination);

      const audioBuffer = await decodeAudioData(
        decode(base64Audio),
        outputAudioContext,
        24000,
        1,
      );

      const source = outputAudioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(outputNode);
      source.start();
    } else {
      throw new Error("No audio returned");
    }
  } catch (error) {
    console.error("Lỗi hệ thống âm thanh:", error);
    
    if (lang === 'jrai') {
      // Thông báo đặc thù cho tiếng Jrai như yêu cầu của bạn
      alert("Tài nguyên âm thanh cho từ này đang được Ban quản trị hoàn thiện. Rất mong nhận được sự đóng góp bản thu âm từ bạn thông qua cộng đồng Discord ở cuối trang!");
    } else {
      alert("Có lỗi xảy ra khi phát âm Tiếng Việt. Vui lòng kiểm tra lại kết nối mạng!");
    }
  }
}
