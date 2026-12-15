import { DEFAULT_NOTEBOOKLM_URL } from '../data/storage';

/**
 * StudyMate không tự gọi AI trả phí nữa (thầy góp ý: chatbot tốn kém).
 * Mỗi nút AI soạn sẵn câu lệnh, chép vào bộ nhớ tạm rồi mở sổ NotebookLM
 * để người học dán vào khung hỏi đáp. NotebookLM trả lời bám theo nguồn trong sổ.
 */

const RULES =
  'Trả lời bằng tiếng Việt, chỉ dựa trên các nguồn trong sổ này và ghi rõ trích dẫn nguồn. ' +
  'Nếu nguồn không có thông tin thì nói rõ "nguồn chưa có", không tự bịa.';

const EXPLAIN_MODE_LABEL: Record<string, string> = {
  eli5: 'giải thích đơn giản như cho học sinh lớp 5, dùng ví dụ đời thường',
  practical: 'giải thích kèm ví dụ thực tế dễ nhớ',
  deepdive: 'phân tích chuyên sâu cơ chế, từng bước',
  clinical: 'giải thích gắn với lâm sàng Y – Nha khoa (ca bệnh, chẩn đoán, xử trí)',
  socratic: 'dẫn dắt kiểu Socrates: đặt câu hỏi gợi mở từng bước rồi mới giải thích',
};

export const buildExplainPrompt = (p: { topic: string; subject: string; level: string; mode: string }) =>
  [
    `Giải thích khái niệm "${p.topic.trim()}" (môn ${p.subject}, trình độ ${p.level}).`,
    `Cách giải thích: ${EXPLAIN_MODE_LABEL[p.mode] || p.mode}.`,
    'Trình bày theo thứ tự: 1) Định nghĩa cốt lõi 1–2 câu; 2) Cơ chế; 3) Ví dụ so sánh dễ hiểu (Feynman);',
    '4) Ý nghĩa lâm sàng; 5) Bảng so sánh với khái niệm dễ nhầm; 6) 3 ý cần nhớ; 7) Lỗi hay gặp; 8) 2 câu hỏi tự kiểm tra.',
    RULES,
  ].join('\n');

export const buildFollowUpPrompt = (topic: string, question: string) =>
  [`Về khái niệm "${topic}": ${question.trim()}`, RULES].join('\n');

const DETAIL_LABEL: Record<string, string> = {
  concise: 'ngắn gọn (khoảng 5 ý chính)',
  standard: 'vừa đủ',
  detailed: 'chi tiết',
  deepdive: 'rất chi tiết, chuyên sâu',
};

export const buildSummaryPrompt = (p: {
  title: string;
  subject: string;
  detailLevel: string;
  language: 'vi' | 'en';
  text: string;
  fileName?: string;
}) =>
  [
    `Tóm tắt bài "${p.title}" (môn ${p.subject}), mức độ ${DETAIL_LABEL[p.detailLevel] || p.detailLevel}` +
      (p.language === 'en' ? ', viết bằng tiếng Anh.' : '.'),
    p.fileName
      ? `Dùng nguồn "${p.fileName}" trong sổ (nếu chưa có, hãy nhắc mình tải tệp này lên làm nguồn).`
      : '',
    'Trình bày: Tổng quan; Các ý chính; Thuật ngữ quan trọng; Liên hệ lâm sàng; Bẫy hay nhầm; 3 câu hỏi ôn tập; 1 việc nên làm ngay.',
    p.text.trim() ? `Nội dung cần tóm tắt:\n"""\n${p.text.trim().slice(0, 12000)}\n"""` : '',
    p.language === 'en' ? RULES.replace('Trả lời bằng tiếng Việt, ', '') : RULES,
  ]
    .filter(Boolean)
    .join('\n');

const DIFFICULTY_LABEL: Record<string, string> = {
  easy: 'dễ',
  medium: 'trung bình',
  hard: 'khó',
  exam: 'sát đề thi',
};
const QTYPE_LABEL: Record<string, string> = {
  mcq: 'trắc nghiệm 1 đáp án đúng (A–D)',
  vignette: 'tình huống lâm sàng, 1 đáp án đúng (A–D)',
  multi: 'chọn nhiều đáp án đúng',
  tf: 'Đúng/Sai',
};

export const buildQuizPrompt = (p: {
  subject: string;
  topic: string;
  difficulty: string;
  count: number;
  type: string;
  sourceContent?: string;
}) =>
  [
    `Ra ${p.count} câu ${QTYPE_LABEL[p.type] || p.type} về "${p.topic.trim() || p.subject}" (môn ${p.subject}), độ khó ${DIFFICULTY_LABEL[p.difficulty] || p.difficulty}.`,
    'Hiện từng câu một, chờ mình trả lời rồi mới cho biết đúng/sai, giải thích vì sao và trích nguồn. Hết bộ thì chấm điểm và chỉ ra phần mình còn yếu.',
    p.sourceContent?.trim() ? `Ra đề từ nội dung sau:\n"""\n${p.sourceContent.trim().slice(0, 8000)}\n"""` : '',
    RULES,
  ]
    .filter(Boolean)
    .join('\n');

export const buildRoadmapPrompt = (p: { subject: string; examDate: string; days: number }) =>
  [
    `Lập lộ trình ôn thi môn ${p.subject} trong ${p.days} ngày, thi ngày ${p.examDate}.`,
    'Chia theo từng ngày: chủ đề, thời lượng, cách học (Feynman, ôn ngắt quãng, làm đề). Ưu tiên phần trọng tâm và phần dễ nhầm trong nguồn. Ngày cuối để ôn tổng và làm đề thử.',
    RULES,
  ].join('\n');

export const getNotebookUrl = (customUrl?: string) => customUrl?.trim() || DEFAULT_NOTEBOOKLM_URL;

/** Chép câu lệnh rồi mở NotebookLM ở tab mới. Trả về true nếu chép được. */
export const askNotebookLM = async (prompt: string, customUrl?: string): Promise<boolean> => {
  // Mở tab trước để trình duyệt không chặn cửa sổ bật lên (vẫn trong cú bấm của người dùng).
  window.open(getNotebookUrl(customUrl), '_blank', 'noopener');
  try {
    await navigator.clipboard.writeText(prompt);
    return true;
  } catch {
    return false;
  }
};

export const NOTEBOOK_COPIED_MESSAGE =
  'Đã chép câu lệnh và mở NotebookLM ở tab mới. Bấm vào khung hỏi đáp của NotebookLM, dán (Ctrl+V) rồi gửi.';
export const NOTEBOOK_COPY_FAILED_MESSAGE =
  'Đã mở NotebookLM. Trình duyệt không cho tự chép, bạn chép câu lệnh bên dưới rồi dán vào NotebookLM nhé.';
