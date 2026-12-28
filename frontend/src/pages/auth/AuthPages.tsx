import { Logo, Badge, Avatar, Button, Toggle } from "../../components/ui/index";
import { Icon } from "../../components/ui/Icon";
import { useState } from "react";

export function Login({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="login-page">
      <section className="login-art">
        <Logo />
        <div className="art-copy">
          <Badge>พื้นที่ปลอดภัยสำหรับการเติบโต</Badge>
          <h1>
            ทุกเสียงสะท้อน
            <br />
            <span>สร้างทีมที่ดีขึ้น</span>
          </h1>
          <p>เปลี่ยนประสบการณ์ทำงานกลุ่ม ให้เป็นการเรียนรู้ที่วัดผลได้ ด้วย Peer Review ที่โปร่งใสและสร้างสรรค์</p>
        </div>
        <div className="illustration" aria-label="ภาพประกอบนักศึกษาทำงานร่วมกัน">
          <div className="float-card fc-one">
            <span className="mini-icon">
              <Icon name="check" size={15} />
            </span>
            <div>
              <b>ฟีดแบ็กที่สร้างสรรค์</b>
              <small>ช่วยให้ทีมเติบโตไปด้วยกัน</small>
            </div>
          </div>
          <div className="float-card fc-two">
            <div className="avatars">
              <Avatar name="นัท" size="sm" />
              <Avatar name="มิ้น" color="purple" size="sm" />
              <Avatar name="กัน" color="green" size="sm" />
            </div>
            <small>สมาชิกในทีม 4 คน</small>
          </div>
          <div className="people-scene">
            <div className="person person-a">
              <i></i>
              <b></b>
            </div>
            <div className="person person-b">
              <i></i>
              <b></b>
            </div>
            <div className="person person-c">
              <i></i>
              <b></b>
            </div>
            <div className="table-shape"></div>
            <div className="laptop">
              <span></span>
            </div>
          </div>
        </div>
        <p className="art-footer">พัฒนาขึ้นเพื่อการเรียนรู้ในมหาวิทยาลัย</p>
      </section>
      <section className="login-side">
        <div className="login-card">
          <div className="mobile-logo">
            <Logo />
          </div>
          <div className="welcome-icon">
            <Icon name="spark" size={24} />
          </div>
          <h2>ยินดีต้อนรับ</h2>
          <p>เข้าสู่ระบบเพื่อเริ่มสะท้อนและพัฒนาการทำงานเป็นทีม</p>
          <Button className="cmu-btn" onClick={onLogin}>
            <span className="cmu-mark">CMU</span>เข้าสู่ระบบด้วย CMU Account
          </Button>
          <p className="cmu-login-note">
            โหมดทดลอง: ยังไม่ได้เชื่อมต่อการยืนยันตัวตนหรือการตรวจสอบบทบาทจากอีเมล CMU
          </p>
          <p className="terms">
            การเข้าสู่ระบบถือว่าคุณยอมรับ <a href="#">ข้อกำหนดการใช้งาน</a> และ{" "}
            <a href="#">นโยบายความเป็นส่วนตัว</a>
          </p>
        </div>
      </section>
    </div>
  );
}

export function PDPA({ onConfirm }: { onConfirm: () => void }) {
  const [requiredConsent, setRequiredConsent] = useState([false, false]);
  const [optionalConsent, setOptionalConsent] = useState([false, false, false]);
  const required = [
    ["shield", "การยืนยันตัวตนและการจัดการบัญชี", "เพื่อให้คุณเข้าสู่ระบบและใช้งานฟีเจอร์ต่าง ๆ ได้อย่างปลอดภัย"],
    [
      "file",
      "การเก็บผลการประเมินเพื่อใช้ในรายวิชา",
      "ผลประเมินจะถูกใช้โดยอาจารย์ผู้สอนเพื่อสนับสนุนการเรียนรู้ในรายวิชา",
    ],
  ] as const;
  const options = [
    ["spark", "การวิเคราะห์ข้อความด้วย AI", "ช่วยแนะนำและปรับถ้อยคำให้เป็นฟีดแบ็กที่สร้างสรรค์มากขึ้น"],
    ["bell", "การส่งอีเมลแจ้งเตือน", "รับการแจ้งเตือนเมื่อใกล้ถึงกำหนดส่งหรือเมื่อมีการเผยแพร่ผล"],
    ["chart", "การวิจัยและพัฒนาระบบ", "ใช้ข้อมูลแบบไม่ระบุตัวตนเพื่อพัฒนาคุณภาพการเรียนการสอน"],
  ] as const;
  return (
    <div className="consent-page">
      <header>
        <Logo />
        <span>
          <Icon name="shield" size={17} /> ข้อมูลของคุณได้รับการปกป้อง
        </span>
      </header>
      <main className="consent-wrap">
        <div className="consent-title">
          <div className="title-icon">
            <Icon name="shield" size={29} />
          </div>
          <div>
            <span>ความเป็นส่วนตัวของคุณสำคัญกับเรา</span>
            <h1>
              ก่อนเริ่มใช้งาน เราขอความยินยอม
              <br />
              ในการใช้ข้อมูลของคุณ
            </h1>
            <p>โปรดอ่านรายละเอียดและเลือกการตั้งค่าที่คุณสบายใจ คุณสามารถเปลี่ยนแปลงภายหลังได้ทุกเมื่อ</p>
          </div>
        </div>
        <section className="consent-section">
          <div className="section-heading">
            <h2>ข้อมูลที่จำเป็นต่อการให้บริการ</h2>
            <Badge tone="blue">จำเป็น</Badge>
          </div>
          <p>รายการต่อไปนี้ต้องเปิดเพื่อใช้งานระบบ คุณสามารถตรวจสอบและเปลี่ยนสถานะได้</p>
          <div className="consent-list">
            {required.map(([icon, title, desc], i) => (
              <article key={title}>
                <div className="purpose-icon">
                  <Icon name={icon} />
                </div>
                <div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                  {!requiredConsent[i] && (
                    <small className="required-hint">
                      <Icon name="warning" size={13} /> ต้องยอมรับจึงจะใช้งานได้
                    </small>
                  )}
                </div>
                <div className="toggle-label">
                  <span>{requiredConsent[i] ? "ยอมรับ" : "ไม่ยอมรับ"}</span>
                  <Toggle
                    on={requiredConsent[i]}
                    setOn={(value) =>
                      setRequiredConsent((items) =>
                        items.map((current, j) => (j === i ? value : current)),
                      )
                    }
                  />
                </div>
              </article>
            ))}
          </div>
        </section>
        <section className="consent-section optional">
          <div className="section-heading">
            <h2>ข้อมูลเพิ่มเติมเพื่อประสบการณ์ที่ดีขึ้น</h2>
            <Badge tone="gray">ไม่บังคับ</Badge>
          </div>
          <p>คุณเลือกเปิดหรือปิดรายการเหล่านี้ได้โดยไม่กระทบต่อการใช้งานหลัก</p>
          <div className="consent-list">
            {options.map(([icon, title, desc], i) => (
              <article key={title}>
                <div className="purpose-icon">
                  <Icon name={icon} />
                </div>
                <div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
                <div className="toggle-label">
                  <span>{optionalConsent[i] ? "ยอมรับ" : "ไม่ยอมรับ"}</span>
                  <Toggle
                    on={optionalConsent[i]}
                    setOn={(value) =>
                      setOptionalConsent((items) =>
                        items.map((current, j) => (j === i ? value : current)),
                      )
                    }
                  />
                </div>
              </article>
            ))}
          </div>
        </section>
        <div className="consent-actions">
          <a href="#">
            <Icon name="file" size={17} />
            อ่านนโยบายความเป็นส่วนตัวฉบับเต็ม
          </a>
          <div className="consent-submit">
            <span>
              ยอมรับข้อบังคับแล้ว {requiredConsent.filter(Boolean).length}/{requiredConsent.length} ข้อ
            </span>
            <Button
              onClick={onConfirm}
              disabled={!requiredConsent.every(Boolean)}
              icon={requiredConsent.every(Boolean) ? "arrow" : undefined}
            >
              ยืนยันและเริ่มใช้งาน
            </Button>
          </div>
        </div>
        <p className="consent-note">
          <Icon name="info" size={15} /> ระบบจะบันทึกการตั้งค่าความยินยอมของคุณตามข้อกำหนด PDPA
        </p>
      </main>
    </div>
  );
}
