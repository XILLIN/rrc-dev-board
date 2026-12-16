# Reruncommu Studio — Svelte 5 Liquid Glass Post-it Workspace

แอพบอร์ด Post-it สไตล์ Trello สร้างด้วย **Svelte 5 (Runes) + Vite 6 + Apple Liquid Glass Design + Supabase Realtime**

## ฟีเจอร์หลัก
- **Liquid Glass Design**: Floating Glass Sidebar, Pill Toolbar, Specular Rim Highlights, Ambient Light Orbs และ Post-it กระดาษสีพาสเทลคมชัดอ่านง่าย (รองรับ Accessibility: Reduce Transparency / Contrast / Motion)
- **Login & Register**: รองรับทั้งโหมด Local ใช้งานทันที และ Supabase Auth + RLS
- **Multi-Board & Team Invite Code**: สร้างได้หลายบอร์ดพร้อม 4 เทมเพลตคอลัมน์ + แชร์รหัสเชิญ (`Invite Code`) ให้ทีมเข้ามาร่วมงาน
- **Por (UX/UI) · Syn (Backend/SQL/Perf) · Moomin (3D/Model)**: บอร์ดหลักครบ 53 ระบบ (13 หมวด / 84 โฟลเดอร์) พร้อมหน้า Detail Reader 3 ฝ่าย
- **Theme Studio (Live Preview)**: 6 ธีมสำเร็จรูป + สร้างธีมใหม่ได้เองแบบเห็นผลสดทันที

## การรันบนเครื่อง (Local Dev)
```bash
cp .env.example .env
# ใส่ VITE_SUPABASE_URL และ VITE_SUPABASE_ANON_KEY ใน .env (หรือปล่อยว่างเพื่อใช้โหมด Local)
npm install
npm run dev
```

## การ Deploy ขึ้น GitHub Pages + `.env` Secrets
โปรเจกต์มี GitHub Actions Workflow ใน `.github/workflows/deploy.yml` พร้อมใช้งานแล้ว:
1. ไปที่ GitHub Repo → **Settings → Pages** → เลือก Source เป็น **GitHub Actions**
2. ไปที่ **Settings → Secrets and variables → Actions** → เพิ่ม:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. ทุกครั้งที่ `git push` ขึ้น `main` ระบบจะ `npm run build` พร้อมฉีดค่า `.env` อัตโนมัติโดยไม่ต้อง Commit ไฟล์ `.env` ขึ้น Repo!
