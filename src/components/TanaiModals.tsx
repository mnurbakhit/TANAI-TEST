import { useState } from 'react';
import { Lock, LogOut, QrCode, ShieldCheck, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { UserProfile } from '../types/olympiad';
import { LIMITS } from '../lib/validation';

export type TanaiModalType = 'qr' | 'rd' | 'examShield' | 'about' | null;

interface TanaiModalsProps {
  modal: TanaiModalType;
  userProfile: UserProfile | null;
  savingProfile: boolean;
  onClose: () => void;
  onSaveProfile: (updates: {
    displayName: string;
    school: string;
    grade: string;
    rdCode: string;
  }) => Promise<void>;
  onSignOut: () => void;
}

export function TanaiModals({
  modal,
  userProfile,
  savingProfile,
  onClose,
  onSaveProfile,
  onSignOut,
}: TanaiModalsProps) {
  if (!modal) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-3xl max-w-md w-full p-7 shadow-2xl fade-in relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Хаах"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {modal === 'qr' && userProfile && (
          <div className="text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-50 text-[#1B4DB8] flex items-center justify-center">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Миний Хувийн QR Код</h3>
              <p className="text-xs text-slate-500 mt-1">
                {userProfile.rdCode
                  ? `РД: ${userProfile.rdCode} — зөвхөн багш нар дүн оруулах боломжтой.`
                  : 'Бүртгэлийн дугаараар баталгаажсан таны хувийн түлхүүр.'}
              </p>
            </div>
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 inline-block">
              <QRCodeSVG
                value={`TANAI_TEST:${userProfile.uid}:${userProfile.rdCode || 'UNSET'}`}
                size={164}
                fgColor="#1B4DB8"
                bgColor="#F8FAFC"
                level="M"
              />
            </div>
            <p className="text-[11px] text-emerald-600 font-bold flex items-center justify-center gap-1">
              <Lock className="w-3.5 h-3.5" />
              Бүх мэдээлэл Private
            </p>
          </div>
        )}

        {modal === 'rd' && userProfile && (
          <RdProfileForm
            profile={userProfile}
            saving={savingProfile}
            onSave={onSaveProfile}
            onSignOut={onSignOut}
          />
        )}

        {modal === 'examShield' && (
          <div className="text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">Шалгалтын хамгаалалт</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Шалгалтын үед <strong>бүтэн дэлгэцийн түгжээ</strong> автоматаар идэвхжиж, гарах
              товчгүй зөвхөн илгээх эсвэл хугацаа дуусахад хаагдана. Цонх солих болон бүтэн
              дэлгэцээс гарах оролдлогууд бүгд бүртгэгдэнэ.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full bg-[#1B4DB8] hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-sm transition cursor-pointer"
            >
              Ойлголоо
            </button>
          </div>
        )}

        {modal === 'about' && (
          <div className="space-y-3 text-sm text-slate-600">
            <h3 className="text-lg font-extrabold text-[#1B4DB8]">Хэн хэрэглэж чадах вэ?</h3>
            <ul className="list-disc pl-5 space-y-1.5 leading-relaxed">
              <li>
                <strong>Сургуульд хичээл ордог багш нар</strong> — өөрийн тест, олимпиад үүсгэж
                автоматаар дүгнүүлнэ.
              </li>
              <li>
                <strong>6–12-р ангийн бүх сурагчид</strong> — тест өгөх, өрсөлдөөн (1v1), хувийн
                QR ба дүн хянах.
              </li>
              <li>
                <strong>Олимпиадын зохион байгуулагчид</strong> — бүтэн дэлгэцийн хамгаалалттай
                албан ёсны шалгалт авах.
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function RdProfileForm({
  profile,
  saving,
  onSave,
  onSignOut,
}: {
  profile: UserProfile;
  saving: boolean;
  onSave: (updates: {
    displayName: string;
    school: string;
    grade: string;
    rdCode: string;
  }) => Promise<void>;
  onSignOut: () => void;
}) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [rdCode, setRdCode] = useState(profile.rdCode || '');
  const [school, setSchool] = useState(profile.school || '');
  const [grade, setGrade] = useState(profile.grade || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    await onSave({ displayName, school, grade, rdCode });
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div>
        <h3 className="text-lg font-extrabold text-[#1B4DB8]">Профайл & РД шинэчлэх</h3>
        <p className="text-xs text-slate-500 mt-1">
          Нэр болон Регистрийн дугаараар таны хувийн QR код шинэчлэгдэнэ.
        </p>
      </div>

      <div className="space-y-3">
        <input
          type="text"
          required
          maxLength={LIMITS.DISPLAY_NAME_MAX}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Овог нэр"
          className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <input
          type="text"
          maxLength={LIMITS.RD_CODE_MAX}
          value={rdCode}
          onChange={(e) => setRdCode(e.target.value.toUpperCase())}
          placeholder="РД (Жишээ: ХУ08241512)"
          className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="text"
            maxLength={LIMITS.SCHOOL_MAX}
            value={school}
            onChange={(e) => setSchool(e.target.value)}
            placeholder="Сургууль"
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <input
            type="text"
            maxLength={LIMITS.GRADE_MAX}
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            placeholder="Анги (11-р анги)"
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full bg-[#1B4DB8] hover:bg-blue-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm transition cursor-pointer"
      >
        {saving ? 'Хадгалж байна...' : 'Хадгалах & QR шинэчлэх'}
      </button>

      <button
        type="button"
        onClick={onSignOut}
        className="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
      >
        <LogOut className="w-3.5 h-3.5" />
        Системээс гарах
      </button>
    </form>
  );
}
