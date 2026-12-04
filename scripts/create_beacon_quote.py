from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.section import WD_SECTION
from docx.enum.style import WD_STYLE_TYPE
from pathlib import Path

OUT = Path('/Users/thanglq/Documents/Bao-gia_Beacon-English_7-trieu-VND.docx')
BLUE = '173B55'; SKY = '2E74B5'; GOLD = 'E6A31A'; PALE = 'EAF3F8'; INK = '243B53'; GRAY = '596A78'

def shade(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr(); shd = OxmlElement('w:shd'); shd.set(qn('w:fill'), fill); tc_pr.append(shd)

def border_bottom(paragraph, color=SKY, size='10'):
    p_pr = paragraph._p.get_or_add_pPr(); borders = OxmlElement('w:pBdr'); bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single'); bottom.set(qn('w:sz'), size); bottom.set(qn('w:space'), '7'); bottom.set(qn('w:color'), color)
    borders.append(bottom); p_pr.append(borders)

def set_cell_margins(cell, top=110, start=130, bottom=110, end=130):
    tc = cell._tc; tcPr = tc.get_or_add_tcPr(); tcMar = tcPr.first_child_found_in('w:tcMar')
    if tcMar is None: tcMar = OxmlElement('w:tcMar'); tcPr.append(tcMar)
    for side, value in [('top', top), ('start', start), ('bottom', bottom), ('end', end)]:
        node = tcMar.find(qn(f'w:{side}'))
        if node is None: node = OxmlElement(f'w:{side}'); tcMar.append(node)
        node.set(qn('w:w'), str(value)); node.set(qn('w:type'), 'dxa')

def set_width(cell, width):
    tcPr = cell._tc.get_or_add_tcPr(); tcW = tcPr.find(qn('w:tcW'))
    if tcW is None: tcW = OxmlElement('w:tcW'); tcPr.append(tcW)
    tcW.set(qn('w:w'), str(width)); tcW.set(qn('w:type'), 'dxa')

def set_run(run, size=11, bold=False, color=INK):
    run.font.name = 'Arial'; run._element.rPr.rFonts.set(qn('w:ascii'), 'Arial'); run._element.rPr.rFonts.set(qn('w:hAnsi'), 'Arial')
    run.font.size = Pt(size); run.bold = bold; run.font.color.rgb = RGBColor.from_string(color)

def add_text(doc, text='', size=11, bold=False, color=INK, align=None, before=0, after=6):
    p = doc.add_paragraph(); p.paragraph_format.space_before = Pt(before); p.paragraph_format.space_after = Pt(after); p.paragraph_format.line_spacing = 1.1
    if align is not None: p.alignment = align
    set_run(p.add_run(text), size, bold, color); return p

def add_heading(doc, text, level=1):
    p = doc.add_paragraph(); p.paragraph_format.space_before = Pt(14 if level == 1 else 9); p.paragraph_format.space_after = Pt(6)
    set_run(p.add_run(text), 15 if level == 1 else 12, True, SKY if level == 1 else BLUE); return p

def add_bullet(doc, text):
    p = doc.add_paragraph(style='List Bullet'); p.paragraph_format.space_after = Pt(4); p.paragraph_format.line_spacing = 1.1
    set_run(p.add_run(text), 10.5, False, INK); return p

def table(doc, headers, rows, widths):
    t = doc.add_table(rows=1, cols=len(headers)); t.alignment = WD_TABLE_ALIGNMENT.CENTER; t.autofit = False
    for i, head in enumerate(headers):
        cell = t.rows[0].cells[i]; set_width(cell, widths[i]); shade(cell, BLUE); set_cell_margins(cell); cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        p = cell.paragraphs[0]; p.alignment = WD_ALIGN_PARAGRAPH.CENTER; set_run(p.add_run(head), 10, True, 'FFFFFF')
    for row in rows:
        cells = t.add_row().cells
        for i, value in enumerate(row):
            cell = cells[i]; set_width(cell, widths[i]); set_cell_margins(cell); cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            if len(t.rows) % 2 == 1: shade(cell, 'F5F8FA')
            p = cell.paragraphs[0]; p.alignment = WD_ALIGN_PARAGRAPH.CENTER if i in (0, len(row)-1) else WD_ALIGN_PARAGRAPH.LEFT
            set_run(p.add_run(value), 10, False, INK)
    return t

doc = Document()
section = doc.sections[0]; section.page_width = Inches(8.5); section.page_height = Inches(11)
section.top_margin = section.bottom_margin = Inches(.78); section.left_margin = section.right_margin = Inches(.8)
section.header_distance = Inches(.35); section.footer_distance = Inches(.35)
styles = doc.styles; normal = styles['Normal']; normal.font.name = 'Arial'; normal._element.rPr.rFonts.set(qn('w:ascii'), 'Arial'); normal._element.rPr.rFonts.set(qn('w:hAnsi'), 'Arial'); normal.font.size = Pt(11)

header = section.header.paragraphs[0]; header.alignment = WD_ALIGN_PARAGRAPH.RIGHT; set_run(header.add_run('BEACON ENGLISH  |  BÁO GIÁ PHÁT TRIỂN WEB GAME'), 8.5, True, GRAY)
footer = section.footer.paragraphs[0]; footer.alignment = WD_ALIGN_PARAGRAPH.CENTER; set_run(footer.add_run('Beacon English · Báo giá phát triển web game · Hiệu lực 15 ngày'), 8.5, False, GRAY)

p = add_text(doc, 'BÁO GIÁ PHÁT TRIỂN', 22, True, BLUE, WD_ALIGN_PARAGRAPH.CENTER, after=2)
border_bottom(p, GOLD, '16')
add_text(doc, 'BEACON ENGLISH — WEB GAME HỌC TIẾNG ANH CHO TRẺ EM', 13, True, BLUE, WD_ALIGN_PARAGRAPH.CENTER, before=5, after=14)

meta = doc.add_table(rows=2, cols=2); meta.autofit = False; meta.alignment = WD_TABLE_ALIGNMENT.CENTER
for row in meta.rows:
    for cell in row.cells: set_cell_margins(cell, 90, 140, 90, 140); shade(cell, PALE)
for (r, c, label, value) in [(0,0,'Ngày báo giá','09/11/2026'), (0,1,'Hiệu lực báo giá','15 ngày'), (1,0,'Sản phẩm','Beacon English'), (1,1,'Hình thức','Web game giáo dục')]:
    cell = meta.cell(r,c); set_width(cell, 4680); p = cell.paragraphs[0]; set_run(p.add_run(label + '\n'), 9, True, GRAY); set_run(p.add_run(value), 11, True, BLUE)

total_table = doc.add_table(rows=1, cols=1); total_table.autofit = False; total_table.alignment = WD_TABLE_ALIGNMENT.CENTER
total_cell = total_table.cell(0, 0); set_width(total_cell, 9360); shade(total_cell, BLUE); set_cell_margins(total_cell, 150, 180, 150, 180)
total_p = total_cell.paragraphs[0]; total_p.alignment = WD_ALIGN_PARAGRAPH.CENTER; set_run(total_p.add_run('TỔNG GIÁ TRỌN GÓI: 7.000.000 VNĐ'), 19, True, 'FFFFFF')
doc.add_paragraph().paragraph_format.space_after = Pt(2)
add_text(doc, 'Đã bao gồm hosting MaxSpeed 03 tháng: 1.500.000 VNĐ. Chưa bao gồm tên miền/domain; khách hàng tự mua và đứng tên sở hữu domain.', 10, False, GRAY, WD_ALIGN_PARAGRAPH.CENTER, after=14)

add_heading(doc, '1. Giới thiệu sản phẩm')
add_text(doc, 'Beacon English là web game giáo dục dành cho trẻ em, giúp học tiếng Anh qua các hoạt động nông trại trực quan, tương tác chạm/kéo-thả và phản hồi tức thì. Sản phẩm tập trung vào trải nghiệm vui vẻ, dễ hiểu, phù hợp trên máy tính, tablet và điện thoại ở chế độ ngang.', 10.5)
add_text(doc, 'Điểm nhấn triển khai', 11, True, BLUE, after=4)
for item in ['Bản đồ Happy Farm sinh động, điều hướng theo khu vực và tiến trình mở khóa.', 'Các minigame tương tác theo kịch bản: làm vườn, cho bò ăn/vắt sữa, câu cá, lật thẻ ghi nhớ và các khu vực mở rộng.', 'Ngân hàng câu hỏi mở rộng, flashcard, phát âm tiếng Anh/Việt, sao thưởng và lưu tiến trình cục bộ.', 'Tối ưu giao diện trẻ em: nút lớn, chữ dễ đọc, phản hồi đúng/sai, hiệu ứng và âm thanh nền/giọng đọc tách riêng.']: add_bullet(doc, item)

add_heading(doc, '2. Phạm vi triển khai bao gồm')
scope_rows = [
 ('Tư vấn & kịch bản', 'Rà soát kịch bản, luồng người chơi, cơ chế mở khóa, sao thưởng và kế hoạch nội dung.'),
 ('Thiết kế UX/UI', 'Thiết kế đồng bộ màn hình Welcome, bản đồ, gameplay, kết quả, hướng dẫn và các trạng thái phản hồi.'),
 ('Phát triển web game', 'Phát triển frontend/gameplay Phaser, điều hướng, click/touch, responsive landscape và lưu tiến trình.'),
 ('Nội dung học tập', 'Tích hợp Question Bank, flashcard, từ vựng, nghe–chọn, kéo–thả và các minigame theo kịch bản đã duyệt.'),
 ('Kiểm thử & bàn giao', 'Kiểm thử luồng chơi, sửa lỗi, build production, triển khai hosting và bàn giao mã nguồn/hướng dẫn cơ bản.'),
]
table(doc, ['Nhóm công việc', 'Nội dung thực hiện'], scope_rows, [2650, 6710])

add_heading(doc, '3. Bảng báo giá chi tiết')
price_rows = [
 ('1', 'VPS SSD Linux 5 — 03 tháng', '1.500.000'),
 ('2', 'Phân tích yêu cầu, rà soát kịch bản và thiết kế luồng học', '700.000'),
 ('3', 'Thiết kế UX/UI: bản đồ, màn hình game, hướng dẫn và kết quả', '1.200.000'),
 ('4', 'Lập trình nền tảng web game, tiến trình, sao thưởng và các khu vực', '2.200.000'),
 ('5', 'Tích hợp minigame, Question Bank, flashcard, assets và âm thanh', '800.000'),
 ('6', 'Kiểm thử, tối ưu hiển thị, triển khai hosting và bàn giao', '800.000'),
]
t = table(doc, ['STT', 'Hạng mục', 'Chi phí (VNĐ)'], price_rows, [600, 6260, 2500])
cells = t.add_row().cells
for i, text in enumerate(['', 'TỔNG CỘNG', '7.000.000']):
    set_width(cells[i], [600,6260,2500][i]); shade(cells[i], 'FFF1CC'); set_cell_margins(cells[i]); p=cells[i].paragraphs[0]; p.alignment=WD_ALIGN_PARAGRAPH.RIGHT if i==2 else WD_ALIGN_PARAGRAPH.CENTER; set_run(p.add_run(text), 11, True, '7A5200')
add_text(doc, 'Chi phí domain không nằm trong báo giá. Bên triển khai hỗ trợ cấu hình trỏ domain khi khách hàng cung cấp quyền truy cập cần thiết.', 9.5, False, GRAY, before=5, after=10)

add_heading(doc, '4. Hạ tầng & bàn giao')
for item in ['Tên miền/domain: khách hàng tự mua, tự thanh toán và sở hữu; phí gia hạn domain các năm sau do khách hàng thanh toán.', 'Website triển khai dạng web game, truy cập trên máy tính, tablet và điện thoại ngang.', 'Bàn giao mã nguồn website, thông tin triển khai và hướng dẫn vận hành cơ bản sau nghiệm thu.']: add_bullet(doc, item)

add_heading(doc, '5. Điều kiện thực hiện')
for item in ['Khách hàng cung cấp logo, nội dung bài học, hình ảnh/âm thanh có quyền sử dụng và phản hồi duyệt nội dung theo từng giai đoạn.', 'Báo giá áp dụng cho phạm vi và các hạng mục nêu trên; yêu cầu phát sinh ngoài phạm vi sẽ được thống nhất bổ sung trước khi thực hiện.', 'Đề xuất thanh toán: phần hosting khi bắt đầu triển khai và phần còn lại sau khi nghiệm thu/bàn giao.', 'Thời gian triển khai được chốt sau khi duyệt nội dung, assets và kịch bản của từng khu vực.']: add_bullet(doc, item)

add_text(doc, 'XÁC NHẬN BÁO GIÁ', 12, True, BLUE, WD_ALIGN_PARAGRAPH.CENTER, before=16, after=10)
sign = doc.add_table(rows=1, cols=2); sign.autofit=False; sign.alignment=WD_TABLE_ALIGNMENT.CENTER
for i, (role, name) in enumerate([('ĐẠI DIỆN KHÁCH HÀNG', '(Ký và ghi rõ họ tên)'), ('ĐẠI DIỆN ĐƠN VỊ TRIỂN KHAI', 'Lê Quốc Thắng\n(Ký và ghi rõ họ tên)')]):
    cell=sign.cell(0,i); set_width(cell,4680); set_cell_margins(cell,100,120,100,120); p=cell.paragraphs[0]; p.alignment=WD_ALIGN_PARAGRAPH.CENTER; set_run(p.add_run(role+'\n\n\n'),10,True,BLUE); set_run(p.add_run(name),10,False,INK)

doc.save(OUT)
print(OUT)
