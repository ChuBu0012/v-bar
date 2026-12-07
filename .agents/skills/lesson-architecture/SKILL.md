---
name: lesson-architecture
description: ออกแบบสถาปัตยกรรมบทเรียนและโครงสร้างข้อมูลสำหรับเว็บสอนแบบ interactive learning (เลือกโหมด step-through, explore, what-if, engineering-sandbox, ออกแบบ URL routing, localStorage persistence, lazy i18n RTL และสร้าง unified lesson schema). ใช้เมื่อผู้ใช้ต้องการวางโครงสร้างคอร์สเรียนโต้ตอบ, ออกแบบ step flow, จัดการ progress/state, รองรับหลายภาษา หรือทำ curriculum data schema ("ออกแบบโครงสร้างบทเรียน", "lesson schema", "interactive course architecture", "step-through vs sandbox", "lesson routing & i18n").
---

# Lesson Architecture

ใช้สกิลนี้เพื่อออกแบบโครงสร้างบทเรียน Data Schema ระบบ Routing, Client-Side Persistence และ Lazy i18n สำหรับแพลตฟอร์ม Interactive Learning โดยอ้างอิงรูปแบบที่สังเคราะห์จากเว็บต้นแบบ 10 แห่ง (`[Observed]` / `[Inferred]`) และแยกเนื้อหา (Data) ออกจากตัวแสดงผล (Renderer/Solver) อย่างชัดเจน

## เมื่อไหร่ควรใช้ / ไม่ควรใช้

### ควรใช้เมื่อ
- ออกแบบสถาปัตยกรรมข้อมูลและลำดับการสอนของเว็บ Interactive Learning ตั้งแต่ 1 บทเรียน (`engineering-sandbox`) ไปจนถึงคลังหลักสูตรขนาดใหญ่ 30–86 บท (`[Observed]`)
- ต้องเลือกหรือผสมผสาน 4 โหมดการสอน: `step-through`, `explore`, `what-if`, และ `engineering-sandbox`
- ต้องกำหนดกลยุทธ์ URL Routing (`hash`, `path`, `query`, `memory`), `localStorage` persistence, หรือระบบ Lazy i18n (รวม RTL `ar`/`he`)
- ต้องการโครงสร้าง TypeScript/JSON กลางพร้อม script ตรวจความถูกต้องของบทเรียนก่อน build

### ไม่ควรใช้เมื่อ
- ต้องการออกแบบ Visual Renderer เฉพาะโดเมน เช่น shader 3D, circuit solver physics หรือ graph layout algorithm (ให้จับคู่กับสกิลเฉพาะทางด้าน visualization)
- เป็นเว็บ LMS ที่ต้องพึ่ง backend database/authentication/grading server (สถาปัตยกรรมต้นแบบทั้งหมดเป็น 100% Client-Side Static Data `[Observed]`)
- ต้องการเพียงหน้าบทความ static หรือสไลด์ที่ไม่ซิงก์สถานะกับ Stage/Simulator

---

## ขั้นตอนทำงาน

1. **เลือก Pedagogy Mode และ Flow ประจำโดเมน**
   - **`step-through`**: ใช้เมื่อต้องการเล่าเรื่องเป็นลำดับขั้นตายตัว (4–19 ขั้น) พร้อม Semantic Badge (`CONCEPT`, `PROBLEM`, `IDEA`, `TECHNIQUE`, `QUERY`, `SUMMARY`) และ Scene Diffing ซิงก์ Stage + Code + Metrics `[Observed]`
   - **`explore`**: ใช้เมื่อยกเลิก timeline เพื่อให้ผู้เรียนคลิกสำรวจชิ้นส่วน/เฟรม (`Raycaster` / Sidebar) แบบ 2-Way Focus Sync `[Observed]`
   - **`what-if`**: ใช้เมื่อให้ผู้เรียนปรับพารามิเตอร์ที่ปลอดภัย (เช่น inline `button.param` บนโค้ด read-only หรือสวิตช์ fault injection `100–240 V`) เพื่อดูผลลัพธ์แบบ cause-and-effect `[Observed]`
   - **`engineering-sandbox`**: ใช้เมื่อเปิดเข้าสู่ Single-Canvas Simulation ทันทีโดยไม่มีบทเรียน 0/N และไกด์ด้วย prompt ทดลองแบบเปิด (`THINGS TO TRY`) `[Observed]`
   - *แนวทางผสม (Hybrid)*: เว็บจำนวนมากใช้ `step-through` คู่กับ `explore` หรือใช้โครง 4-Tab Inquiry (`OVERVIEW` → `PARTS/PINOUT` → `CONTROLS/TRY` → `MATHS/SPECS`) `[Observed]`

2. **กำหนด Routing, Persistence และ i18n Strategy**
   - อ่านรายละเอียดตารางเปรียบเทียบและข้อควรระวังใน [`references/routing-and-state-patterns.md`](references/routing-and-state-patterns.md) ก่อนตัดสินใจเลือก:
     - **Routing**: Hash (`#/<lesson>/<step>`), Clean Path (`/:lesson/:step` หรือ `/{lang}/{lessonId}`), Query (`URLSearchParams`), หรือ In-Memory SPA
     - **Persistence**: ใช้ Namespace Prefix เฉพาะโปรเจกต์ (`<app>:v1:*`) แยก 4 หมวด (`done`/`progress`, `recent`, `values`, `settings`) `[Observed]`
     - **Lazy i18n**: เลือก strategy ให้เหมาะกับขนาดคลัง (`per-locale-monolith`, `split-core-later`, หรือ `per-lesson-matrix`) และตั้ง `<html dir="rtl">` สำหรับ `ar`/`he` `[Observed]`

3. **สร้าง Curriculum & Lesson Schema**
   - คัดลอกและปรับใช้โครงสร้างจาก [`templates/unified-lesson-schema.ts`](templates/unified-lesson-schema.ts)
   - บังคับให้ทุก entity ใน `scene.entities` มี `id` คงที่ข้าม `steps[]` เพื่อทำ Scene Diff / Raycast sync ได้แบบ 1:1 `[Observed]` / `[Inferred]`
   - แยกข้อความทั้งหมดออกเป็น `titleKey`/`bodyKey` (ห้าม hardcode ข้อความภาษาใดภาษาหนึ่งลงในตรรกะของฉาก) `[Inferred]`
   - กำหนด `fallbackMode: '2d-svg-schematic'` เมื่อใช้ `webgl-3d` และกำหนด `fixedDtSeconds <= 0.1` ในโหมด simulation `[Observed]` / `[Inferred]`

4. **วางกลยุทธ์ Code Splitting & Boot Performance**
   - หากมี > 30 บทเรียน ให้เพิ่ม **Command Search Palette (`⌘K` / `/`)** และแยกโหลดบทเรียนปลายทางหรือฉาก 3D เป็น lazy chunks (`onPreviewLesson` prefetch) `[Observed]`
   - ห้าม pre-render WebGL thumbnails ของทุกบทเรียนแบบ synchronous ตอน boot (`learn-arduino` 16 บท และ `electronics-101` 68 บท เคยติด timeout 9–22 วินาทีบน software WebGL `[Observed]`) ให้ใช้ pre-baked sprite atlas หรือ lazy viewport rendering แทน `[Inferred]`

5. **ตรวจสอบโครงสร้าง JSON ด้วย Validator**
   - รัน [`scripts/validate-lesson.mjs`](scripts/validate-lesson.mjs) กับไฟล์ JSON ที่สร้างขึ้น:
     ```bash
     node scripts/validate-lesson.mjs path/to/course-or-lesson.json
     ```
   - ตรวจให้ผ่านทุก error ก่อนส่งต่อให้ทีม Renderer / UI

---

## สิ่งที่ต้องเตรียม

- **รายการบทเรียน & เป้าหมายการสอน**: แบ่งเป็น Chapters, รายชื่อ Lessons, ระดับความยาก และลำดับ `prerequisites`
- **นิยาม Entities & Connections**: รายชื่อชิ้นส่วน/โหนดพร้อม ID คงที่ (`scene.entities[]`, `scene.connections[]`)
- **Dictionary Keys สำหรับ i18n**: โครงสร้าง key (`meta.titleKey`, `steps[].titleKey`, `bodyKey`) แยกจากโค้ดเอนจิน (ถ้าเริ่มต้นภาษาเดียวให้เตรียม key pattern ไว้รองรับการขยาย `[Inferred]`)
- **รันไทม์สำหรับตรวจสคีมา**: Node.js `>= 18` สำหรับรัน `scripts/validate-lesson.mjs` (Zero external dependencies)

---

## ข้อผิดพลาดที่พบบ่อย

1. **Pre-render 3D Thumbnails พร้อมกันตอนเปิดหน้าเว็บ**: ทำให้ผู้ใช้บนเครื่องสเปกต่ำหรือ headless browser ค้างหน้าโหลด 9–22 วินาที (`learn-arduino`, `electronics-101` `[Observed]`) → *ทางแก้*: ใช้ sprite atlas ที่ bake ล่วงหน้าหรือ render เฉพาะรายการที่มองเห็น
2. **ใช้ Clean Path (`/:lesson/:step`) บน Static Host โดยไม่ตั้ง SPA Rewrite**: กด Refresh หรือเปิดลิงก์ตรงแล้วได้ 404 → *ทางแก้*: ถ้าไม่มีสิทธิ์แก้ server rewrite ให้ใช้ Hash Routing (`#/<lesson>/<step>`) หรือ Query Param แทน `[Inferred]`
3. **ใช้ `localStorage` Key ชื่อกลางๆ (เช่น `progress`, `lang`)**: ข้อมูลชนกับแอปอื่นบนโดเมนเดียวกัน → *ทางแก้*: บังคับตั้ง Namespace Prefix เช่น `my-course:v1:*` `[Observed]` / `[Inferred]`
4. **Metadata ภาษาไม่ตรงกับ Chunk จริง**: มีเมนูเลือกภาษาใน UI แต่ไม่มีไฟล์แปลจริง (พบความไม่สอดคล้องใน `learn-arduino` `[Observed]`/`[Unknown]`) หรือมี chunk แต่ยังปิดด้วย `ready` flag (`byte-sized-algorithms` `[Observed]`/`[Unknown]`) → *ทางแก้*: ผูก build check ตรวจความครบของ locale files กับ `supportedLocales`
5. **ไม่ Clamp ค่า `dt` และไม่มี WebGL Fallback**: เมื่อเฟรมเรตตกสมการ transient ODE เพี้ยน และเมื่อ WebGL ล้มเหลวหน้าจอว่างเปล่า (`how-its-wired`, `spark-to-wheels` มี fallback `3D VIEW UNAVAILABLE` + 2D schematic `[Observed]`) → *ทางแก้*: บังคับ `fixedDtSeconds <= 0.1` และเตรียม 2D fallback เสมอ

---

## เกณฑ์ตรวจว่างานเสร็จ

- [ ] ระบุ `PedagogyMode` ชัดเจนสำหรับทุกบทเรียน (`step-through`, `explore`, `what-if`, หรือ `engineering-sandbox`)
- [ ] เลือก `routingStrategy`, `storage.namespace`, และ `i18n.loadingStrategy` พร้อมเหตุผลรองรับสอดคล้องกับโฮสติ้งและขนาดคลังบทเรียน
- [ ] ข้อความทั้งหมดถูกแยกเป็น i18n keys และ entity IDs คงที่ข้าม `steps[]` / `exploreItems[]` / `parts[]`
- [ ] กำหนด WebGL 2D fallback (ถ้าใช้ 3D) และ `fixedDtSeconds` clamping (ถ้าใช้ simulation)
- [ ] รัน `node scripts/validate-lesson.mjs <file.json>` ผ่านด้วย exit code `0` โดยไม่มี Broken Entity ID, Broken Step Link หรือ Missing Required Field
