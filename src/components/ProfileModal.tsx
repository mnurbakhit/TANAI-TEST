import { useState } from 'react';
import { X } from 'lucide-react';
import type { UserProfile } from '../types/olympiad';
import { LIMITS } from '../lib/validation';

interface ProfileModalProps {
  profile: UserProfile;
  saving: boolean;
  onClose: () => void;
  onSave: (updates: { displayName: string; school: string; grade: string }) => Promise<void>;
}

export function ProfileModal({ profile, saving, onClose, onSave }: ProfileModalProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [school, setSchool] = useState(profile.school);
  const [grade, setGrade] = useState(profile.grade);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    await onSave({ displayName, school, grade });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-slate-900">Edit Profile</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile dialog"
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-medium text-slate-600 mb-1.5">
              Display Name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              maxLength={LIMITS.DISPLAY_NAME_MAX}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <div>
            <label htmlFor="prof-school" className="block text-xs font-medium text-slate-600 mb-1.5">
              School or Institution
            </label>
            <input
              id="prof-school"
              type="text"
              maxLength={LIMITS.SCHOOL_MAX}
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              placeholder="e.g. Lincoln Science Academy"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <div>
            <label htmlFor="prof-grade" className="block text-xs font-medium text-slate-600 mb-1.5">
              Grade / Division
            </label>
            <input
              id="prof-grade"
              type="text"
              maxLength={LIMITS.GRADE_MAX}
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              placeholder="e.g. Grade 11"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !displayName.trim()}
            className="px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
