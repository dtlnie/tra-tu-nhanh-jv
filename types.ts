
// cấu trúc một từ trong từ điển
export interface WordEntry {
  id: string; // mã định danh (thường là chữ jrai viết thường)
  jrai: string; // từ gốc tiếng jrai
  viet: string; // nghĩa tiếng việt tương ứng
  audio?: string; // đường dẫn âm thanh nếu có
}

// các tab hiển thị chính của ứng dụng
export enum AppTab {
  SEARCH = 'SEARCH', // tra cứu
  LEARN = 'LEARN', // học tập
  MANAGE = 'MANAGE', // quản lý
  DATA = 'DATA' // dữ liệu
}

// hướng câu hỏi trong bài kiểm tra
export enum QuizDirection {
  JRAI_TO_VIET = 0, // đố jrai, trả lời việt
  VIET_TO_JRAI = 1  // đố việt, trả lời jrai
}
