// ============================================================================
// Production Board Templates (Clean — Zero Hardcoded Demo Data)
// ============================================================================

export const BOARD_TEMPLATES = {
  kanban: {
    name: 'Kanban มาตรฐาน (4 คอลัมน์)',
    description: 'เหมาะสำหรับติดตามงานทั่วไปและโปรเจกต์ทีม',
    columns: [
      { id: 'col-todo', title: 'รอทำ (To Do)', emoji: '💡', accent: '#f59e0b' },
      { id: 'col-doing', title: 'กำลังทำ (In Progress)', emoji: '🛠️', accent: '#007aff' },
      { id: 'col-review', title: 'รอตรวจสอบ (Review)', emoji: '🧪', accent: '#a855f7' },
      { id: 'col-done', title: 'เสร็จแล้ว (Done)', emoji: '✅', accent: '#10b981' }
    ]
  },
  sprint: {
    name: 'Sprint & Bug Tracker (5 คอลัมน์)',
    description: 'เหมาะสำหรับทีมพัฒนาซอฟต์แวร์และติดตามบั๊ก',
    columns: [
      { id: 'col-backlog', title: 'Backlog', emoji: '📥', accent: '#64748b' },
      { id: 'col-bug', title: 'บั๊กด่วน', emoji: '🔥', accent: '#ef4444' },
      { id: 'col-fixing', title: 'กำลังแก้', emoji: '🔧', accent: '#007aff' },
      { id: 'col-qa', title: 'QA / เทส', emoji: '🧪', accent: '#a855f7' },
      { id: 'col-done', title: 'ปล่อยใช้งานแล้ว', emoji: '🚀', accent: '#10b981' }
    ]
  },
  creative: {
    name: 'Design & 3D Pipeline (5 คอลัมน์)',
    description: 'เหมาะสำหรับงานออกแบบ UX/UI, 3D Asset และคอนเทนต์',
    columns: [
      { id: 'col-brief', title: 'บรีฟ / คอนเซปต์', emoji: '📝', accent: '#f59e0b' },
      { id: 'col-wip', title: 'กำลังสร้างชิ้นงาน', emoji: '🎨', accent: '#ec4899' },
      { id: 'col-polish', title: 'ปรับรายละเอียด', emoji: '✨', accent: '#8b5cf6' },
      { id: 'col-approve', title: 'รอตรวจอนุมัติ', emoji: '👀', accent: '#0ea5e9' },
      { id: 'col-done', title: 'ส่งมอบแล้ว', emoji: '✅', accent: '#10b981' }
    ]
  },
  blank: {
    name: 'บอร์ดเปล่า (2 คอลัมน์)',
    description: 'เริ่มต้นแบบเรียบง่าย เพิ่มคอลัมน์เองได้อิสระ',
    columns: [
      { id: 'col-todo', title: 'รายการงาน', emoji: '📌', accent: '#007aff' },
      { id: 'col-done', title: 'เสร็จแล้ว', emoji: '✅', accent: '#10b981' }
    ]
  }
};

export const AVATAR_PRESETS = [
  { emoji: '✨', color: '#007aff' },
  { emoji: '🎨', color: '#ec4899' },
  { emoji: '⚙️', color: '#0ea5e9' },
  { emoji: '🧊', color: '#ea580c' },
  { emoji: '🚀', color: '#8b5cf6' },
  { emoji: '🌿', color: '#10b981' },
  { emoji: '🔥', color: '#ef4444' },
  { emoji: '👑', color: '#d97706' }
];
