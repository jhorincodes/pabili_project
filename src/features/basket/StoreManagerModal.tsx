import { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { Store } from '../../types';

interface StoreManagerModalProps {
  open: boolean;
  onClose: () => void;
  stores: Store[];
  onUpdateStore: (id: string, patch: Partial<Store>) => void;
  onAddStore: (name: string, shortName: string) => void;
  onDeleteStore: (id: string) => void;
}

export function StoreManagerModal({
  open,
  onClose,
  stores,
  onUpdateStore,
  onAddStore,
  onDeleteStore,
}: StoreManagerModalProps) {
  const [newName, setNewName] = useState('');
  const [newShort, setNewShort] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean || stores.length >= 5) return;
    onAddStore(clean, newShort.trim() || clean.slice(0, 10));
    setNewName('');
    setNewShort('');
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Manage stores"
    >
      <div
        className="fixed inset-0 bg-[#26324A]/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg rounded-[24px] border-2 border-[#8FB4EE] bg-[#F3F8FF] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b-2 border-[#8FB4EE] bg-[#CFE3FF] px-5 py-3.5">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#26324A]">
              Manage Stores
            </h2>
            <p className="text-xs font-bold text-[#3F5FA8]">
              Rename, add (up to 5), or remove stores.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="pabili-btn pabili-btn-pink px-3 py-1.5 text-xs cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Close</span>
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75dvh] overflow-y-auto">
          <div className="space-y-2.5">
            {stores.map((store, idx) => (
              <div
                key={store.id}
                className="pabili-card p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
              >
                <span className="font-display text-xs font-extrabold text-[#55637F] w-6 shrink-0">
                  #{idx + 1}
                </span>
                <input
                  type="text"
                  value={store.name}
                  onChange={(e) => onUpdateStore(store.id, { name: e.target.value })}
                  aria-label={`Full name for store ${idx + 1}`}
                  placeholder="Full name"
                  className="flex-1 rounded-xl border-2 border-[#CFDDEE] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#26324A] focus:border-[#3F5FA8] focus:outline-none"
                />
                <input
                  type="text"
                  value={store.shortName}
                  onChange={(e) => onUpdateStore(store.id, { shortName: e.target.value })}
                  aria-label={`Short name for store ${idx + 1}`}
                  placeholder="Short name"
                  className="sm:w-28 rounded-xl border-2 border-[#CFDDEE] bg-white px-2.5 py-1.5 text-xs font-bold text-[#55637F] focus:border-[#3F5FA8] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={stores.length <= 2}
                  onClick={() => onDeleteStore(store.id)}
                  title={
                    stores.length <= 2
                      ? 'At least 2 stores are required to compare'
                      : `Remove ${store.name}`
                  }
                  aria-label={`Remove ${store.name}`}
                  className="rounded-xl border-2 border-transparent p-1.5 text-[#55637F] hover:border-[#F0A3B7] hover:bg-[#FFD9E2] hover:text-[#8A1F3A] disabled:opacity-30 disabled:pointer-events-none cursor-pointer self-end sm:self-auto"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {stores.length < 5 ? (
            <form onSubmit={handleAdd} className="pabili-card p-3.5 space-y-2.5 bg-white">
              <p className="font-display text-sm font-extrabold text-[#3F5FA8]">
                Add a New Store
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Robinsons Supermarket"
                  className="flex-1 rounded-xl border-2 border-[#CFDDEE] bg-[#F3F8FF] px-3 py-2 text-xs font-bold text-[#26324A] focus:bg-white focus:border-[#3F5FA8] focus:outline-none"
                />
                <input
                  type="text"
                  value={newShort}
                  onChange={(e) => setNewShort(e.target.value)}
                  placeholder="Short (e.g. Robinsons)"
                  className="sm:w-36 rounded-xl border-2 border-[#CFDDEE] bg-[#F3F8FF] px-3 py-2 text-xs font-bold text-[#26324A] focus:bg-white focus:border-[#3F5FA8] focus:outline-none"
                />
                <button
                  type="submit"
                  className="pabili-btn pabili-btn-mint px-3.5 py-2 text-xs whitespace-nowrap cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </form>
          ) : (
            <p className="text-center text-xs font-bold text-[#55637F]">
              Maximum of 5 stores reached to keep the table readable.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
