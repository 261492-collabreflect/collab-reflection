import { type Role } from "../../types/index";
import { useState } from "react";
import { Avatar, Button, Toggle } from "../../components/ui/index";
import { user } from "../../data/user";
import { Icon } from "../../components/ui/Icon";

export function ProfileModal({ role, close }: { role: Role; close: () => void }) {
  const [consents, setConsents] = useState([true, true, false]);
  return (
    <div className="modal-overlay" onClick={close}>
      <div className="profile-modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <Avatar name={user[role].name} size="lg" />
            <span>
              <h2>แก้ไขโปรไฟล์</h2>
              <p>ข้อมูลส่วนตัวและการตั้งค่าความเป็นส่วนตัว</p>
            </span>
          </div>
          <button onClick={close}>
            <Icon name="x" />
          </button>
        </div>
        <div className="profile-modal-body">
          <div className="photo-edit">
            <Avatar name={user[role].name} size="lg" />
            <Button variant="secondary" icon="upload">
              เปลี่ยนรูปโปรไฟล์
            </Button>
          </div>
          <div className="form-grid">
            <label className="field">
              <span>ชื่อ–นามสกุล</span>
              <div>
                <Icon name="user" size={17} />
                <input defaultValue={user[role].name} />
              </div>
            </label>
            <label className="field">
              <span>อีเมล</span>
              <div>
                <Icon name="mail" size={17} />
                <input
                  defaultValue={role === "student" ? "nutcha_p@cmu.ac.th" : "pimchanok@cmu.ac.th"}
                />
              </div>
            </label>
          </div>
          <h3>การตั้งค่าความยินยอม PDPA</h3>
          {["การวิเคราะห์ข้อความด้วย AI", "การส่งอีเมลแจ้งเตือน", "ข้อมูลแบบไม่ระบุตัวตนเพื่อการวิจัย"].map(
            (item, i) => (
              <div className="profile-consent" key={item}>
                <span>{item}</span>
                <Toggle
                  on={consents[i]}
                  setOn={(value) =>
                    setConsents((items) => items.map((current, j) => (j === i ? value : current)))
                  }
                />
              </div>
            ),
          )}
        </div>
        <div className="modal-actions">
          <Button variant="secondary" onClick={close}>
            ยกเลิก
          </Button>
          <Button onClick={close}>บันทึกข้อมูล</Button>
        </div>
      </div>
    </div>
  );
}

export function GuideModal({ role, close }: { role: Role; close: () => void }) {
  const [step, setStep] = useState(0);
  const [search, setSearch] = useState("");
  const guides =
    role === "student"
      ? [
          ["เริ่มต้นใช้งาน", "เข้าร่วมรายวิชาและตรวจสอบงานที่ต้องทำ"],
          ["ทำแบบประเมิน", "ให้คะแนนและเขียนฟีดแบ็กอย่างสร้างสรรค์"],
          ["ดูผลของฉัน", "ทำความเข้าใจคะแนนและวางแผนพัฒนาตนเอง"],
        ]
      : [
          ["สร้างรายวิชา", "ตั้งค่ารายวิชาและนำเข้ารายชื่อนักศึกษา"],
          ["สร้างแบบประเมิน", "ออกแบบคำถามและกำหนดรอบประเมิน"],
          ["ติดตามและเผยแพร่", "ดูสัญญาณสำคัญและเผยแพร่ผลอย่างปลอดภัย"],
        ];
  const matches = guides.filter((guide) => `${guide[0]} ${guide[1]}`.includes(search));
  return (
    <div className="modal-overlay" onClick={close}>
      <div className="guide-modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="round-modal-icon">
              <Icon name="book" />
            </div>
            <span>
              <h2>คู่มือสำหรับ{role === "student" ? "นักศึกษา" : "อาจารย์"}</h2>
              <p>เรียนรู้การใช้งานทีละขั้น</p>
            </span>
          </div>
          <button onClick={close}>
            <Icon name="x" />
          </button>
        </div>
        <div className="guide-body">
          <div className="search-box">
            <Icon name="search" size={17} />
            <input
              placeholder="ค้นหาหัวข้อ..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          {search ? (
            matches.map((guide) => (
              <button className="guide-result" key={guide[0]}>
                <b>{guide[0]}</b>
                <span>{guide[1]}</span>
              </button>
            ))
          ) : (
            <>
              <div className="guide-stepper">
                {guides.map((guide, i) => (
                  <button
                    className={step === i ? "active" : ""}
                    onClick={() => setStep(i)}
                    key={guide[0]}
                  >
                    <span>{i + 1}</span>
                    {guide[0]}
                  </button>
                ))}
              </div>
              <div className="guide-content">
                <div className="tutorial-graphic">
                  <Icon name={step === 2 ? "chart" : step === 1 ? "edit" : "spark"} size={34} />
                </div>
                <h3>{guides[step][0]}</h3>
                <p>{guides[step][1]}</p>
                <div className="guide-tip">
                  <Icon name="info" size={17} />
                  คุณสามารถกลับมาเปิดคู่มือนี้ได้จากเมนูโปรไฟล์ทุกเมื่อ
                </div>
              </div>
            </>
          )}
        </div>
        <div className="modal-actions">
          <Button variant="secondary" onClick={close}>
            ปิด
          </Button>
          {!search && step < guides.length - 1 && (
            <Button onClick={() => setStep((current) => current + 1)}>ถัดไป</Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function PhotoUploadModal({
  name,
  currentPhoto,
  close,
  apply,
}: {
  name: string;
  currentPhoto?: string;
  close: () => void;
  apply: (src?: string) => void;
}) {
  const [zoom, setZoom] = useState(50);
  const [preview, setPreview] = useState(currentPhoto);
  const chooseFile = (file?: File) => {
    if (file) setPreview(URL.createObjectURL(file));
  };
  return (
    <div className="modal-overlay" onClick={close}>
      <div className="photo-modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="round-modal-icon">
              <Icon name="upload" />
            </div>
            <span>
              <h2>เปลี่ยนรูปโปรไฟล์</h2>
              <p>อัปโหลดและจัดตำแหน่งรูปภาพ</p>
            </span>
          </div>
          <button onClick={close}>
            <Icon name="x" />
          </button>
        </div>
        <div className="photo-modal-body">
          <label
            className="photo-drop"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              chooseFile(event.dataTransfer.files[0]);
            }}
          >
            <Icon name="upload" size={25} />
            <b>ลากรูปมาวางที่นี่</b>
            <span>หรือคลิกเพื่อเลือกไฟล์ JPG, PNG</span>
            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={(event) => chooseFile(event.target.files?.[0])}
            />
          </label>
          <div className="crop-preview" style={{ transform: `scale(${0.85 + zoom / 350})` }}>
            <Avatar name={name} size="lg" src={preview} />
          </div>
          <label>
            <span>ซูม</span>
            <input
              type="range"
              min="0"
              max="100"
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
            />
          </label>
        </div>
        <div className="modal-actions">
          <Button variant="danger" onClick={() => apply(undefined)}>
            ลบรูป
          </Button>
          <Button variant="secondary" onClick={close}>
            ยกเลิก
          </Button>
          <Button onClick={() => apply(preview)}>ใช้รูปนี้</Button>
        </div>
      </div>
    </div>
  );
}
