---
name: ui-elements-and-design-system
description: ออกแบบระบบ UI Elements และ Design Tokens สำหรับเว็บ Interactive Learning (dual-pane layout, 3-column workbench, playback controls, step bar, 3D-to-2D callout pins, inline scrubber, light-dark/OKLCH theme, Sans+Mono typography, reduced-motion และ accessibility/ARIA). ใช้เมื่อผู้ใช้ต้องการวาง layout, design system, CSS tokens หรือองค์ประกอบ UI ของเว็บสอนเชิงโต้ตอบ ("UI elements", "design tokens", "dual-pane layout", "playback controls", "callout pins", "inline scrubber", "light/dark theme", "accessibility", "responsive interactive UI", "ออกแบบ UI เว็บสอน", "ระบบสีกระดาษเขียนแบบ").
---

# UI Elements & Design System

ใช้สกิลนี้เพื่อสร้าง **ระบบภาพและชุด UI Components มาตรฐาน** สำหรับแพลตฟอร์ม Interactive Learning โดยกลั่นจากหลักฐานของเว็บต้นแบบ 10 แห่ง (`[Observed]` / `[Inferred]`) ในสไตล์ **Tactile Technical Manual & Inked Blueprint** พร้อมความเข้าถึง (ARIA + Keyboard) และ Dual Reduced-Motion Guard

## เมื่อไหร่ควรใช้ / ไม่ควรใช้

### ควรใช้เมื่อ
- ต้องการวาง **Dual-Pane** (`Stage + Tabbed Inspector + Bottom Dock`) หรือ **3-Column Engineering Workbench** (`Tree + Stage + Inspector`) พร้อมกฎยุบหน้าจอบนมือถือ `[Observed]`
- ต้องการชุด **Design Tokens** โทน Warm Parchment หรือ Blueprint White-Blue ที่รองรับทั้ง Light/Dark (`light-dark()` + OKLCH) และคู่ฟอนต์ **Sans + Monospace** พร้อม `tabular-nums` `[Observed]` `[Inferred]`
- ต้องสร้าง **Common UI Elements** ข้ามโดเมน: Step Bar, Playback Bar, Command Search (`⌘K`), Theme/i18n Switcher, Inline Parameter Scrubbers (`button.param`), 3D-to-2D Callout Pins, หรือ WebGL Fallback Banner `[Observed]`
- ต้องการตรวจเช็ก **Keyboard Shortcuts, ARIA Roles และ `prefers-reduced-motion`** ให้ครบก่อนปล่อยงาน

### ไม่ควรใช้เมื่อ
- ต้องการออกแบบ Data Schema ของบทเรียน, Routing หรือโครงสร้าง i18n JSON (ให้ใช้คู่กับสกิล `lesson-architecture`)
- ต้องการเขียนตรรกะ Visualization เฉพาะทาง เช่น Physics solver, Shader 3D หรือ Circuit nodal analysis (ให้ใช้สกิลหมวด Visualization เฉพาะทางแล้วค่อยนำ UI shell นี้ไปหุ้ม)
- ต้องการหน้า landing page การตลาดทั่วไปที่ไม่มี Stage เชิงโต้ตอบ

---

## ขั้นตอนทำงาน

1. **เลือกโครงสร้าง Workbench Layout และชุด Elements**
   - เปิด [`references/elements-and-tokens-guide.md`](references/elements-and-tokens-guide.md) เพื่อเทียบองค์ประกอบกลุ่มร่วม (**C1–C10**) และกลุ่มเฉพาะโดเมน (**D1–D12**):
     - เลือก **`dual`** (`Stage + 3–4 Tab Inspector + Bottom Dock`) เมื่อเน้นฉาก 3D/วงจรขนาดใหญ่ `[Observed]`
     - เลือก **`triple`** (`Left Curriculum/Systems Tree + Stage + Right Narrative/Inspector`) เมื่อต้องโชว์สารบัญหรือ Telemetry คู่กับ Stage ตลอดเวลา `[Observed]`
   - กำหนด Safe-area ของ **Floating HUD Pill** และส่งกรอบเขตให้ฟังก์ชัน `blockers()` เพื่อกันไม่ให้ Callout Pins หรือ Diagram ซ้อนทับปุ่ม `[Observed]` `[Inferred]`

2. **ตั้งค่าระบบ Design Tokens (`light-dark()` + OKLCH) และ Typography**
   - คัดลอกและปรับแต่ง [`templates/interactive-workbench.css`](templates/interactive-workbench.css) เป็นฐานหลัก (Zero-dependency Vanilla CSS):
     - เลือกพื้นผิวเริ่มต้น: **Warm Parchment** (ค่า default ที่พบใน 9/10 เว็บ) หรือเพิ่ม `data-palette="blueprint"` สำหรับงาน Hex Dump/Network (`protocol-explorer` `[Observed]`)
     - ผูกปุ่มสลับธีมเข้ากับ `:root[data-theme="light" | "dark"]` และ `<meta name="theme-color">` โดยตรวจ `reduceMotion` ก่อนเรียก `document.startViewTransition` `[Observed]`
     - เลือกคู่ฟอนต์จาก 3 Archetypes (`Triad Condensed+Sans+Mono`, `Dual Sans+Mono`, หรือ `Mono-Only`) และใส่ `.tnum` (`tabular-nums`) กับตัวเลข readout สดทุกจุด `[Observed]` `[Inferred]`

3. **ประกอบ Controls และ Feedback Semantics**
   - **Step & Playback**: วาง `.wb-stepbar` (`aria-current="step"`) คู่ `.wb-playback` (`Play/Pause`, `Replay`, `Back/Next`, สปีด `0.5×–2×`) `[Observed]`
   - **Inline Scrubbers & Part Controls**: ใช้ `.wb-param-btn` สำหรับค่าที่แก้ในโค้ด/สูตร read-only (`what-if`), `.wb-scrubber` + `<output class="wb-readout">` สำหรับ slider/range และ `.wb-btn[aria-pressed]` สำหรับ toggles `[Observed]` `[Inferred]`
   - **Callout Pins & Leader Lines**: แยก `.wb-callout-layer` ที่ตั้ง `pointer-events: none` บน wrapper และ `pointer-events: auto` เฉพาะป้าย; สลับ `data-occluded="true"` เมื่อ anchor ถูกวัตถุบัง `[Observed]` `[Inferred]`
   - **Status Badges**: ใช้ `--status-safe` / `warn` / `danger` / `ghost` คู่กับข้อความหรือสัญลักษณ์ (`+`, `~`, ไอคอน) เสมอ `[Observed]` `[Inferred]`

4. **วาง WebGL Fallback และป้องกัน Boot Blocking**
   - เตรียม `.wb-fallback-banner` ภายใน `.wb-stage[data-webgl="unavailable"]` เพื่อให้เนื้อหา 2D/Tabs/Controls ยังใช้งานได้ครบเมื่อ WebGL2 ล้มเหลว `[Observed]`
   - หากมี boot overlay ที่ตั้ง `#app.inert = true` ให้ใส่ fail-safe timeout ปลดล็อก (เช่น 15–20 วินาที) และห้าม pre-render 3D thumbnails พร้อมกันตอน boot (ใช้ pre-baked WebP sprite atlas แทน `[Observed]` `[Inferred]`)

5. **ตรวจสอบ Keyboard, ARIA และ Dual Reduced-Motion Guard**
   - ไล่เช็กคีย์ลัดและ ARIA Checklist ใน [`references/elements-and-tokens-guide.md`](references/elements-and-tokens-guide.md) (ข้อ 6)
   - ทดสอบทั้ง `@media (prefers-reduced-motion: reduce)` และ user toggle `data-reduce-motion="true"` ให้ปรับทั้ง CSS durations และ `rAF`/WAAPI tweens เป็นเกือบทันที (`<= 1ms`) `[Observed]` `[Inferred]`

---

## สิ่งที่ต้องเตรียม

- **ฟอนต์ Self-Hosted (`.woff2`)**: ชุดฟอนต์หลักตามคู่ที่เลือก (เช่น `Barlow Condensed` + `Inter` + `JetBrains Mono`) และ fallback สำหรับ non-Latin / RTL `[Observed]` `[Inferred]`
- **รายการ UI Elements ที่ต้องใช้**: สรุปจากบทเรียนว่าต้องการ Common Patterns ใดบ้าง (C1–C10) และต้องการ Domain-Specific Elements ใดเสริม (D1–D12)
- **เบราว์เซอร์เป้าหมาย**: Modern Browser ที่รองรับ CSS `light-dark()`, OKLCH, `:focus-visible`, `ResizeObserver`, และ `<dialog>` (พร้อม fallback เมื่อไม่ใช้ WebGL2 `[Observed]`)

---

## ข้อผิดพลาดที่พบบ่อย

1. **ใช้เงาฟุ้งและสีขาวจ้าแบบ SaaS แทนพื้นผิวคู่มือเทคนิค**: ทำให้คอนทราสต์ของลายเส้น 2.5D/3D และตัวอักษรขนาดเล็กดูลอย → *ทางแก้*: ใช้โทน Warm Parchment หรือ Blueprint White คู่กับ `--shadow-tactile` แบบ hard-edge และเส้นขอบคม `--stroke-strong` `[Observed]` `[Inferred]`
2. **Callout Pins หรือ Canvas Frame บังการคลิก 3D**: ใส่ overlay ครอบ Stage โดยลืม `pointer-events: none` → *ทางแก้*: ตั้ง `pointer-events: none` บน `.wb-callout-layer`, `.wb-leader-svg` และกรอบตกแต่งทั้งหมด (เหมือน `#frame`/`#crease` ใน `fable-rover` `[Observed]`)
3. **ตัวเลข Telemetry สั่นซ้าย-ขวาขณะ Simulation วิ่ง**: ลืม `tabular-nums` บน Readout/Timer/Step Index → *ทางแก้*: บังคับคลาส `.tnum` (`font-variant-numeric: tabular-nums`) กับตัวเลขที่อัปเดตสดทุกตัว `[Observed]`
4. **ปิดแอนิเมชันแค่ใน CSS แต่ลืม `rAF` / View Transitions**: ผู้ใช้ที่เปิด `Reduce motion` ยังเจอฉากกล้องหมุนหรือ circular theme transition → *ทางแก้*: ผูกตัวแปรเดียวเชื่อมทั้ง `@media (prefers-reduced-motion: reduce)` + ปุ่ม Settings เพื่อข้าม `rAF` tweening และ `startViewTransition` `[Observed]` `[Inferred]`
5. **ไม่ทดสอบ Responsive Collapse จริง**: เขียน rule มือถือไว้แต่ class/attribute ไม่ทำงาน (พบใน `how-its-wired` `html.compact` `[Observed]`) → *ทางแก้*: ใช้ CSS Media Query มาตรฐาน (`<=960px`, `<=640px`) ควบคู่ `ResizeObserver` สำหรับ layout states ที่จำเป็น `[Inferred]`

---

## เกณฑ์ตรวจว่างานเสร็จ

- [ ] เลือก Workbench Layout (`dual` หรือ `triple`) และระบุรายการ C1–C10 / D1–D12 ที่ใช้งานครบถ้วน
- [ ] ใช้ Design Tokens จาก [`templates/interactive-workbench.css`](templates/interactive-workbench.css) ที่รองรับทั้ง Light/Dark (`light-dark()` + `[data-theme]`) และ OKLCH Semantic Colors โดยไม่พึ่งสีอย่างเดียวในการสื่อสถานะ
- [ ] ฟอนต์ตัวเลขสดทั้งหมดใช้ `tabular-nums` และรองรับการยุบหน้าจอบนมือถือ (`<=960px` / `<=640px`) รวมทั้ง RTL (`[dir="rtl"]`) โดยไม่มี Controls หลักตกขอบ
- [ ] Callout layer และกรอบตกแต่งใช้ `pointer-events: none` และมีพื้นที่หลบ HUD Pills รวมถึงมี WebGL fallback banner พร้อมใช้งาน
- [ ] ผ่านการเช็ก Keyboard (`Tab`, `Esc`, `←`/`→`, `Space`, `Cmd/Ctrl+K`), ARIA Roles (`dialog`, `tab`, `aria-pressed`, `aria-current`) และ Dual Reduced-Motion Guard ใน [`references/elements-and-tokens-guide.md`](references/elements-and-tokens-guide.md)
