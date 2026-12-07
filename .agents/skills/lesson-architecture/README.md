# Lesson Architecture Skill

## 1. มันคืออะไร
ชุดคู่มือและต้นแบบสำหรับออกแบบ **โครงสร้างหลักสูตรและข้อมูลบทเรียน** ของเว็บสอนแบบ Interactive Learning ที่แยกเนื้อหาออกจากตัวแสดงผลอย่างสมบูรณ์ ครอบคลุม 4 โหมดการสอน (`step-through`, `explore`, `what-if`, `engineering-sandbox`), ระบบ Routing, `localStorage` Persistence และ Lazy i18n `[Observed]` / `[Inferred]`

---

## 2. เหมาะกับงานแบบไหน / ไม่เหมาะกับงานแบบไหน

| เหมาะกับงานแบบไหน | ไม่เหมาะกับงานแบบไหน |
|---|---|
| - แพลตฟอร์มสอนเชิงภาพแบบ Zero-Backend (100% client-side static data) เช่น Algorithms, SQL, System Design, Circuits, Mechanical, Field Guide `[Observed]`<br>- เว็บที่ต้องซิงก์หลายหน้าต่างพร้อมกัน (Stage + Narrative + Code + Metrics) ข้ามลำดับ step<br>- ระบบที่ต้องรองรับหลายภาษาแบบ lazy-load (รวม RTL) และเก็บความคืบหน้าไว้ในเบราว์เซอร์<br>- ผู้ที่ต้องการ Schema กลางพร้อม Validator เช็กความถูกต้องของบทเรียนก่อน Build | - ระบบ LMS ที่มี Backend Auth, Database เก็บเกรด, หรือส่งการบ้านขึ้นเซิร์ฟเวอร์<br>- เว็บสอนเขียนโค้ดแบบ Free-form IDE เต็มรูปแบบ (แนวทางนี้เน้น Constrained Tinkering เช่นปุ่ม `button.param` บนโค้ด read-only `[Observed]`)<br>- การเขียน Physics/Shader/3D Geometry Engine ล้วนๆ (ควรใช้ร่วมกับสกิลหมวด Visualization เฉพาะทาง) |

---

## 3. ตัวอย่างคำสั่งที่ใช้เรียก

คัดลอก Prompt ด้านล่างไปใช้งานได้ทันที:

1. **ออกแบบหลักสูตรใหม่จากศูนย์:**
   > ใช้สกิล `lesson-architecture` ช่วยออกแบบ `CourseManifest` และตัวอย่าง `UnifiedLesson` JSON สำหรับเว็บสอนเรื่อง "พื้นฐาน Docker & Container Networking" จำนวน 12 บท 3 หมวด โดยผสมโหมด `step-through` กับ `explore` ใช้ Hash Routing และตรวจไฟล์ผลลัพธ์ด้วย `scripts/validate-lesson.mjs`

2. **แปลงคอร์สแบบทดลองปรับค่า (`what-if`) พร้อม i18n:**
   > ใช้สกิล `lesson-architecture` ออกแบบโครงสร้างบทเรียนโหมด `what-if` สำหรับสอนวงจร RC Filter โดยใช้ `templates/unified-lesson-schema.ts` กำหนด `fixedDtSeconds`, `controls`, `inlineParams` ในโค้ด read-only, และวางแผน Lazy i18n สำหรับภาษา EN/TH/AR (RTL) ตาม `references/routing-and-state-patterns.md`

3. **วางสถาปัตยกรรม Simulation Sandbox & URL Sync:**
   > ใช้สกิล `lesson-architecture` วางโครงสร้างโหมด `engineering-sandbox` สำหรับซิมูเลชันระบบพลังงานแสงอาทิตย์แบบ Single-Canvas พร้อม `guidedExperiments`, Two-way `URLSearchParams` sync, และ Fallback 2D เมื่อ WebGL ใช้งานไม่ได้

---

## 4. ต้องเตรียมอะไรก่อน

- **โครงสร้างเนื้อหาบทเรียน:** รายการหมวด (Chapters), รายชื่อบท (Lessons), จุดประสงค์การเรียนรู้ และรายการ `entities`/`connections` ที่ต้องการแสดงผล
- **Libraries / Runtime:**
  - การออกแบบและตรวจสคีมาใช้เพียง **TypeScript** (สำหรับอ้างอิง [`templates/unified-lesson-schema.ts`](templates/unified-lesson-schema.ts)) และ **Node.js `>= 18`** (สำหรับรัน [`scripts/validate-lesson.mjs`](scripts/validate-lesson.mjs)) โดยไม่ต้องติดตั้ง npm dependency เพิ่ม
  - *เมื่อนำไปต่อยอดสร้าง UI จริง*: ใช้ SPA framework หรือ Vanilla JS + ตัวแสดงผลที่เหมาะกับฉาก (เช่น SVG/DOM หรือ Three.js WebGL2)
- **Browser & Fallback เมื่อไม่มีของจริง:**
  - รองรับ Modern Browser (ES Modules + `localStorage` + History API)
  - **วิธีทดแทนเมื่อไม่มี WebGL2 / 3D Models:** หากผู้ใช้เปิดบนเครื่องที่ปิด GPU/WebGL หรือยังไม่มีโมเดล 3D ให้เตรียมโหมด `2d-svg-schematic` หรือ `read-only-summary` ที่อ่าน `panels` และ `simulation.controls` ชุดเดียวกันมาแสดงแทน (เหมือนพฤติกรรม `3D VIEW UNAVAILABLE` ที่พบใน `how-its-wired` และ `spark-to-wheels` `[Observed]`)
  - **วิธีทดแทนเมื่อยังไม่มีไฟล์แปลหลายภาษา:** ใช้ Key Pattern (`meta.titleKey`, `steps[].titleKey`) ร่วมกับภาษาเริ่มต้น `en` หรือ `th` ก่อน แล้วค่อยเพิ่ม chunk ภาษาอื่นภายหลังโดยไม่ต้องแก้ตรรกะฉาก `[Inferred]`

---

## 5. ผลลัพธ์ที่จะได้

เมื่อใช้สกิลนี้ (ดูขั้นตอนเต็มใน [`SKILL.md`](SKILL.md)) คุณจะได้:
1. **แผนผัง Pedagogy & Flow** ที่เลือกโหมด (`step-through` / `explore` / `what-if` / `engineering-sandbox`) เหมาะกับบทเรียนแต่ละหมวด
2. **แผนสถาปัตยกรรม Routing, Persistence และ i18n** พร้อม Namespace Prefix และกลยุทธ์ Chunk Splitting ที่ไม่ติดคอขวดตอน boot (อ้างอิง [`references/routing-and-state-patterns.md`](references/routing-and-state-patterns.md))
3. **สเปกข้อมูล JSON/TS ตาม [`templates/unified-lesson-schema.ts`](templates/unified-lesson-schema.ts)** ที่แยกเนื้อหาออกจากตัวแสดงผล 100%
4. **ผลตรวจสอบความสมบูรณ์อัตโนมัติ** จาก [`scripts/validate-lesson.mjs`](scripts/validate-lesson.mjs) ยืนยันว่าไม่มี Entity ID ตกหล่น, Step index ขาดช่วง หรือ Control link เสีย

---

## 6. Visualization และ Element ในหมวดนี้

ตารางสรุปรูปแบบสถาปัตยกรรมจาก **10 เว็บไซต์ต้นแบบ** (ใช้อ้างอิงเป็นแรงบันดาลใจเท่านั้น ห้ามคัดลอกโค้ดหรือเนื้อหา):

| เว็บไซต์ (URL แรงบันดาลใจ) | โหมดการสอนหลัก `[Observed]` | Routing & Persistence `[Observed]` | i18n `[Observed]` |
|---|---|---|---|
| [Backcountry 101](https://backcountry-101.vercel.app/) | Dual: `Step by step` (14) + `Explore` (5) | `?lesson=` + `replaceState`; key `backcountry101.lang` | 21 ภาษา (รวม RTL) lazy chunks |
| [Algo Lab (Byte-Sized Algorithms)](https://byte-sized-algorithms.vercel.app/) | `Step-through` (86 บท · 14 หมวด) | `#/<lesson>/<step>` + `hashchange`; `algolab:*` | 21 ภาษา (`index` + `later` chunks) |
| [Designed to Scale](https://designed-to-scale.vercel.app/) | `Step-through` (40 บท · 9 หมวด) | `#/<slug>/<step>` + `hashchange`; `sdt:*` | 22 ภาษา lazy `lessons-{lang}` |
| [Electronics 101](https://electronics-101-six.vercel.app/) | `What-if` Circuit + 3D/2D Inspector (68 บท) | Hybrid `/#id` → `/id` + `?lang=`; `learn-electronics:*` | 20 ภาษา lazy chunks |
| [ER-6 Terrain Explorer (Fable Rover)](https://fable-rover.vercel.app/) | `Engineering Sandbox` (1 Living Blueprint) | Two-way `URLSearchParams` (ไม่พบ `localStorage` `[Unknown]`) | ภาษาอังกฤษ (`en`) เท่านั้น |
| [How It's Wired](https://how-its-wired.vercel.app/) | `What-if` / Fault Injection (37 บท · 7 หมวด) | Clean Path `/{lang}/{lessonId}` + `?flow=`; `electrical-101:*` | 20 ภาษา + `dir="rtl"` |
| [Learn Arduino](https://learn-arduino-red.vercel.app/) | `What-if` Read-only C++ `button.param` (16 บท) | `#<lesson>` via `replaceState`; `learn-arduino:*` | 21 ภาษาใน metadata *(chunk แยก `[Unknown]`)* |
| [Protocol Explorer](https://protocol-explorer-alpha.vercel.app/) | `Step-through` (`NETWORK`/`SEQUENCE`) + `Explore` (39 บท) | In-Memory SPA; 5 keys `protocol-explorer:*` | 22 ปุ่มภาษา / 18 chunks |
| [Spark to Wheels](https://spark-to-wheels.vercel.app/) | Dual-Pane + `KEY PARTS` + `STEPS` + `Controls` (32 บท) | `#<lesson>`; `spark-to-wheels:settings` + progress | 21 ภาษา (692 `lang×lesson` entries) |
| [Well-Structured Queries](https://well-structured-queries.vercel.app/) | `Step-through` 3 โซน DB→Result→App (57 บท · 278 steps) | Clean Path `/:lesson/:step` (`pushState` + `popstate`); `vsql:*` | 21 ภาษา + `patterns-*.js` |

---

## 7. ข้อจำกัดและความมั่นใจของข้อมูล

- **การสุ่มตรวจบทเรียนและ Locale Chunks (`[Unknown]`):** เว็บที่มีคลังขนาดใหญ่ (เช่น 32–86 บท, 20–22 ภาษา) ถูกตรวจจากหน้าหลัก + สุ่มเปิด 1–3 บทเรียน + สแกน main bundle เท่านั้น จึงยังไม่ได้ทดสอบเปิดทุกบทเรียนและทุกภาษาใน runtime (`byte-sized-algorithms` มี `ready` flag คุมภาษา, `learn-arduino` มีรายชื่อ 21 ภาษาใน metadata แต่ไม่พบ chunk แยกใน entry script)
- **คีย์ Storage ที่ขาดหาย (`[Unknown]`):** ทราบว่า `backcountry-101` มีตัวนับ `0/6` แต่ยังไม่ทราบชื่อ key `localStorage` เฉพาะสำหรับ progress และยังไม่พบการใช้ `localStorage` ใน `fable-rover`
- **สถานะผู้สร้างและลิขสิทธิ์ (`[Observed]` / `[Unknown]`):** 9 จาก 10 เว็บระบุผู้สร้าง `@DilumSanjaya` ชัดเจน ส่วน `fable-rover` ไม่ปรากฏชื่อผู้สร้างในเอกสาร/bundle และยังไม่ยืนยันสถานะ open-source license ของซอร์สโค้ด/เนื้อหาต้นแบบ
- **WebGL Boot & Headless Fallbacks (`[Observed]`):** `learn-arduino` และ `electronics-101` เกิดคอขวดเมื่อ pre-render thumbnail 3D ตอน boot ใน headless Chromium, ส่วน `how-its-wired` และ `spark-to-wheels` เข้าโหมด `3D VIEW UNAVAILABLE` ใน headless จึงสรุปรูปแบบ 3D บางส่วนจาก JS bundle ร่วมด้วย
- **Unified Schema & Validator (`[Inferred]`):** `templates/unified-lesson-schema.ts` และ `scripts/validate-lesson.mjs` เป็นโครงสร้างกลางที่สังเคราะห์ขึ้นใหม่เพื่ออำนวยความสะดวกในการสร้างซ้ำ ไม่ใช่โค้ดต้นฉบับของเว็บใดเว็บหนึ่ง
