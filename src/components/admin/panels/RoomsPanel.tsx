import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Image as ImageIcon } from 'lucide-react';
import { type CollectionGroup } from '../../../data/collection';
import { useSiteStore } from '../../../store/siteStore';

export function RoomsPanel() {
  const { sortedRooms, sortedCategories, allMediaAssets, data, updateRoom, moveRoom, updateSettings } =
    useSiteStore();
  const [pickerRoomId, setPickerRoomId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const imageAssets = useMemo(
    () => allMediaAssets.filter((a) => a.type === 'image'),
    [allMediaAssets]
  );

  const markSaved = (id: string) => {
    setSavedId(id);
    window.setTimeout(() => {
      setSavedId((prev) => (prev === id ? null : prev));
    }, 1400);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-geo text-[10px] font-medium tracking-[0.26em] uppercase text-[#6B2208] dark:text-[#F2813C]">
          Homepage Showcase
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-normal">
          Five Rooms of Form
        </h1>
        <p className="mt-1.5 font-geo text-sm text-[#544B43] dark:text-[#C5BAA8]">
          Choose the featured image, category link, title, and note for each of the five homepage room panels.
        </p>
      </div>

      {/* Section Heading */}
      <div className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
            Section Eyebrow
          </label>
          <input
            type="text"
            value={data.settings.roomsEyebrow}
            onChange={(e) => updateSettings({ roomsEyebrow: e.target.value })}
            className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
          />
        </div>
        <div>
          <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
            Section Heading
          </label>
          <input
            type="text"
            value={data.settings.roomsTitle}
            onChange={(e) => updateSettings({ roomsTitle: e.target.value })}
            className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
          />
        </div>
      </div>

      {/* 5 Room Cards */}
      <div className="space-y-4">
        {sortedRooms.map((room, idx) => (
          <div
            key={room.id}
            className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-semibold text-[#EA5B0C] tabular-nums">
                  {room.index}
                </span>
                <h2 className="font-display text-xl font-normal">{room.title}</h2>
                {savedId === room.id && (
                  <span className="inline-flex items-center gap-1 font-geo text-[11px] text-[#16A34A]">
                    <Check className="w-3.5 h-3.5" /> Saved
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveRoom(room.id, 'up')}
                  aria-label={`Move ${room.title} earlier`}
                  className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 disabled:opacity-35 hover:border-[#EA5B0C] hover:text-[#EA5B0C] cursor-pointer"
                  title="Move earlier"
                >
                  <ArrowUp className="w-4 h-4 sm:w-3.5 sm:h-3.5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  disabled={idx === sortedRooms.length - 1}
                  onClick={() => moveRoom(room.id, 'down')}
                  aria-label={`Move ${room.title} later`}
                  className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 disabled:opacity-35 hover:border-[#EA5B0C] hover:text-[#EA5B0C] cursor-pointer"
                  title="Move later"
                >
                  <ArrowDown className="w-4 h-4 sm:w-3.5 sm:h-3.5" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Thumbnail */}
              <div className="lg:col-span-4 space-y-2.5">
                <div
                  className={`aspect-[16/10] overflow-hidden border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 ${
                    room.imageFit === 'contain' ? 'bg-[#FFFFFF]' : 'bg-[#ECE5D8] dark:bg-[#26221F]'
                  }`}
                >
                  <img
                    src={room.image}
                    alt={room.imageAlt}
                    className={`w-full h-full ${
                      room.imageFit === 'contain' ? 'object-contain p-3' : 'object-cover'
                    }`}
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setPickerRoomId((prev) => (prev === room.id ? null : room.id))
                  }
                  className="w-full min-h-[44px] sm:h-9 inline-flex items-center justify-center gap-2 border border-[#1A1A1A]/18 dark:border-[#F4EFE5]/18 font-geo text-[11px] font-medium tracking-[0.14em] uppercase hover:border-[#EA5B0C] hover:text-[#EA5B0C] cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{pickerRoomId === room.id ? 'Close Picker' : 'Choose Image'}</span>
                </button>
              </div>

              {/* Fields */}
              <div className="lg:col-span-8 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                      Room Title
                    </label>
                    <input
                      type="text"
                      value={room.title}
                      onChange={(e) => {
                        updateRoom(room.id, { title: e.target.value });
                        markSaved(room.id);
                      }}
                      className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                    />
                  </div>
                  <div>
                    <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                      Links to Category
                    </label>
                    <select
                      value={room.group}
                      onChange={(e) => {
                        updateRoom(room.id, { group: e.target.value as CollectionGroup });
                        markSaved(room.id);
                      }}
                      className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                    >
                      {sortedCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                    Room Note
                  </label>
                  <input
                    type="text"
                    value={room.note}
                    onChange={(e) => {
                      updateRoom(room.id, { note: e.target.value });
                      markSaved(room.id);
                    }}
                    className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                      Image Path / URL
                    </label>
                    <input
                      type="text"
                      value={room.image}
                      onChange={(e) => {
                        updateRoom(room.id, { image: e.target.value });
                        markSaved(room.id);
                      }}
                      className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-mono text-base sm:text-xs focus:outline-none focus:border-[#EA5B0C]"
                    />
                  </div>
                  <div>
                    <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                      Image Fit
                    </label>
                    <select
                      value={room.imageFit ?? 'cover'}
                      onChange={(e) => {
                        updateRoom(room.id, {
                          imageFit: e.target.value as 'cover' | 'contain',
                        });
                        markSaved(room.id);
                      }}
                      className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                    >
                      <option value="cover">Cover</option>
                      <option value="contain">Contain</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {pickerRoomId === room.id && (
              <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2 pt-3 border-t border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10">
                {imageAssets.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    title={asset.label}
                    onClick={() => {
                      updateRoom(room.id, { image: asset.url, imageAlt: asset.label });
                      markSaved(room.id);
                      setPickerRoomId(null);
                    }}
                    className={`aspect-[4/3] overflow-hidden border-2 cursor-pointer ${
                      room.image === asset.url
                        ? 'border-[#EA5B0C]'
                        : 'border-transparent hover:border-[#EA5B0C]/60'
                    }`}
                  >
                    <img src={asset.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
