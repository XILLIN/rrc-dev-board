# GlassBoard — Liquid Glass Post-it Workspace

แอพบอร์ด Post-it สไตล์ Trello สำหรับทำงานร่วมกันหลายผู้ใช้ สร้างด้วย **Svelte 5 (Runes) + Vite 6 + Apple Liquid Glass Design + Supabase Auth & Realtime**

## ฟีเจอร์หลัก
- **Liquid Glass Design**: Floating Glass Sidebar, Pill Toolbar, Specular Rim Highlights, Ambient Light Orbs และ Post-it กระดาษสีพาสเทลคมชัดอ่านง่าย (รองรับ Accessibility: Reduce Transparency / Contrast / Motion)
- **Multi-User Auth & Profile**: สมัครสมาชิก / เข้าสู่ระบบด้วยอีเมล พร้อมตั้งชื่อ ตำแหน่ง และไอคอนโปรไฟล์ (แก้ไขได้ตลอดเวลา)
- **Multi-Board & Invite Link/Code**: สร้างได้หลายบอร์ดจาก 4 เทมเพลต (`Kanban`, `Sprint`, `Design & 3D`, `Blank`), แชร์รหัสเชิญ (`GB-XXXXXX`) หรือลิงก์เชิญ (`?join=CODE`), และกำหนดสิทธิ์สมาชิก (`Owner` / `Editor` / `Viewer`)
- **Dynamic Member Filter & Real-time Sync**: มอบหมายงานให้สมาชิกในบอร์ด กรองการ์ดแยกตามคน ติ๊ก Checklist กำหนด Due Date และเห็นเพื่อนร่วมทีมอัปเดตสดทันทีผ่าน Supabase Realtime + Presence
- **Theme Studio (Live Preview)**: 6 ธีมสำเร็จรูป + ออกแบบธีมใหม่ได้เองแบบเห็นผลสดทันที (เลือกเก็บส่วนตัวหรือแชร์สาธารณะได้)

## การรันบนเครื่อง (Local Dev)
```bash
cp .env.example .env
# ใส่ VITE_SUPABASE_URL และ VITE_SUPABASE_ANON_KEY ใน .env (หรือปล่อยว่างเพื่อใช้โหมด Local)
npm install
npm run dev
```

## การตั้งค่าฐานข้อมูล Supabase
นำไฟล์ [`supabase-schema.sql`](./supabase-schema.sql) ไปรันใน **Supabase Dashboard → SQL Editor** เพื่อสร้างตาราง `profiles`, `app_boards`, `app_board_members`, `app_board_activity`, `app_custom_themes`, RLS Policies, RPCs และเปิด Realtime

## การ Deploy ขึ้น GitHub Pages + `.env` Secrets
โปรเจกต์มี GitHub Actions Workflow ใน `.github/workflows/deploy.yml` พร้อมใช้งานแล้ว:
1. ไปที่ GitHub Repo → **Settings → Pages** → เลือก Source เป็น **GitHub Actions**
2. ไปที่ **Settings → Secrets and variables → Actions** → เพิ่ม:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. ทุกครั้งที่ `git push` ขึ้น `main` ระบบจะ `npm run build` พร้อมฉีดค่า `.env` อัตโนมัติโดยไม่ต้อง Commit ไฟล์ `.env` ขึ้น Repo!
