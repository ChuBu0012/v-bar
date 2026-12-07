# Project Rules — Virtual Coffee Bar

## 1. Interactive 2D SVG Discipline

- **High-Contrast Light & Dark Modes**: ใช้ CSS tokens (`var(--color-ink)`, `var(--color-muted)`) และสีน้ำ/กาแฟที่อ่านชัดทั้งพื้นขาว (`#FFFFFF` / `#F5F5F7`) และโหมดมืด (`#090F16` / `#181D24`)
- **Single-Stage Clarity**: แสดงผัง 2D Cross-Section SVG ขนาดใหญ่คมชัดกลางเวที ไม่แสดงซ้ำซ้อนในแผงข้าง
- **Clean Lifecycle**: ยกเลิก `requestAnimationFrame`, event listeners, และ GSAP tweens/matchMedia ทุกครั้งเมื่อ unmount

## 2. UI Warmth & Visual Discipline

- **Warm Specialty Café Vibe**: ใช้พื้นหลังโทนอุ่น (`#FBF7F0` / `#16110E`), ขอบโค้งมน (`12px`–`24px`), และเงาบางนุ่มนวลเพื่อให้ดูอบอุ่น น่ารัก ทันสมัย และไม่อึดอัด
- **Stage-First, Zero Clutter**: เวที 2D เด่นเต็มตา พร้อม Floating Pill Dock ด้านล่าง และ Inspector Drawer ด้านขวาแบบพับ/กางได้ (ซ่อนการ์ดที่ไม่ได้เลือกด้วย `[hidden]`)
- **Final Unslop Pass**: หลังปรับหน้าจอ UI ทุกครั้ง ให้ตรวจด้วย `unslop-ui` เพื่อตัด decorative chrome, badge ที่ไม่จำเป็น, และ copy ส่วนเกินออก
- **Accessibility & Motion**: ปุ่มควบคุมและ Scrubber ต้องรองรับคีย์บอร์ด (`Space`, `←/→`, `Esc`) และเคารพ `prefers-reduced-motion`

## 3. Thai Language & Copywriting

- **Natural Thai (`thai-natural-writing`)**: ใช้ภาษาไทยที่เป็นธรรมชาติ อ่านลื่น เหมือนบาริสต้าอธิบายให้เข้าใจง่าย ไม่ใช้สำนวนแปลตรงจากภาษาอังกฤษ
- **i18n Discipline**: แยกข้อความ UI ทั้งหมดไว้ใน `src/data/i18n/` (`th.ts` / `en.ts`)
