import { useState, useRef } from "react";
import { tutorialSteps, dimensions } from "../../data/assessment";
import { Icon } from "../../components/ui/Icon";
import { Button, Logo, Avatar, Badge } from "../../components/ui/index";
import { type StudentHomework, type ReviewDraft } from "../../data/homework";

export function FeedbackTutorial({ onClose, onStart }: { onClose: () => void; onStart: () => void }) {
  const [step, setStep] = useState(0);
  const current = tutorialSteps[step];
  return (
    <div className="modal-overlay">
      <div className="tutorial-modal" role="dialog" aria-modal="true">
        <button className="modal-x" onClick={onClose}>
          <Icon name="x" />
        </button>
        <div className="tutorial-top">
          <div className="tutorial-graphic">
            <Icon name={current.kind === "privacy" ? "shield" : "spark"} size={34} />
            <span></span>
            <i></i>
          </div>
          <div className="stepper">
            {tutorialSteps.map((_, i) => (
              <span key={i} className={i <= step ? "active" : ""}></span>
            ))}
          </div>
          <small>
            ขั้นที่ {step + 1} จาก {tutorialSteps.length}
          </small>
        </div>
        <div className="tutorial-content">
          <h2>{current.title}</h2>
          <p>{current.desc}</p>
          {current.kind === "intro" && (
            <div className="quote-box">
              “ฟีดแบ็กที่ดี ไม่ได้บอกแค่ว่าเกิดอะไรขึ้น แต่ช่วยให้เรารู้ว่าจะก้าวต่อไปอย่างไร”
            </div>
          )}
          {current.kind === "principles" && (
            <div className="principles">
              {[
                ["1", "เจาะจงพฤติกรรม", "พูดถึงสิ่งที่สังเกตเห็นได้จริง"],
                ["2", "ไม่ตัดสินตัวบุคคล", "แยกพฤติกรรมออกจากคุณค่าของคน"],
                ["3", "เสนอแนวทางปรับปรุง", "บอกสิ่งที่อยากเห็นในครั้งถัดไป"],
              ].map((x) => (
                <div key={x[0]}>
                  <span>{x[0]}</span>
                  <p>
                    <b>{x[1]}</b>
                    <small>{x[2]}</small>
                  </p>
                </div>
              ))}
            </div>
          )}
          {current.kind === "example" && (
            <div className="example-grid">
              <div className="bad">
                <b>
                  <Icon name="x" size={17} />
                  ยังไม่สร้างสรรค์
                </b>
                <p>“ไม่ค่อยช่วยงานเลย ทำให้คนอื่นต้องเหนื่อย”</p>
              </div>
              <div className="good">
                <b>
                  <Icon name="check" size={17} />
                  สร้างสรรค์กว่า
                </b>
                <p>
                  “ในช่วงทำรายงาน งานส่วนที่รับผิดชอบส่งช้ากว่ากำหนด หากแจ้งทีมล่วงหน้า เราจะช่วยกันวางแผนได้ดีขึ้น”
                </p>
              </div>
            </div>
          )}
          {current.kind === "privacy" && (
            <div className="privacy-large">
              <Icon name="lock" size={27} />
              <div>
                <b>ไม่เปิดเผยชื่อผู้ประเมิน</b>
                <span>เพื่อนจะเห็นเฉพาะข้อความและคะแนนโดยรวม โดยไม่เห็นว่าใครเป็นผู้ให้</span>
              </div>
            </div>
          )}
        </div>
        <div className="tutorial-footer">
          <label>
            <input type="checkbox" /> ไม่ต้องแสดงคำแนะนำนี้อีก
          </label>
          <div>
            <button className="skip" onClick={onClose}>
              ข้าม
            </button>
            {step < 3 ? (
              <Button onClick={() => setStep((s) => s + 1)}>
                ถัดไป <Icon name="arrow" size={17} />
              </Button>
            ) : (
              <Button onClick={onStart}>เข้าใจแล้ว เริ่มประเมิน</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ReviewWizard({
  task,
  draft,
  onSave,
  onExit,
  onSubmitted,
}: {
  task: StudentHomework;
  draft?: ReviewDraft;
  onSave: (draft: ReviewDraft) => void;
  onExit: () => void;
  onSubmitted: () => void;
}) {
  const reviewMembers = task.members;
  const [step, setStep] = useState(draft?.step ?? 1);
  const [ratings, setRatings] = useState<Record<string, number>>(draft?.ratings ?? {});
  const [texts, setTexts] = useState<Record<string, string>>(draft?.texts ?? {});
  const [confirm, setConfirm] = useState(false);
  const [attemptedNext, setAttemptedNext] = useState<number | null>(null);
  const [rubricOpen, setRubricOpen] = useState(true);
  const questionContent = useRef<HTMLDivElement>(null);
  const isSummary = step === 8;
  const dim = dimensions[Math.min(step - 1, 4)];
  const saveDraft = () => onSave({ step, ratings, texts });
  const questions = [1, 2, 3, 4, 5, 6, 7].map((number) => ({
    number,
    done: reviewMembers.every((_, i) =>
      number <= 5 ? !!ratings[`${number}-${i}`] : !!texts[`${number}-${i}`]?.trim(),
    ),
  }));
  const firstIncomplete = questions.find((question) => !question.done)?.number;
  const completedCount = questions.filter((question) => question.done).length;
  const percent = Math.round((completedCount / questions.length) * 100);
  return (
    <div className="review-page">
      <header className="review-header">
        <Logo />
        <div>
          <b>{task.course.code} {task.course.title}</b>
          <span>แบบประเมินรอบที่ {task.round}</span>
        </div>
        <div className="review-header-actions">
          <Button variant="secondary" icon="file" onClick={saveDraft}>
            บันทึกแบบร่าง
          </Button>
          <Button variant="ghost" onClick={onExit}>
            ออก
          </Button>
        </div>
      </header>
      <div className="review-progress">
        <div className="review-breadcrumb">
          <button onClick={onExit}>รายละเอียดการบ้าน</button>
          <Icon name="chevron" size={12} />
          <b>รอบที่ {task.round}</b>
        </div>
        <div>
          <span>{isSummary ? "ตรวจสอบก่อนส่ง" : `ข้อ ${step} จาก 7`}</span>
          <b>{percent}%</b>
        </div>
        <div>
          <span style={{ width: `${percent}%` }}></span>
        </div>
        <p>
          <Icon name="info" size={14} />
          กดบันทึกแบบร่างหากต้องการกลับมาทำต่อ
        </p>
      </div>
      <main className={`review-wrap${isSummary ? "" : " review-with-tracker"}`}>
        {!isSummary && (
          <nav className="question-tracker" aria-label="รายการข้อแบบประเมิน">
            <p className="tracker-progress" aria-live="polite">
              ตอบแล้ว <strong>{completedCount}/{questions.length}</strong>
            </p>
            <ol>
              {questions.map(({ number, done }) => {
                const current = step === number;
                const label = `ข้อ ${number} · ${done ? "ตอบครบแล้ว" : "ยังตอบไม่ครบ"}`;
                return (
                  <li key={number}>
                    <button
                      type="button"
                      className="tracker-step"
                      aria-label={label}
                      aria-current={current ? "step" : undefined}
                      title={label}
                      onClick={() => {
                        setStep(number);
                        setAttemptedNext(null);
                        questionContent.current?.focus();
                      }}
                    >
                      {number}
                      {done && <span className="tracker-check" aria-hidden="true"><Icon name="check" size={12} /></span>}
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
        <div className="min-w-0" ref={questionContent} tabIndex={-1} role="region" aria-label={isSummary ? "ตรวจสอบก่อนส่ง" : `คำถามข้อ ${step}`}>
        {!isSummary && step <= 5 && (
          <>
            <div className="question-head">
              <span>มิติที่ {step}</span>
              <h1>{dim[0]}</h1>
              <p>{dim[1]}</p>
            </div>
            <button className="rubric-toggle" onClick={() => setRubricOpen((open) => !open)}>
              <span>รูบริกระดับคะแนน 1 / 3 / 5</span>
              <Icon name="chevron" size={17} />
            </button>
            {rubricOpen && (
              <div className="level-guide">
                {[
                  [1, dim[2]],
                  [3, dim[3]],
                  [5, dim[4]],
                ].map(([n, t]) => (
                  <div key={n}>
                    <b>{n}</b>
                    <span>
                      <strong>ระดับ {n}</strong>
                      {t}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <p className="between-note">
              <Icon name="info" size={17} />
              ระดับ 2 และ 4 ใช้เมื่อพฤติกรรมอยู่ระหว่างระดับข้างเคียง
            </p>
            <div className="rating-card">
              <div className="rating-head">
                <span>สมาชิกในทีม</span>
                <div>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <b key={n}>{n}</b>
                  ))}
                </div>
              </div>
              {reviewMembers.map((m, i) => (
                <div
                  className={`rating-row ${i === 0 ? "self" : ""} ${attemptedNext === step && !ratings[`${step}-${i}`] ? "missing" : ""}`}
                  key={m}
                >
                  <div>
                    <Avatar name={m} color={["blue", "purple", "green", "orange"][i]} size="sm" />
                    <span>
                      <b>{m}</b>
                      {i === 0 ? <small>ตัวคุณเอง</small> : <em>สมาชิกทีม</em>}
                    </span>
                  </div>
                  <div className="score-buttons">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() => setRatings((r) => ({ ...r, [`${step}-${i}`]: n }))}
                        className={ratings[`${step}-${i}`] === n ? "selected" : ""}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
        {!isSummary && step >= 6 && (
          <div className="writing-column">
            <div className="question-head">
              <span>คำถามเขียนตอบ {step - 5} จาก 2</span>
              <h1>{step === 6 ? "จุดแข็งที่คุณชื่นชม" : "สิ่งที่อยากให้ปรับเพื่อเติบโต"}</h1>
              <p>
                {step === 6
                  ? "บอกสิ่งที่เพื่อนทำได้ดี พร้อมยกตัวอย่างพฤติกรรมที่คุณสังเกตเห็น"
                  : "เสนอแนวทางที่เฉพาะเจาะจงและนำไปปรับใช้ได้"}
              </p>
            </div>
            <div className="writing-tip">
              <Icon name="spark" />
              <div>
                <b>เคล็ดลับการเขียนอย่างสร้างสรรค์</b>
                <span>พูดถึงพฤติกรรมที่สังเกตเห็น ไม่ตัดสินตัวบุคคล และเสนอแนวทางที่ทำได้จริง</span>
              </div>
            </div>
            <div className="text-rating-card">
              {reviewMembers.map((member, i) => (
                <article
                  className={
                    attemptedNext === step && !texts[`${step}-${i}`]?.trim() ? "missing" : ""
                  }
                  key={member}
                >
                  <div className="single-member-head">
                    <Avatar
                      name={member}
                      color={["blue", "purple", "green", "orange"][i]}
                      size="sm"
                    />
                    <div>
                      <b>{member}</b>
                      <span>{i === 0 ? "ประเมินตนเอง" : "สมาชิกในทีม"}</span>
                    </div>
                    {i === 0 && <Badge tone="blue">ตัวคุณเอง</Badge>}
                  </div>
                  <div className="large-textarea">
                    <textarea
                      maxLength={500}
                      value={texts[`${step}-${i}`] || ""}
                      onChange={(event) =>
                        setTexts((current) => ({
                          ...current,
                          [`${step}-${i}`]: event.target.value,
                        }))
                      }
                      placeholder={step === 6 ? "สิ่งที่ฉันชื่นชมคือ..." : "ครั้งถัดไป ฉันอยากเห็น..."}
                    />
                    <span>{(texts[`${step}-${i}`] || "").length}/500</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
        {isSummary && (
          <div className="summary-page">
            <div className="summary-icon">
              <Icon name="check" size={30} />
            </div>
            <h1>ตรวจสอบก่อนส่งแบบประเมิน</h1>
            <p>คุณตอบครบทั้ง 7 ขั้นแล้ว กรุณาตรวจสอบความเรียบร้อยก่อนส่ง</p>
            <div className="summary-card">
              {[...dimensions.map((dimension) => dimension[0]), "จุดแข็งที่คุณชื่นชม", "สิ่งที่อยากให้ปรับ"].map(
                (title, i) => (
                  <div key={title}>
                    <span>
                      <Icon name={i < 5 ? "chart" : "edit"} />
                      <small>ข้อ {i + 1}</small>
                      {title}
                    </span>
                    <button onClick={() => setStep(i + 1)}>แก้ไข</button>
                  </div>
                ),
              )}
            </div>
            <div className="privacy-submit">
              <Icon name="shield" />
              <div>
                <b>ชื่อของคุณจะไม่ถูกแสดงต่อผู้ถูกประเมิน</b>
                <span>คำตอบจะถูกนำเสนอแบบไม่ระบุตัวตนเมื่ออาจารย์เผยแพร่ผล</span>
              </div>
            </div>
          </div>
        )}
        {(!isSummary || isSummary) && (
          <div className="review-nav">
            <Button
              variant="secondary"
              onClick={() => {
                if (step === 1) {
                  saveDraft();
                  onExit();
                } else setStep((s) => s - 1);
              }}
            >
              {step === 1 ? "บันทึกและออก" : "ย้อนกลับ"}
            </Button>
            {isSummary ? (
              <Button icon="send" onClick={() => setConfirm(true)}>
                ส่งแบบประเมิน
              </Button>
            ) : (
              <Button
                onClick={() => {
                  const complete = questions[step - 1]?.done;
                  if (!complete) setAttemptedNext(step);
                  else {
                    setAttemptedNext(null);
                    if (step === 7 && firstIncomplete) {
                      setStep(firstIncomplete);
                      setAttemptedNext(firstIncomplete);
                    } else setStep((s) => s + 1);
                  }
                }}
              >
                ถัดไป <Icon name="arrow" size={17} />
              </Button>
            )}
          </div>
        )}
        </div>
      </main>
      {confirm && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <div className="confirm-icon">
              <Icon name="send" />
            </div>
            <h2>ยืนยันการส่งแบบประเมิน?</h2>
            <p>เมื่อส่งแล้วจะไม่สามารถแก้ไขคำตอบได้ กรุณาตรวจสอบว่าคุณพร้อมส่ง</p>
            <div className="privacy-inline">
              <Icon name="lock" />
              <span>ชื่อของคุณจะไม่ถูกแสดงต่อผู้ถูกประเมิน</span>
            </div>
            <div>
              <Button variant="secondary" onClick={() => setConfirm(false)}>
                กลับไปตรวจสอบ
              </Button>
              <Button onClick={onSubmitted}>ยืนยันและส่ง</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
