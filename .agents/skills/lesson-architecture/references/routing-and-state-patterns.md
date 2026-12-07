# รูปแบบ Routing, State Persistence และ Lazy i18n

เอกสารอ้างอิงเชิงลึกสำหรับเลือกและออกแบบระบบ URL Routing, Client-Side Persistence และ Multi-Locale i18n โดยสังเคราะห์จากหลักฐานจริงของเว็บไซต์ต้นแบบทั้ง 10 แห่ง พร้อมป้ายระดับความมั่นใจ `[Observed]`, `[Inferred]`, `[Unknown]`

---

## 1. เปรียบเทียบรูปแบบ URL Routing (4 แนวทาง)

ไม่พบรูปแบบ routing มาตรฐานเดียวแม้ในเว็บที่พัฒนาโดยผู้สร้างคนเดียวกัน `[Observed]` การเลือกใช้งานขึ้นกับข้อจำกัดของโฮสติ้ง ความต้องการ deep-link และความซับซ้อนของ state ฉาก:

| รูปแบบ | โครงสร้าง URL ตัวอย่าง | เว็บต้นแบบที่ใช้ `[Observed]` | กลไก Browser API | ข้อดี / ข้อเสีย `[Inferred]` |
|---|---|---|---|---|
| **Hash Routing** | `#/<lesson>/<step>` (2-segment)<br>`#<lesson>` (1-segment) | `byte-sized-algorithms`, `designed-to-scale` (2-seg)<br>`learn-arduino`, `spark-to-wheels` (1-seg) | ฟัง `hashchange` (`byte-sized-algorithms`, `designed-to-scale`) หรืออัปเดตด้วย `history.replaceState` (`learn-arduino`) `[Observed]` | **ข้อดี:** Deploy บน static hosting ได้ทันทีโดยไม่ต้องตั้ง server SPA rewrite rule<br>**ข้อเสีย:** SEO ด้อยกว่า Clean Path และ URL ดูไม่สะอาดเมื่อแชร์ |
| **Clean Path Routing** | `/:lesson/:step` (1-indexed)<br>`/{lang}/{lessonId}`<br>Hybrid `/#id` → `/id` | `well-structured-queries` (`pushState`/`replaceState` + `popstate` + `hashchange`)<br>`how-its-wired` (`replaceState`)<br>`electronics-101` (Hybrid `replaceState`) | History API (`pushState` / `replaceState`) + `popstate` | **ข้อดี:** URL อ่านง่าย รองรับ SEO และฝังภาษาใน path (`/{lang}/`) ได้<br>**ข้อเสีย:** ต้องตั้งค่า SPA fallback rewrite บน host (เช่น Vercel `rewrites`) เพื่อไม่ให้ reload แล้ว 404 |
| **Query Param State (`URLSearchParams`)** | `?lesson=fire&step=2.1&lang=en`<br>`?terrain=...&on=...&mode=...&hour=...` | `backcountry-101` (`replaceState`, ไม่มี `popstate`)<br>`fable-rover` (Two-way sync ทุกพารามิเตอร์ซิมูเลชัน) | `URLSearchParams` + `history.replaceState` | **ข้อดี:** เก็บพารามิเตอร์หลายมิติพร้อมกันได้เหมาะกับ `engineering-sandbox` เพื่อแชร์สภาพฉาก 3D<br>**ข้อเสีย:** URL ยาวและเปลี่ยนบ่อย; หากใช้ `replaceState` อย่างเดียวปุ่ม Back จะไม่ย้อน step |
| **In-Memory SPA** | ไม่มี route segment (เปิดมาที่บทเริ่มต้นเสมอ) | `protocol-explorer` (เปิดมาที่ `http` เสมอ; ไม่ใช้ `location.pathname`/`hash`/`search`/`pushState`) | State อยู่ใน Memory + `localStorage` | **ข้อดี:** โค้ด routing เรียบง่ายที่สุด<br>**ข้อเสีย:** Deep-link ไปยังบทเรียนเฉพาะไม่ได้ และกด Refresh แล้วหลุดกลับหน้าเริ่มต้น |

### ข้อแนะนำการเลือก Routing `[Inferred]`
1. **บทเรียน `step-through` บน static host ทั่วไป** → เลือก **Hash 2-segment** (`#/<lesson>/<step>`) พร้อมฟัง `hashchange` เพื่อให้ Back/Forward และแชร์ลิงก์ตรงขั้นทำงานได้ทันที
2. **แพลตฟอร์มที่มีหลายภาษาและต้องการ SEO / ลิงก์สะอาด** → เลือก **Clean Path** (`/{lang}/{lessonId}` หรือ `/:lessonId/:step` 1-indexed) ร่วมกับ SPA rewrite rule และ `popstate`
3. **โหมด `engineering-sandbox` ที่มีตัวแปรฉากจำนวนมาก** → ใช้ **Two-way `URLSearchParams`** เพื่อบันทึก preset สิ่งแวดล้อม/มุมมองลงลิงก์ได้ทันที

---

## 2. รูปแบบ Client-Side Persistence (`localStorage`)

เว็บต้นแบบ **9 จาก 10 แห่ง** ใช้ `localStorage` โดยไม่พึ่ง backend API เลย `[Observed]` ส่วน `fable-rover` ไม่พบการใช้ `localStorage` ในรายงาน (ซิงค์ state ลง URL แทน) `[Unknown]`

### 2.1 โครงสร้าง Namespace Prefix ที่พบ
ทุกเว็บแยก prefix เฉพาะโปรเจกต์เพื่อไม่ให้คีย์ชนกันเมื่อโฮสต์ใต้โดเมนหรือ origin เดียวกัน `[Observed]`:
- `algolab:done`, `algolab:recent`, `algolab:lang`, `algolab:theme` (`byte-sized-algorithms`) `[Observed]`
- `sdt:done`, `sdt:recent`, `sdt:lang` (`designed-to-scale`) `[Observed]`
- `learn-electronics:*` (`electronics-101`) `[Observed]`
- `electrical-101:done`, `electrical-101:settings`, `electrical-101:values` (`how-its-wired`) `[Observed]`
- `learn-arduino:done`, `learn-arduino:settings`, `learn-arduino:values` + ความสูง Serial Monitor (`learn-arduino`) `[Observed]`
- `protocol-explorer:progress:v1`, `:lang`, `:theme`, `:view`, `:speed` (`protocol-explorer`) `[Observed]`
- `spark-to-wheels:settings` + progress key สำหรับ `Reset progress` (`spark-to-wheels`) `[Observed]`
- `vsql:*` (`well-structured-queries`) `[Observed]`
- `backcountry101.lang` (`backcountry-101`) `[Observed]` *(หมายเหตุ: UI แสดงตัวนับ `0/6` แต่ชื่อ key เก็บ progress เฉพาะของ `backcountry-101` ยังเป็น `[Unknown]`)*

### 2.2 4 หมวดหมู่ข้อมูลที่ควรแยกจัดเก็บ
1. **`done` / `progress`**: เก็บทั้งระดับบทเรียน (`Set<lessonId>`) หรือระดับ step (`protocol-explorer:progress:v1`) เพื่อแสดงสถานะ 3 ระดับ (*ยังไม่เริ่ม / กำลังเรียน / จบแล้ว*) `[Observed]`
2. **`recent`**: ประวัติบทเรียนล่าสุดพร้อมเลข step (เช่น จำกัด 5 รายการล่าสุดใน `algolab:recent` และ `sdt:recent`) `[Observed]`
3. **`values`**: ค่าพารามิเตอร์ที่ผู้เรียนปรับไว้ในโหมด `what-if` (`learn-arduino:values`, `electrical-101:values`) `[Observed]`
4. **`settings`**: ค่า UI preferences (`lang`, `theme`, `view`, `speed`, `labels`, `grid`, `flow`, `turntable`, `reducedMotion`) `[Observed]`

### 2.3 กฎความปลอดภัยของ Storage `[Inferred]`
- หุ้ม `localStorage.getItem` / `setItem` ด้วย `try/catch` เสมอ (ป้องกัน Private Mode / QuotaExceeded / JSON corrupt) และใส่เวอร์ชันใน prefix เช่น `<app>:v1`

---

## 3. ระบบ Lazy i18n และการรองรับ ~20–22 ภาษา

8–9 จาก 10 เว็บต้นแบบรองรับ **20–22 ภาษา** (Latin, Cyrillic/Greek, CJK/Indic และ RTL `ar`/`he`) ขณะที่ `fable-rover` มีเฉพาะภาษาอังกฤษ (`en`) `[Observed]`

### 3.1 กลยุทธ์การแบ่งโหลด Chunk คำแปล (3 รูปแบบ)
1. **Per-Locale Monolith Chunk**:
   - *เว็บต้นแบบ*: `designed-to-scale`, `how-its-wired`, `electronics-101`, `backcountry-101` `[Observed]`
   - *ลักษณะ*: โหลดไฟล์คำแปลของภาษานั้น 1 ก้อนเมื่อสลับภาษา เหมาะกับคลังบทเรียนขนาดกลาง (19–68 บท) ที่ข้อความต่อบทไม่ยาวมาก `[Inferred]`
2. **Split-Sync with Content Chunks (`index` + `later`)**:
   - *เว็บต้นแบบ*: `byte-sized-algorithms` แยก `i18n-{lang}.js` (สำหรับ 27 บทแรก) และ `i18n-{lang}-later.js` (สำหรับ 59 บทหลัง) พร้อม `ready` flag คุมสถานะภาษาที่แปลเสร็จ `[Observed]`
   - *ข้อสังเกต*: พบชื่อ chunk 20 ภาษาใน bundle scan แต่ระบบมี `ready` flag (`N.has(e.code)`) ซึ่งยังไม่ได้ยืนยันใน runtime ว่าเปิดใช้ครบทุกภาษาหรือไม่ `[Unknown]`
3. **Granular `Lang × Lesson` Matrix**:
   - *เว็บต้นแบบ*: `spark-to-wheels` แยกเป็น `./i18n/<lang>/lessons/<slug>.js` (692 dynamic import entries สำหรับ 32 บท × 20 ภาษาแปล) `[Observed]`
   - *ข้อดี*: ไม่ต้องโหลดคำแปลของทั้ง 32 บทเมื่อผู้เรียนเปิดอ่านแค่บทเดียว `[Inferred]`

### 3.2 Pattern Substitution & Formatting
- `well-structured-queries` ใช้ chunk `patterns-*.js` สำหรับทำ regex template substitution กับข้อความคำอธิบายแบบไดนามิก `[Observed]`
- `electronics-101` แยก formatter สำหรับจัดรูปแบบตัวเลขและหน่วยให้สอดคล้องกับภาษา `[Observed]`

### 3.3 ข้อควรระวังจากความขัดแย้งที่พบจริง
- **Metadata vs Actual Chunks (`learn-arduino`)**: พบ 21 locales ใน `<meta>` และเมนู `render_language()` แต่ไม่พบ dynamic locale `.js` chunks แยกใน entry script `[Observed]` / `[Unknown]` → เมื่อออกแบบระบบใหม่ควรตรวจสอบความสอดคล้องระหว่างรายการภาษาใน UI กับไฟล์ chunk จริงใน build step
- **ลำดับการตรวจจับภาษาและ RTL**:
  1. ตรวจ URL (`?lang=` หรือ `/{lang}/`) → `localStorage` → fallback `en` `[Observed]`
  2. ตั้งค่า `<html dir="rtl" lang="ar|he">` บน root element เมื่อเลือกภาษา RTL `[Observed]`
  3. ใช้ `document.startViewTransition` (แบบ progressive enhancement) เพื่อทำ fade transition นุ่มนวลเมื่อสลับภาษา `[Observed]`
