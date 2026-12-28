import { type Role } from "../types/index";
import { useState } from "react";
import { Icon } from "../components/ui/Icon";
import { Button, Avatar, Badge, Toggle } from "../components/ui/index";
import { PhotoUploadModal } from "../features/profile/modals";

export function ProfilePage({
  role,
  name,
  photo,
  onSave,
  onPhotoSave,
  toast,
}: {
  role: Role;
  name: string;
  photo?: string;
  onSave: (name: string) => void;
  onPhotoSave: (src?: string) => void;
  toast: (message: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(name);
  const [phone, setPhone] = useState("089 123 4567");
  const [bio, setBio] = useState("");
  const [links, setLinks] = useState(["github.com/nutcha", "linkedin.com/in/nutcha"]);
  const [upload, setUpload] = useState(false);
  const [consents, setConsents] = useState([true, false, true]);
  const id = role === "student" ? "650610234" : "อาจารย์ประจำหลักสูตร";
  const email = role === "student" ? "nutcha_p@cmu.ac.th" : "pimchanok@cmu.ac.th";
  return (
    <div className="content-wrap profile-page">
      <div className="breadcrumb">
        <span>หน้าหลัก</span>
        <Icon name="chevron" size={14} />
        <b>โปรไฟล์ของฉัน</b>
      </div>
      <div className="profile-page-head">
        <div>
          <h1>โปรไฟล์ของฉัน</h1>
          <p>จัดการข้อมูลส่วนตัวและการตั้งค่าความเป็นส่วนตัว</p>
        </div>
        {!editing && (
          <Button icon="edit" onClick={() => setEditing(true)}>
            แก้ไขโปรไฟล์
          </Button>
        )}
      </div>
      <section className="profile-hero card">
        <div className="profile-photo">
          <div className="profile-avatar-wrap">
            <Avatar name={name} size="lg" src={photo} />
            <button onClick={() => setUpload(true)}>
              <Icon name="edit" size={15} />
            </button>
          </div>
          <button onClick={() => setUpload(true)}>เปลี่ยนรูปโปรไฟล์</button>
        </div>
        <div className="profile-identity">
          {editing ? (
            <label className="field">
              <span>ชื่อ–นามสกุล</span>
              <div>
                <input value={draftName} onChange={(event) => setDraftName(event.target.value)} />
              </div>
            </label>
          ) : (
            <h2>{name}</h2>
          )}
          <Badge tone="blue">{role === "student" ? "นักศึกษา" : "อาจารย์"}</Badge>
          <div className="identity-meta">
            <span>
              <Icon name="user" size={16} />
              {id}
            </span>
            <span>
              <Icon name="book" size={16} />
              {role === "student" ? "วิศวกรรมซอฟต์แวร์" : "ภาควิชาวิศวกรรมคอมพิวเตอร์"}
            </span>
          </div>
        </div>
      </section>
      <div className="profile-sections">
        <section className="card profile-section">
          <h2>ติดต่อ</h2>
          <div className="profile-data-row">
            <Icon name="mail" />
            <div>
              <span>อีเมลมหาวิทยาลัย</span>
              <b>{email}</b>
              {editing && (
                <small>
                  <Icon name="lock" size={12} />
                  มาจากบัญชี CMU
                </small>
              )}
            </div>
          </div>
          <div className="profile-data-row">
            <Icon name="user" />
            <div>
              <span>เบอร์โทร</span>
              {editing ? (
                <input value={phone} onChange={(event) => setPhone(event.target.value)} />
              ) : (
                <b>{phone}</b>
              )}
            </div>
          </div>
          {editing && (
            <div className="profile-data-row">
              <Icon name="lock" />
              <div>
                <span>รหัสนักศึกษา/สถานะ</span>
                <b>{id}</b>
                <small>
                  <Icon name="lock" size={12} />
                  มาจากบัญชี CMU
                </small>
              </div>
            </div>
          )}
        </section>
        <section className="card profile-section">
          <h2>ประวัติโดยย่อ</h2>
          {editing ? (
            <div className="bio-editor">
              <textarea
                maxLength={300}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                placeholder="แนะนำตัวคุณสั้น ๆ..."
              />
              <span>{bio.length}/300</span>
            </div>
          ) : (
            <p className={bio ? "" : "empty-copy"}>{bio || "ยังไม่ได้เพิ่มประวัติโดยย่อ"}</p>
          )}
        </section>
        <section className="card profile-section">
          <h2>ลิงก์</h2>
          {links.map((link, i) => (
            <div className="profile-link" key={`${link}-${i}`}>
              <Icon name="arrow" size={17} />
              {editing ? (
                <input
                  value={link}
                  onChange={(event) =>
                    setLinks((items) =>
                      items.map((item, j) => (j === i ? event.target.value : item)),
                    )
                  }
                />
              ) : (
                <a href="#">{link}</a>
              )}
              {editing && (
                <button onClick={() => setLinks((items) => items.filter((_, j) => j !== i))}>
                  <Icon name="x" size={15} />
                </button>
              )}
            </div>
          ))}
          {editing && (
            <button className="add-link" onClick={() => setLinks((items) => [...items, ""])}>
              <Icon name="plus" size={15} />
              เพิ่มลิงก์
            </button>
          )}
        </section>
        <section className="card profile-section consent-profile-section">
          <h2>การตั้งค่าความยินยอม (PDPA)</h2>
          <div className="profile-consent-row">
            <span>
              <b>การยืนยันตัวตนและผลการประเมิน</b>
              <small>จำเป็นต่อการใช้งานระบบ</small>
            </span>
            <Badge tone="green">ยอมรับแล้ว</Badge>
          </div>
          {["การวิเคราะห์ข้อความด้วย AI", "การส่งอีเมลแจ้งเตือน", "ข้อมูลไม่ระบุตัวตนเพื่อการวิจัย"].map(
            (item, i) => (
              <div className="profile-consent-row" key={item}>
                <span>
                  <b>{item}</b>
                  <small>เปลี่ยนแปลงได้ทุกเมื่อ</small>
                </span>
                <Toggle
                  on={consents[i]}
                  setOn={(value) =>
                    setConsents((items) => items.map((current, j) => (j === i ? value : current)))
                  }
                />
              </div>
            ),
          )}
        </section>
      </div>
      {editing && (
        <div className="profile-save-bar">
          <Button
            variant="secondary"
            onClick={() => {
              setDraftName(name);
              setEditing(false);
            }}
          >
            ยกเลิก
          </Button>
          <Button
            onClick={() => {
              onSave(draftName);
              setEditing(false);
              toast("บันทึกโปรไฟล์แล้ว");
            }}
          >
            บันทึก
          </Button>
        </div>
      )}
      {upload && (
        <PhotoUploadModal
          name={name}
          currentPhoto={photo}
          close={() => setUpload(false)}
          apply={(src) => {
            onPhotoSave(src);
            setUpload(false);
            toast(src ? "อัปเดตรูปโปรไฟล์แล้ว" : "ลบรูปโปรไฟล์แล้ว");
          }}
        />
      )}
    </div>
  );
}
