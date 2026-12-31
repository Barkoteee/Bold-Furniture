import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Check, Download, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import { useSiteStore, type AdminRole } from '../../../store/siteStore';
import { downloadTextFile } from '../types';

type SettingsSubTab = 'showroom' | 'hero' | 'bilingual' | 'team' | 'backup';

export function SettingsPanel() {
  const {
    data,
    isOwner,
    backendMode,
    updateSettings,
    addUser,
    updateUser,
    deleteUser,
    exportBackupJson,
    importBackupJson,
    resetToDefaults,
  } = useSiteStore();
  const isSupabase = backendMode === 'supabase';

  const [subTab, setSubTab] = useState<SettingsSubTab>('showroom');
  const [saved, setSaved] = useState(false);
  const [backupMessage, setBackupMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Team form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPasscode, setNewPasscode] = useState('');
  const [newRole, setNewRole] = useState<AdminRole>('editor');
  const [teamError, setTeamError] = useState('');

  const s = data.settings;

  const flashSaved = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1400);
  };

  const handlePhoneChange = (idx: number, field: 'display' | 'href', val: string) => {
    const next = s.phoneLines.map((line, i) => (i === idx ? { ...line, [field]: val } : line));
    updateSettings({ phoneLines: next });
    flashSaved();
  };

  const handleAddUser = (e: FormEvent) => {
    e.preventDefault();
    const res = addUser({
      name: newName,
      email: newEmail,
      passcode: newPasscode,
      role: newRole,
    });
    if (!res.ok) {
      setTeamError(res.error ?? 'Could not add account.');
      return;
    }
    setNewName('');
    setNewEmail('');
    setNewPasscode('');
    setTeamError('');
    flashSaved();
  };

  const handleExport = () => {
    const json = exportBackupJson();
    downloadTextFile(json, `bold-furniture-backup-${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
    setBackupMessage('Backup exported cleanly.');
  };

  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const res = importBackupJson(text);
      setBackupMessage(res.ok ? 'Backup restored successfully.' : res.error ?? 'Import failed.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-geo text-[10px] font-medium tracking-[0.26em] uppercase text-[#6B2208] dark:text-[#F2813C]">
            Configuration
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-normal">
            Settings & Site Copy
          </h1>
        </div>
        {saved && (
          <span className="inline-flex items-center gap-1.5 font-geo text-xs text-[#16A34A]">
            <Check className="w-4 h-4" /> Saved live
          </span>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar tabs-scroll-fade border-b border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 pb-3 -mx-1 px-1 sm:mx-0 sm:px-0 sm:flex-wrap">
        {(
          [
            ['showroom', 'Showroom & Legal'],
            ['hero', 'Hero Copy'],
            ['bilingual', 'Bilingual (EN / AM)'],
            ['team', 'Team & Roles'],
            ['backup', 'Backup & Reset'],
          ] as Array<[SettingsSubTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`min-h-[44px] sm:h-9 px-4 font-geo text-[11px] font-medium uppercase tracking-[0.14em] border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              subTab === id
                ? 'bg-[#EA5B0C] border-[#EA5B0C] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] dark:bg-[#181614] border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 hover:border-[#EA5B0C]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {!isOwner && (subTab === 'team' || subTab === 'backup') && (
        <div className="border border-[#D97706]/40 bg-[#D97706]/10 p-4 font-geo text-xs text-[#1A1A1A] dark:text-[#F4EFE5]">
          Only Owner accounts can edit team permissions, passcodes, or reset site data.
        </div>
      )}

      {/* Showroom & Legal */}
      {subTab === 'showroom' && (
        <div className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                Showroom Email
              </label>
              <input
                type="email"
                value={s.email}
                onChange={(e) => {
                  updateSettings({ email: e.target.value });
                  flashSaved();
                }}
                className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>
            <div>
              <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                Working Hours
              </label>
              <input
                type="text"
                value={s.hoursValue}
                onChange={(e) => {
                  updateSettings({
                    hoursValue: e.target.value,
                    footerHoursValue: `Open daily · ${e.target.value}`,
                  });
                  flashSaved();
                }}
                className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {s.phoneLines.map((line, idx) => (
              <div key={line.id} className="space-y-2 border border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 p-3.5 sm:p-4">
                <p className="font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C]">
                  {line.label}
                </p>
                <input
                  type="text"
                  value={line.display}
                  onChange={(e) => handlePhoneChange(idx, 'display', e.target.value)}
                  placeholder="Display number"
                  className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-mono text-base sm:text-xs focus:outline-none focus:border-[#EA5B0C]"
                />
                <input
                  type="text"
                  value={line.href}
                  onChange={(e) => handlePhoneChange(idx, 'href', e.target.value)}
                  placeholder="tel:+251..."
                  className="w-full h-11 sm:h-9 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-mono text-base sm:text-[11px] focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C]">
                HQ Address
              </label>
              <input
                type="text"
                value={s.hqAddress}
                onChange={(e) => {
                  updateSettings({ hqAddress: e.target.value });
                  flashSaved();
                }}
                className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
              <input
                type="text"
                value={s.hqMapQuery}
                onChange={(e) => {
                  updateSettings({ hqMapQuery: e.target.value });
                  flashSaved();
                }}
                placeholder="Google Maps search query"
                className="w-full h-11 sm:h-9 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-mono text-base sm:text-[11px] focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>

            <div className="space-y-3">
              <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C]">
                Workshop Address
              </label>
              <input
                type="text"
                value={s.workshopAddress}
                onChange={(e) => {
                  updateSettings({ workshopAddress: e.target.value });
                  flashSaved();
                }}
                className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
              <input
                type="text"
                value={s.workshopMapQuery}
                onChange={(e) => {
                  updateSettings({ workshopMapQuery: e.target.value });
                  flashSaved();
                }}
                placeholder="Google Maps search query"
                className="w-full h-11 sm:h-9 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-mono text-base sm:text-[11px] focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10">
            <div>
              <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                Privacy Policy Text
              </label>
              <textarea
                rows={4}
                value={s.privacyBody}
                onChange={(e) => {
                  updateSettings({ privacyBody: e.target.value });
                  flashSaved();
                }}
                className="w-full p-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>
            <div>
              <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                Terms Text
              </label>
              <textarea
                rows={4}
                value={s.termsBody}
                onChange={(e) => {
                  updateSettings({ termsBody: e.target.value });
                  flashSaved();
                }}
                className="w-full p-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Hero Copy */}
      {subTab === 'hero' && (
        <div className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                Eyebrow
              </label>
              <input
                type="text"
                value={s.hero.beat1Eyebrow}
                onChange={(e) => {
                  updateSettings({ hero: { ...s.hero, beat1Eyebrow: e.target.value } });
                  flashSaved();
                }}
                className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>
            <div>
              <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                Headline Line 1
              </label>
              <input
                type="text"
                value={s.hero.beat1Line1}
                onChange={(e) => {
                  updateSettings({ hero: { ...s.hero, beat1Line1: e.target.value } });
                  flashSaved();
                }}
                className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>
            <div>
              <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                Headline Line 2
              </label>
              <input
                type="text"
                value={s.hero.beat1Line2}
                onChange={(e) => {
                  updateSettings({ hero: { ...s.hero, beat1Line2: e.target.value } });
                  flashSaved();
                }}
                className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>
          </div>

          <div>
            <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
              Hero Description
            </label>
            <textarea
              rows={2}
              value={s.hero.beat1Desc}
              onChange={(e) => {
                updateSettings({ hero: { ...s.hero, beat1Desc: e.target.value } });
                flashSaved();
              }}
              className="w-full p-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                Primary Button Label
              </label>
              <input
                type="text"
                value={s.hero.exploreBtn}
                onChange={(e) => {
                  updateSettings({ hero: { ...s.hero, exploreBtn: e.target.value } });
                  flashSaved();
                }}
                className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>
            <div>
              <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                Secondary Link Label
              </label>
              <input
                type="text"
                value={s.hero.catalogueBtn}
                onChange={(e) => {
                  updateSettings({ hero: { ...s.hero, catalogueBtn: e.target.value } });
                  flashSaved();
                }}
                className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10">
            <div className="space-y-2">
              <p className="font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C]">
                Scroll Beat 02
              </p>
              <input
                type="text"
                value={s.hero.beat2Title}
                onChange={(e) => {
                  updateSettings({ hero: { ...s.hero, beat2Title: e.target.value } });
                  flashSaved();
                }}
                className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
              <textarea
                rows={2}
                value={s.hero.beat2Desc}
                onChange={(e) => {
                  updateSettings({ hero: { ...s.hero, beat2Desc: e.target.value } });
                  flashSaved();
                }}
                className="w-full p-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>
            <div className="space-y-2">
              <p className="font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C]">
                Scroll Beat 03
              </p>
              <input
                type="text"
                value={s.hero.beat3Title}
                onChange={(e) => {
                  updateSettings({ hero: { ...s.hero, beat3Title: e.target.value } });
                  flashSaved();
                }}
                className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
              <textarea
                rows={2}
                value={s.hero.beat3Desc}
                onChange={(e) => {
                  updateSettings({ hero: { ...s.hero, beat3Desc: e.target.value } });
                  flashSaved();
                }}
                className="w-full p-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Bilingual EN/AM */}
      {subTab === 'bilingual' && (
        <div className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-6 space-y-5">
          <p className="font-geo text-xs text-[#544B43] dark:text-[#C5BAA8]">
            Store Amharic (አማርኛ) translations here so they are ready whenever you turn the public language toggle back on.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(
              [
                ['amHeroEyebrow', 'Hero Eyebrow (AM)'],
                ['amHeroLine1', 'Hero Line 1 (AM)'],
                ['amHeroLine2', 'Hero Line 2 (AM)'],
                ['amRoomsTitle', 'Five Rooms Title (AM)'],
                ['amShowroomTitle', 'Showroom Title (AM)'],
                ['amHoursValue', 'Working Hours (AM)'],
              ] as Array<[keyof typeof s.bilingual, string]>
            ).map(([field, label]) => (
              <div key={field}>
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  {label}
                </label>
                <input
                  type="text"
                  value={s.bilingual[field]}
                  onChange={(e) => {
                    updateSettings({
                      bilingual: { ...s.bilingual, [field]: e.target.value },
                    });
                    flashSaved();
                  }}
                  className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>
            ))}
          </div>
          <div>
            <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
              Hero Description (AM)
            </label>
            <textarea
              rows={2}
              value={s.bilingual.amHeroDesc}
              onChange={(e) => {
                updateSettings({
                  bilingual: { ...s.bilingual, amHeroDesc: e.target.value },
                });
                flashSaved();
              }}
              className="w-full p-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
            />
          </div>
        </div>
      )}

      {/* Team & Roles */}
      {subTab === 'team' && (
        <div className="space-y-4">
          {isSupabase && (
            <div className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 font-geo text-xs text-[#544B43] dark:text-[#C5BAA8]">
              Connected to Supabase Auth. Add or remove roles below, and create matching email/password logins inside your Supabase Dashboard → Authentication → Users.
            </div>
          )}
          <div className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614]">
            {/* Mobile Team Cards */}
            <div className="md:hidden divide-y divide-[#1A1A1A]/10 dark:divide-[#F4EFE5]/10">
              {data.users.map((u) => (
                <div key={u.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-geo text-sm font-medium truncate">{u.name}</p>
                      <p className="font-geo text-xs text-[#544B43] dark:text-[#C5BAA8] truncate mt-0.5">
                        {u.email}
                      </p>
                    </div>
                    {isOwner && data.users.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteUser(u.id)}
                        aria-label={`Remove ${u.name}`}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 text-[#544B43] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className={`grid ${!isSupabase ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5`}>
                    <div>
                      <label className="block font-geo text-[10px] uppercase tracking-[0.18em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                        Role
                      </label>
                      <select
                        disabled={!isOwner}
                        value={u.role}
                        onChange={(e) => {
                          updateUser(u.id, { role: e.target.value as AdminRole });
                          flashSaved();
                        }}
                        className="w-full h-11 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base uppercase disabled:opacity-50"
                      >
                        <option value="owner">Owner</option>
                        <option value="editor">Editor</option>
                      </select>
                    </div>
                    {!isSupabase && (
                      <div>
                        <label className="block font-geo text-[10px] uppercase tracking-[0.18em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                          Passcode
                        </label>
                        <input
                          type="text"
                          disabled={!isOwner}
                          value={u.passcode}
                          onChange={(e) => {
                            updateUser(u.id, { passcode: e.target.value });
                            flashSaved();
                          }}
                          className="w-full h-11 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-mono text-base disabled:opacity-50"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Team Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left font-geo text-sm min-w-[600px]">
                <thead className="border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 bg-[#F4EFE5]/70 dark:bg-[#1D1A17] text-[10px] uppercase tracking-[0.18em] text-[#544B43] dark:text-[#C5BAA8]">
                  <tr>
                    <th className="py-2.5 pl-5 pr-3 font-medium">Name</th>
                    <th className="py-2.5 px-3 font-medium">Email</th>
                    <th className="py-2.5 px-3 font-medium">Role</th>
                    {!isSupabase && <th className="py-2.5 px-3 font-medium">Passcode</th>}
                    <th className="py-2.5 pl-3 pr-5 font-medium text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1A1A1A]/8 dark:divide-[#F4EFE5]/8">
                  {data.users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pl-5 pr-3 font-medium">{u.name}</td>
                      <td className="py-3 px-3 text-[#544B43] dark:text-[#C5BAA8]">{u.email}</td>
                      <td className="py-2 px-3">
                        <select
                          disabled={!isOwner}
                          value={u.role}
                          onChange={(e) => {
                            updateUser(u.id, { role: e.target.value as AdminRole });
                            flashSaved();
                          }}
                          className="h-8 px-2 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-mono text-[11px] uppercase disabled:opacity-50"
                        >
                          <option value="owner">Owner</option>
                          <option value="editor">Editor</option>
                        </select>
                      </td>
                      {!isSupabase && (
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            disabled={!isOwner}
                            value={u.passcode}
                            onChange={(e) => {
                              updateUser(u.id, { passcode: e.target.value });
                              flashSaved();
                            }}
                            className="h-8 w-32 px-2 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-mono text-xs disabled:opacity-50"
                          />
                        </td>
                      )}
                      <td className="py-3 pl-3 pr-5 text-right">
                        {isOwner && data.users.length > 1 && (
                          <button
                            type="button"
                            onClick={() => deleteUser(u.id)}
                            aria-label={`Remove ${u.name}`}
                            className="text-[#544B43] hover:text-[#DC2626] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {isOwner && (
            <form
              onSubmit={handleAddUser}
              className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
            >
              <div className={isSupabase ? 'md:col-span-4' : 'md:col-span-3'}>
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Staff Name"
                  className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm"
                />
              </div>
              <div className={isSupabase ? 'md:col-span-4' : 'md:col-span-3'}>
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="staff@boldfurniture.et"
                  className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm"
                />
              </div>
              {!isSupabase && (
                <div className="md:col-span-2">
                  <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                    Passcode *
                  </label>
                  <input
                    type="text"
                    required
                    value={newPasscode}
                    onChange={(e) => setNewPasscode(e.target.value)}
                    placeholder="pass2027"
                    className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-mono text-base sm:text-xs"
                  />
                </div>
              )}
              <div className="md:col-span-2">
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  Role
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as AdminRole)}
                  className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm"
                >
                  <option value="editor">Editor</option>
                  <option value="owner">Owner</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full min-h-[44px] sm:h-10 inline-flex items-center justify-center gap-1.5 bg-[#EA5B0C] hover:bg-[#6B2208] text-[#FFFFFF] font-geo text-[11px] font-semibold tracking-[0.16em] uppercase cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add User</span>
                </button>
              </div>
              {teamError && (
                <p className="md:col-span-12 font-geo text-xs text-[#DC2626]">{teamError}</p>
              )}
            </form>
          )}
        </div>
      )}

      {/* Backup & Reset */}
      {subTab === 'backup' && (
        <div className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-6 space-y-6">
          <div className="space-y-2">
            <h2 className="font-display text-xl font-normal">
              {isSupabase ? 'Database JSON Backup' : 'Supabase-Ready JSON Backup'}
            </h2>
            <p className="font-geo text-sm text-[#544B43] dark:text-[#C5BAA8] max-w-2xl">
              {isSupabase
                ? 'Export your live Supabase products, categories, Five Rooms, catalogues, quotes, analytics, and settings as a single JSON snapshot. Importing updates the database tables.'
                : 'Export your complete products, categories, Five Rooms, catalogues, quotes, analytics, and settings as a single JSON file. Use this to back up your browser workspace or import into Supabase later.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex min-h-[48px] sm:h-10 items-center justify-center gap-2 bg-[#1A1A1A] dark:bg-[#EA5B0C] text-[#FFFFFF] px-5 font-geo text-[11px] font-semibold tracking-[0.16em] uppercase hover:bg-[#EA5B0C] dark:hover:bg-[#6B2208] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON Backup</span>
            </button>

            {isOwner && (
              <label className="inline-flex min-h-[48px] sm:h-10 items-center justify-center gap-2 border border-[#1A1A1A]/20 dark:border-[#F4EFE5]/20 px-5 font-geo text-[11px] font-medium tracking-[0.16em] uppercase hover:border-[#EA5B0C] hover:text-[#EA5B0C] cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Import JSON Backup</span>
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImport}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {backupMessage && (
            <p role="status" className="font-geo text-xs text-[#16A34A]">
              {backupMessage}
            </p>
          )}

          {isOwner && (
            <div className="pt-6 border-t border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 space-y-3">
              <p className="font-geo text-xs font-medium uppercase tracking-[0.18em] text-[#DC2626]">
                Reset Workspace
              </p>
              {confirmReset ? (
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
                  <span className="font-geo text-xs text-[#544B43] dark:text-[#C5BAA8]">
                    Restore all 26 original products, categories, rooms, and settings?
                  </span>
                  <div className="grid grid-cols-2 sm:flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetToDefaults();
                        setConfirmReset(false);
                        setBackupMessage('Restored original defaults.');
                      }}
                      className="min-h-[44px] sm:h-9 px-4 bg-[#DC2626] text-[#FFFFFF] font-geo text-[11px] uppercase cursor-pointer"
                    >
                      Yes, Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[44px] sm:h-9 px-4 border border-[#1A1A1A]/20 dark:border-[#F4EFE5]/20 font-geo text-[11px] uppercase cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex min-h-[48px] sm:h-10 w-full sm:w-auto items-center justify-center gap-2 border border-[#DC2626]/40 text-[#DC2626] px-4 font-geo text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#DC2626] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Original Defaults</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
