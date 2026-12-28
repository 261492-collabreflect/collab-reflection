import { useState } from "react";
import { type Screen, type Role, type CourseInfo } from "./types/index";
import { type ResultCourse, courses } from "./data/courses";
import { user } from "./data/user";
import { type TeacherReviewNote, dashboardStudents } from "./data/students";
import { type TeacherAssessment, defaultTeacherAssessments } from "./data/assessment";
import { makeStudentHomework, type ReviewDraft, isHomeworkClosed, type StudentHomework } from "./data/homework";
import { Courses } from "./pages/CoursesPage";
import { StudentCourse, StudentMembers, StudentGroups, RoundDetail } from "./pages/student/CoursePages";
import { StudentTasks, HomeworkDetail } from "./pages/student/HomeworkPages";
import { StudentResultsOverview, Results, MyReview } from "./pages/student/ResultPages";
import { TeacherReviewQueue, TeacherDashboard, Responses, StudentDetail } from "./pages/teacher/DashboardPages";
import { CourseSettings, Builder, QuestionBuilder, Members, Groups } from "./pages/teacher/ManagePages";
import { EmptyTeacherCourse } from "./features/course/components";
import { ProfilePage } from "./pages/ProfilePage";
import { Login, PDPA } from "./pages/auth/AuthPages";
import { ReviewWizard, FeedbackTutorial } from "./features/review/components";
import { Toast } from "./components/ui/index";
import { AppShell } from "./components/layout/AppShell";

export default function App() {
  const [screen, changeScreen] = useState<Screen>("login");
  const [resultCourse, setResultCourse] = useState<ResultCourse>(courses[0]);
  const inCourseResults = screen === "results" || screen === "my-review";
  const setScreen = (next: Screen) => {
    if (!inCourseResults && (next === "results" || next === "my-review")) setResultCourse(courses[0]);
    changeScreen(next);
  };
  const [role, setRole] = useState<Role>("student");
  const [profileNames, setProfileNames] = useState({
    student: user.student.name,
    teacher: user.teacher.name,
  });
  const [profilePhotos, setProfilePhotos] = useState<{ student?: string; teacher?: string }>({});
  const [primaryCourseInfo, setPrimaryCourseInfo] = useState<CourseInfo>({
    code: "261211",
    name: "การออกแบบซอฟต์แวร์",
    section: "001",
    semester: "1",
    year: "2568",
    faculty: "วิทยาลัยศิลปะ สื่อ และเทคโนโลยี",
    department: "วิศวกรรมซอฟต์แวร์",
    instructor: "อ.ดร.พิมพ์ชนก แสงแก้ว",
    description:
      "รายวิชาว่าด้วยกระบวนการออกแบบและพัฒนาซอฟต์แวร์ การทำงานร่วมกันเป็นทีม และการสะท้อนผลการเรียนรู้",
  });
  const [additionalCourses, setAdditionalCourses] = useState<ResultCourse[]>([]);
  const [otherCourseInfo, setOtherCourseInfo] = useState<Record<string, CourseInfo>>({});
  const [teacherCourse, setTeacherCourse] = useState<ResultCourse>(courses[0]);
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);
  const [reviewNotes, setReviewNotes] = useState<Record<string, TeacherReviewNote>>({});
  const setReviewNote = (id: string, note: TeacherReviewNote) => setReviewNotes((current) => ({ ...current, [id]: note }));
  const markStudentReviewed = (id: string) => setReviewedIds((ids) => ids.includes(id) ? ids : [...ids, id]);
  const [assessmentLists, setAssessmentLists] = useState<Record<string, TeacherAssessment[]>>({});
  const [editedAssessment, setEditedAssessment] = useState<TeacherAssessment>();
  const primaryCourse = teacherCourse.code === courses[0].code;
  const courseInfo = primaryCourse ? primaryCourseInfo : otherCourseInfo[teacherCourse.code] ?? {
    code: teacherCourse.code, name: teacherCourse.title, section: teacherCourse.section.replace("ตอน ", ""),
    semester: "1", year: "2568", faculty: "", department: "", instructor: "", description: "",
  };
  const assessments = assessmentLists[teacherCourse.code] ?? (primaryCourse ? defaultTeacherAssessments : []);
  const teacherCourses = [...courses, ...additionalCourses].map((course) => {
    const info = course.code === courses[0].code ? primaryCourseInfo : otherCourseInfo[course.code];
    return info ? { ...course, title: info.name, section: `ตอน ${info.section}` } : course;
  });
  const openCourse = (course: ResultCourse) => {
    if (role === "student") {
      setScreen("student-course");
      return;
    }
    setTeacherCourse(course);
    setScreen("teacher-dashboard");
  };
  const [tutorial, setTutorial] = useState(false);
  const [tutorialSeen, setTutorialSeen] = useState(false);
  const [homework] = useState(makeStudentHomework);
  const [submittedHomework, setSubmittedHomework] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, ReviewDraft>>({});
  const [selectedHomeworkId, setSelectedHomeworkId] = useState(homework[0].id);
  const [homeworkReturn, setHomeworkReturn] = useState<"student-homework" | "student-tasks" | "student-course">("student-homework");
  const selectedHomework = homework.find((task) => task.id === selectedHomeworkId) ?? homework[0];
  const pendingCount = homework.filter((task) => !isHomeworkClosed(task) && !submittedHomework.includes(task.id)).length;
  const openHomework = (task: StudentHomework, from: typeof homeworkReturn) => {
    setSelectedHomeworkId(task.id);
    setHomeworkReturn(from);
    setScreen("homework-detail");
  };
  const [toast, setToast] = useState("");
  const showToast = (s: string) => {
    setToast(s);
    window.setTimeout(() => setToast(""), 3500);
  };
  const content = (() => {
    if (screen === "courses")
      return (
        <Courses
          role={role}
          openCourse={openCourse}
          teacherCourses={teacherCourses}
          onCreateCourse={(course) => setAdditionalCourses((current) => [...current, course])}
          toast={showToast}
          pendingCount={pendingCount}
          openHomework={() => setScreen("student-homework")}
        />
      );
    if (screen === "student-course")
      return (
        <StudentCourse
          setScreen={setScreen}
          task={homework[0]}
          submitted={submittedHomework.includes(homework[0].id)}
          openTask={() => openHomework(homework[0], "student-course")}
        />
      );
    if (screen === "student-members") return <StudentMembers setScreen={setScreen} />;
    if (screen === "student-groups")
      return <StudentGroups setScreen={setScreen} toast={showToast} />;
    if (screen === "student-tasks" || screen === "student-homework")
      return (
        <StudentTasks
          key={screen}
          setScreen={setScreen}
          tasks={screen === "student-homework" ? homework : homework.filter((task) => task.course.code === courses[0].code)}
          submitted={submittedHomework}
          drafts={drafts}
          openTask={(task) => openHomework(task, screen)}
          allCourses={screen === "student-homework"}
        />
      );
    if (screen === "homework-detail")
      return (
        <HomeworkDetail
          goBack={() => setScreen(homeworkReturn)}
          task={selectedHomework}
          submitted={submittedHomework.includes(selectedHomework.id)}
          draft={drafts[selectedHomework.id]}
          startReview={() => (tutorialSeen ? setScreen("review") : setTutorial(true))}
        />
      );
    if (screen === "round-detail") return <RoundDetail setScreen={setScreen} />;
    if (screen === "student-results")
      return <StudentResultsOverview openResult={(course) => {
        setResultCourse(course);
        changeScreen("results");
      }} />;
    if (screen === "results") return <Results key={resultCourse.code} course={resultCourse} setScreen={setScreen} />;
    if (screen === "my-review") return <MyReview course={resultCourse} setScreen={setScreen} />;
    if (screen === "teacher-review-queue")
      return <TeacherReviewQueue course={primaryCourseInfo} reviewedIds={reviewedIds} markReviewed={markStudentReviewed} notes={reviewNotes} setNote={setReviewNote} />;
    if (screen === "teacher-dashboard")
      return <TeacherDashboard
        key={teacherCourse.code}
        setScreen={setScreen}
        toast={showToast}
        course={courseInfo}
        students={primaryCourse ? dashboardStudents : []}
        reviewedIds={reviewedIds}
        markReviewed={markStudentReviewed}
        notes={reviewNotes}
        setNote={setReviewNote}
      />;
    if (screen === "course-settings")
      return (
        <CourseSettings
          setScreen={setScreen}
          toast={showToast}
          initialCourse={courseInfo}
          saveCourse={(info) => primaryCourse ? setPrimaryCourseInfo(info) : setOtherCourseInfo((current) => ({ ...current, [teacherCourse.code]: info }))}
        />
      );
    if (screen === "builder") return <Builder
      key={teacherCourse.code}
      setScreen={setScreen}
      toast={showToast}
      course={courseInfo}
      assessments={assessments}
      addAssessment={(assessment) => setAssessmentLists((lists) => ({
        ...lists, [teacherCourse.code]: [...(lists[teacherCourse.code] ?? assessments), assessment],
      }))}
      editAssessment={(assessment) => { setEditedAssessment(assessment); setScreen("question-builder"); }}
    />;
    if (screen === "question-builder")
      return <QuestionBuilder setScreen={setScreen} toast={showToast} course={courseInfo} assessment={editedAssessment ?? defaultTeacherAssessments[0]} />;
    if (screen === "responses") return primaryCourse ? <Responses setScreen={setScreen} toast={showToast} course={courseInfo} /> : <EmptyTeacherCourse course={courseInfo} section="ผลลัพธ์" setScreen={setScreen} />;
    if (screen === "members") return <Members setScreen={setScreen} toast={showToast} />;
    if (screen === "groups") return primaryCourse ? <Groups setScreen={setScreen} course={courseInfo} /> : <EmptyTeacherCourse course={courseInfo} section="สมาชิกและกลุ่ม" setScreen={setScreen} />;
    if (screen === "student-detail")
      return <StudentDetail setScreen={setScreen} toast={showToast} />;
    if (screen === "profile")
      return (
        <ProfilePage
          role={role}
          name={profileNames[role]}
          photo={profilePhotos[role]}
          onSave={(name) => setProfileNames((names) => ({ ...names, [role]: name }))}
          onPhotoSave={(src) => setProfilePhotos((photos) => ({ ...photos, [role]: src }))}
          toast={showToast}
        />
      );
    return (
      <Courses
        role={role}
        openCourse={openCourse}
        teacherCourses={teacherCourses}
        onCreateCourse={(course) => setAdditionalCourses((current) => [...current, course])}
        toast={showToast}
        pendingCount={pendingCount}
        openHomework={() => setScreen("student-homework")}
      />
    );
  })();

  if (screen === "login")
    return (
      <Login onLogin={() => {
        setRole("student");
        setScreen("pdpa");
      }} />
    );
  if (screen === "pdpa") return <PDPA onConfirm={() => setScreen("courses")} />;
  if (screen === "review")
    return (
      <>
        <ReviewWizard
          task={selectedHomework}
          draft={drafts[selectedHomework.id]}
          onSave={(draft) => {
            setDrafts((current) => ({ ...current, [selectedHomework.id]: draft }));
            showToast("บันทึกแบบร่างแล้ว");
          }}
          onExit={() => setScreen("homework-detail")}
          onSubmitted={() => {
            if (isHomeworkClosed(selectedHomework)) {
              setScreen("homework-detail");
              return;
            }
            setSubmittedHomework((current) => [...current, selectedHomework.id]);
            setScreen(homeworkReturn);
            showToast("ส่งแบบประเมินเรียบร้อยแล้ว");
          }}
        />
        {toast && <Toast message={toast} close={() => setToast("")} />}
      </>
    );
  return (
    <AppShell
      role={role}
      screen={screen}
      setScreen={setScreen}
      setRole={setRole}
      userName={profileNames[role]}
      userPhoto={profilePhotos[role]}
      pendingCount={pendingCount}
      homeworkFromCourse={homeworkReturn !== "student-homework"}
      standaloneResults={resultCourse.code !== courses[0].code}
    >
      {content}
      {tutorial && (
        <FeedbackTutorial
          onClose={() => setTutorial(false)}
          onStart={() => {
            setTutorial(false);
            setTutorialSeen(true);
            setScreen("review");
          }}
        />
      )}
      {toast && <Toast message={toast} close={() => setToast("")} />}
    </AppShell>
  );
}
