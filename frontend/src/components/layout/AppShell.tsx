import { type Role, type Screen } from "../../types/index";
import { type IconName, Icon } from "../ui/Icon";
import { useState } from "react";
import { Logo, Avatar } from "../ui/index";
import { user } from "../../data/user";
import { ProfileModal, GuideModal } from "../../features/profile/modals";

export function Sidebar({
  role,
  screen,
  setScreen,
  setRole,
  mobileOpen,
  closeMobile,
  userName,
  userPhoto,
  pendingCount,
  homeworkFromCourse,
  standaloneResults,
}: {
  role: Role;
  screen: Screen;
  setScreen: (s: Screen) => void;
  setRole: (r: Role) => void;
  mobileOpen: boolean;
  closeMobile: () => void;
  userName: string;
  userPhoto?: string;
  pendingCount: number;
  homeworkFromCourse: boolean;
  standaloneResults: boolean;
}) {
  const studentItems = [
    { label: "วิชาของฉัน", icon: "book" as IconName, screen: "courses" as Screen },
    { label: "การบ้าน", icon: "edit" as IconName, screen: "student-homework" as Screen, count: pendingCount },
    { label: "ผลลัพธ์", icon: "chart" as IconName, screen: "student-results" as Screen },
  ];
  const teacherItems = [
    { label: "งานที่รอตรวจ", icon: "edit" as IconName, screen: "teacher-review-queue" as Screen },
    { label: "รายวิชาของฉัน", icon: "book" as IconName, screen: "courses" as Screen },
  ];
  const items = role === "student" ? studentItems : teacherItems;
  const studentCourseScreens: Screen[] = [
    "student-course",
    "student-members",
    "student-groups",
    "student-tasks",
    ...(homeworkFromCourse ? (["homework-detail"] as const) : []),
    ...(standaloneResults ? [] : (["results", "my-review"] as const)),
    "round-detail",
  ];
  const inStudentCourse = role === "student" && studentCourseScreens.includes(screen);
  const courseSubmenu = [
    { label: "ภาพรวม", screen: "student-course" as Screen },
    { label: "สมาชิกและกลุ่ม", screen: "student-groups" as Screen },
    { label: "การบ้าน", screen: "student-tasks" as Screen },
    { label: "ผลลัพธ์", screen: "results" as Screen },
  ];
  const [profileMenu, setProfileMenu] = useState(false);
  const [profileModal, setProfileModal] = useState<"edit" | "guide" | null>(null);
  return (
    <>
      {mobileOpen && (
        <button className="sidebar-backdrop" onClick={closeMobile} aria-label="ปิดเมนู"></button>
      )}
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="sidebar-head">
          <Logo />
          <button className="mobile-close" onClick={closeMobile}>
            <Icon name="x" />
          </button>
        </div>
        <nav>
          <p className="nav-label">เมนูหลัก</p>
          {items.map((item) => (
            <div className="nav-item-group" key={item.label}>
              <button
                onClick={() => {
                  setScreen(item.screen);
                  closeMobile();
                }}
                className={
                  (screen === item.screen && !(role === "student" && inStudentCourse)) ||
                  (item.screen === "student-homework" && screen === "homework-detail" && !homeworkFromCourse) ||
                  (item.screen === "student-results" && (screen === "results" || screen === "my-review")) ||
                  (role === "teacher" && item.screen === "courses" &&
                    ["teacher-dashboard", "course-settings", "builder", "question-builder", "groups", "members", "responses", "student-detail"].includes(screen))
                    ? "active"
                    : ""
                }
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
                {item.screen === "student-homework" && pendingCount > 0 && <b>{pendingCount}</b>}
              </button>
              {item.screen === "courses" && inStudentCourse && (
                <div className="course-submenu">
                  <button className="course-subject" onClick={() => setScreen("student-course")}>
                    <span>261211</span>
                    <small>การออกแบบซอฟต์แวร์</small>
                  </button>
                  {courseSubmenu.map((subitem) => (
                    <button
                      key={subitem.label}
                      className={
                        screen === subitem.screen ||
                        (subitem.screen === "results" && screen === "my-review") ||
                        (subitem.screen === "student-course" && screen === "round-detail")
                          ? "active"
                          : ""
                      }
                      onClick={() => {
                        setScreen(subitem.screen);
                        closeMobile();
                      }}
                    >
                      <i></i>
                      <span>{subitem.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="sidebar-guide" onClick={() => setProfileModal("guide")}>
            <Icon name="book" size={18} /> คู่มือการใช้งาน
          </button>
          <div className="profile-mini" onClick={() => setScreen("profile")}>
            <Avatar name={userName} src={userPhoto} />
            <div>
              <strong>{userName}</strong>
              <span>{user[role].role}</span>
            </div>
            <button
              aria-label="เมนูผู้ใช้"
              onClick={(event) => {
                event.stopPropagation();
                setProfileMenu((open) => !open);
              }}
            >
              <Icon name="more" size={18} />
            </button>
            {profileMenu && (
              <div className="profile-menu" onClick={(event) => event.stopPropagation()}>
                <button
                  onClick={() => {
                    setScreen("profile");
                    setProfileMenu(false);
                  }}
                >
                  <Icon name="edit" size={16} /> แก้ไขโปรไฟล์
                </button>
                <button
                  onClick={() => {
                    setProfileModal("guide");
                    setProfileMenu(false);
                  }}
                >
                  <Icon name="book" size={16} /> คู่มือการใช้งาน
                </button>
                <button
                  onClick={() => {
                    setProfileMenu(false);
                    closeMobile();
                    setScreen("login");
                  }}
                >
                  <Icon name="logout" size={16} /> ออกจากระบบ
                </button>
              </div>
            )}
          </div>
          <div className="role-switch">
            <span>ดู Prototype ในบทบาท</span>
            <button
              onClick={() => {
                const next = role === "student" ? "teacher" : "student";
                setRole(next);
                setScreen("courses");
              }}
            >
              <Icon name="user" size={16} />
              {role === "student" ? "สลับเป็นอาจารย์" : "สลับเป็นนักศึกษา"}
            </button>
          </div>
        </div>
      </aside>
      {profileModal === "edit" && <ProfileModal role={role} close={() => setProfileModal(null)} />}
      {profileModal === "guide" && <GuideModal role={role} close={() => setProfileModal(null)} />}
    </>
  );
}

export function AppShell({
  role,
  screen,
  setScreen,
  setRole,
  children,
  userName,
  userPhoto,
  pendingCount,
  homeworkFromCourse,
  standaloneResults,
}: {
  role: Role;
  screen: Screen;
  setScreen: (s: Screen) => void;
  setRole: (r: Role) => void;
  children: React.ReactNode;
  userName: string;
  userPhoto?: string;
  pendingCount: number;
  homeworkFromCourse: boolean;
  standaloneResults: boolean;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="app-shell">
      <Sidebar
        role={role}
        screen={screen}
        setScreen={setScreen}
        setRole={setRole}
        mobileOpen={mobileOpen}
        closeMobile={() => setMobileOpen(false)}
        userName={userName}
        userPhoto={userPhoto}
        pendingCount={pendingCount}
        homeworkFromCourse={homeworkFromCourse}
        standaloneResults={standaloneResults}
      />
      <main className="main-area">
        <header className="mobile-top">
          <button onClick={() => setMobileOpen(true)}>
            <Icon name="menu" />
          </button>
          <Logo />
          <button>
            <Icon name="bell" />
          </button>
        </header>
        {children}
      </main>
    </div>
  );
}
