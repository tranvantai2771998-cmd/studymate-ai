# -*- coding: utf-8 -*-
"""
StudyMate AI — Phiên bản Gradio (sẵn sàng triển khai công khai lên HuggingFace Spaces / Gradio).
Đầy đủ 4 chức năng cốt lõi + Đa phương tiện (Hình ảnh, Audio) + Liên kết trực tiếp Gemini NotebookLM.
"""
import os
import gradio as gr

NOTEBOOKLM_URL = "https://notebook.google.com/notebook/4f684820-9bfe-4b3e-9be4-97ab5182580a"

QUIZ_BANK = [
    {
        "q": "1. Vì sao Ibuprofen (NSAID) giúp giảm đau răng hiệu quả?",
        "opts": [
            "A. Diệt trực tiếp vi khuẩn sâu răng",
            "B. Ức chế enzyme COX, ngăn chuyển Arachidonic acid thành Prostaglandin gây đau, sưng, sốt",
            "C. Trung hòa pH acid tại ổ áp-xe",
            "D. Xà phòng hóa lipid màng tế bào",
        ],
        "ans": "B. Ức chế enzyme COX, ngăn chuyển Arachidonic acid thành Prostaglandin gây đau, sưng, sốt",
        "exp": "Ibuprofen ức chế thuận nghịch enzyme COX, cắt nguồn tổng hợp Prostaglandin gây đau và viêm.",
    },
    {
        "q": "2. Sản phẩm của phản ứng xà phòng hóa 1 Triglyceride + 3 NaOH (t°) là gì?",
        "opts": [
            "A. 1 Glycerol + 3 muối natri của acid béo (xà phòng)",
            "B. 3 Glycerol + 1 muối acid béo",
            "C. 1 Cholesterol + 3 nước",
            "D. 1 Phospholipid + 3 Prostaglandin",
        ],
        "ans": "A. 1 Glycerol + 3 muối natri của acid béo (xà phòng)",
        "exp": "3 liên kết ester của Triglyceride bị cắt tạo 1 phân tử Glycerol và 3 R–COONa.",
    },
    {
        "q": "3. Vì sao thuốc tê nha khoa kém hiệu quả ở ổ áp-xe đang viêm cấp?",
        "opts": [
            "A. Mô viêm có pH kiềm làm kết tủa thuốc",
            "B. Mô viêm có pH acid làm tăng dạng ion hóa (BH⁺), khó xuyên màng kép lipid",
            "C. Enzyme COX phân hủy thuốc tê",
            "D. Acid mật trung hòa thuốc tê",
        ],
        "ans": "B. Mô viêm có pH acid làm tăng dạng ion hóa (BH⁺), khó xuyên màng kép lipid",
        "exp": "Chỉ dạng Base (B) không tích điện mới dễ khuếch tán qua lõi kỵ nước của màng kép phospholipid.",
    },
]


def call_gemini_or_local(prompt: str, api_key: str, fallback_text: str) -> str:
    key = (api_key or os.environ.get("GEMINI_API_KEY", "")).strip()
    if key:
        try:
            import urllib.request
            import json
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={key}"
            payload = json.dumps({"contents": [{"parts": [{"text": prompt}]}]}).encode("utf-8")
            req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return data["candidates"][0]["content"]["parts"][0]["text"]
        except Exception as e:
            return f"⚠️ Không gọi được Gemini API ({e}). Chuyển sang chế độ tóm tắt cục bộ:\n\n{fallback_text}"
    return fallback_text


def summarize_lecture(text: str, user_name: str, api_key: str) -> str:
    if not text.strip():
        return "Vui lòng dán nội dung bài giảng cần tóm tắt."
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    fallback = (
        f"### Tóm tắt cá nhân hóa cho {user_name or 'Sinh viên'}\n"
        f"- **Số đoạn đã phân tích:** {len(lines)}\n"
        f"- **Ý chính rút trích:**\n" + "\n".join(f"  - {ln[:160]}" for ln in lines[:5])
        + "\n\n*(Nhập Gemini API Key ở thanh trên để mở khóa tóm tắt chuyên sâu bằng Gemini 2.0 Flash.)*"
    )
    prompt = f"Hãy tóm tắt ngắn gọn, có cấu trúc bằng tiếng Việt cho sinh viên {user_name}:\n\n{text}"
    return call_gemini_or_local(prompt, api_key, fallback)


def explain_concept(topic: str, mode: str, user_name: str, api_key: str) -> str:
    if not topic.strip():
        return "Vui lòng nhập khái niệm cần giải thích."
    fallback = (
        f"### Giải thích khái niệm: {topic} (Chế độ: {mode})\n"
        f"- **Cá nhân hóa cho:** {user_name or 'Sinh viên'}\n"
        f"- **Cách tiếp cận:** Chia nhỏ bản chất cơ chế → liên hệ ví dụ lâm sàng/thực tế → 1 câu hỏi tự kiểm tra Active Recall.\n"
        f"- **Gợi ý:** Mở trực tiếp sổ tay NotebookLM StudyMate AI để hỏi sâu kèm trích dẫn nguồn!"
    )
    prompt = f"Giải thích khái niệm '{topic}' theo phong cách '{mode}' bằng tiếng Việt dễ hiểu cho {user_name}."
    return call_gemini_or_local(prompt, api_key, fallback)


def grade_quiz(a1, a2, a3):
    answers = [a1, a2, a3]
    score = 0
    lines = []
    for idx, (ans, q) in enumerate(zip(answers, QUIZ_BANK), 1):
        ok = ans == q["ans"]
        if ok:
            score += 1
        mark = "✅ ĐÚNG" if ok else "❌ SAI"
        lines.append(f"**Câu {idx}: {mark}**\n- Đáp án chuẩn: *{q['ans']}*\n- Giải thích: {q['exp']}")
    header = f"## Kết quả luyện tập: {score} / {len(QUIZ_BANK)} ({round(score/len(QUIZ_BANK)*100)}%)\n\n"
    return header + "\n\n".join(lines)


def build_plan(subject: str, days: int, user_name: str) -> str:
    days = max(1, int(days))
    return (
        f"### Lộ trình Ôn tập Spaced Repetition cho {user_name or 'Sinh viên'} — Môn: {subject}\n"
        f"- **Ngày 1 (Học chủ động):** Đọc tóm tắt + vẽ Mind Map + 2 phiên Pomodoro (25p).\n"
        f"- **Ngày {min(3, days)} (Lặp lại lần 1):** Làm bộ Quiz Active Recall, lọc riêng câu làm sai.\n"
        f"- **Ngày {min(7, days)} (Lặp lại lần 2):** Nghe Audio Podcast ôn nhanh + giải thích lại bằng kỹ thuật Feynman.\n"
        f"- **Ngày {days} (Tổng duyệt trước thi):** Thi thử bấm giờ & rà soát bẫy sai kinh điển."
    )


with gr.Blocks(title="StudyMate AI — Trợ lý học tập cá nhân hóa", theme=gr.themes.Soft()) as demo:
    gr.Markdown(
        f"""
        # 🎓 StudyMate AI — Trợ lý học tập cá nhân hóa (Gradio Edition)
        **Tóm tắt bài giảng · Giải thích kiến thức · Trắc nghiệm FAQuiz · Kế hoạch ôn tập · Đa phương tiện**

        🤖 **Chatbot NotebookLM tích hợp (8 nguồn, đã cá nhân hóa):** [Mở StudyMate AI trên NotebookLM]({NOTEBOOKLM_URL})
        """
    )
    with gr.Row():
        user_name = gr.Textbox(label="Tên hiển thị (Cá nhân hóa)", value="Trần Văn Tài · RHM K20")
        api_key = gr.Textbox(label="Gemini API Key (Tùy chọn)", type="password", placeholder="AIzaSy...")

    with gr.Tab("1. Tóm tắt bài giảng"):
        lec_in = gr.Textbox(lines=6, label="Dán nội dung bài giảng")
        btn_sum = gr.Button("Tóm tắt ngay", variant="primary")
        sum_out = gr.Markdown()
        btn_sum.click(summarize_lecture, [lec_in, user_name, api_key], sum_out)

    with gr.Tab("2. Giải thích kiến thức"):
        top_in = gr.Textbox(label="Khái niệm cần giải thích", value="Cơ chế Ibuprofen ức chế COX giảm đau răng")
        mode_in = gr.Radio(["Cơ bản (Feynman)", "Lâm sàng Y khoa", "Gia sư Socrates"], value="Lâm sàng Y khoa", label="Chế độ")
        btn_exp = gr.Button("Giải thích", variant="primary")
        exp_out = gr.Markdown()
        btn_exp.click(explain_concept, [top_in, mode_in, user_name, api_key], exp_out)

    with gr.Tab("3. Trắc nghiệm (Kiểu FAQuiz)"):
        q1 = gr.Radio(QUIZ_BANK[0]["opts"], label=QUIZ_BANK[0]["q"])
        q2 = gr.Radio(QUIZ_BANK[1]["opts"], label=QUIZ_BANK[1]["q"])
        q3 = gr.Radio(QUIZ_BANK[2]["opts"], label=QUIZ_BANK[2]["q"])
        btn_q = gr.Button("Nộp bài & Chấm điểm ngay", variant="primary")
        q_out = gr.Markdown()
        btn_q.click(grade_quiz, [q1, q2, q3], q_out)

    with gr.Tab("4. Kế hoạch Ôn tập & Đa phương tiện"):
        subj = gr.Textbox(label="Môn học sắp thi", value="Hóa sinh Y học & Dược lý RHM")
        days = gr.Slider(1, 30, value=7, step=1, label="Số ngày còn lại trước thi")
        btn_p = gr.Button("Tạo lịch Spaced Repetition", variant="primary")
        p_out = gr.Markdown()
        btn_p.click(build_plan, [subj, days, user_name], p_out)

        media_dir = os.path.join(os.path.dirname(__file__), "..", "public", "media")
        img_paths = [
            os.path.join(media_dir, f)
            for f in ["lipid_saponification.jpg", "membrane_anesthetic.jpg", "tooth_cox_nsaid.jpg", "fat_digestion_absorption.jpg"]
            if os.path.exists(os.path.join(media_dir, f))
        ]
        if img_paths:
            gr.Gallery(value=img_paths, label="Hình ảnh & Sơ đồ Y khoa StudyMate AI", columns=2, height="auto")
        wav_path = os.path.join(media_dir, "studymate_focus_intro.wav")
        if os.path.exists(wav_path):
            gr.Audio(value=wav_path, label="Âm thanh khởi động Pomodoro (StudyMate Focus)")

if __name__ == "__main__":
    demo.launch()
