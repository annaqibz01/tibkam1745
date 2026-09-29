// src/features/rambut/components/pengurus/JabatanDropdown.tsx
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, ChevronDown, Check, Search, X } from "lucide-react";

interface JabatanDropdownProps {
  selectedJabatan: string;
  onSelectJabatan: (jabatan: string) => void;
  options: string[];
  disabled?: boolean;
}

export const JabatanDropdown: React.FC<JabatanDropdownProps> = ({
  selectedJabatan,
  onSelectJabatan,
  options,
  disabled = false,
}) => {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [popoverPos, setPopoverPos] = useState({ top: 0, left: 0, width: 0 });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Tutup dropdown otomatis jika status berubah menjadi disabled
  useEffect(() => {
    if (disabled) setIsOpen(false);
  }, [disabled]);

  const calculatePosition = useCallback(() => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const popoverHeight = 140;
      let top = rect.bottom + 4;

      if (top + popoverHeight > window.innerHeight) {
        top = Math.max(12, rect.top - popoverHeight - 4);
      }

      return {
        top,
        left: rect.left,
        width: rect.width,
      };
    }
    return { top: 0, left: 0, width: 0 };
  }, []);

  const handleToggle = () => {
    if (disabled) return;
    if (isOpen) {
      setIsOpen(false);
    } else {
      const pos = calculatePosition();
      setPopoverPos(pos);
      setIsOpen(true);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const handleReposition = () => setPopoverPos(calculatePosition());
      window.addEventListener("resize", handleReposition);
      window.addEventListener("scroll", handleReposition, true);
      setTimeout(() => searchInputRef.current?.focus(), 60);

      return () => {
        window.removeEventListener("resize", handleReposition);
        window.removeEventListener("scroll", handleReposition, true);
      };
    }
  }, [isOpen, calculatePosition]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options;
    const q = searchQuery.toLowerCase();
    return options.filter((item) => item.toLowerCase().includes(q));
  }, [options, searchQuery]);

  return (
    <div>
      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
        Pilih Jabatan / Tugas <span className="text-rose-400">*</span>
      </label>

      {/* Trigger Button: disabled saat belum ada data santri yang valid */}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        className={`w-full h-9 flex items-center justify-between px-3 bg-zinc-950 border rounded-lg text-xs font-medium transition-colors text-left shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${
          isOpen
            ? "border-zinc-700 bg-zinc-800/80 text-white"
            : selectedJabatan
            ? "border-zinc-700 text-zinc-100 hover:border-zinc-600"
            : "border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
        }`}
      >
        <div className="flex items-center gap-2 truncate min-w-0">
          <Briefcase className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span className={`truncate ${selectedJabatan ? "text-zinc-100" : "text-zinc-500"}`}>
            {selectedJabatan || "Pilih Jabatan..."}
          </span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-150 shrink-0 ml-1.5 ${
            isOpen ? "rotate-180 text-zinc-200" : ""
          }`}
        />
      </button>

      {/* Popover Portal dengan Animasi Identik GlassDropdown (Toolbar) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && !disabled && (
              <motion.div
                ref={popoverRef}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.12 }}
                style={{
                  position: "fixed",
                  top: `${popoverPos.top}px`,
                  left: `${popoverPos.left}px`,
                  width: `${popoverPos.width}px`,
                  zIndex: 999999,
                }}
                className="bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl p-1 flex flex-col space-y-1 font-sans text-xs select-none"
              >
                {options.length > 4 && (
                  <div className="relative shrink-0 px-1 pt-1 pb-0.5">
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") e.preventDefault();
                      }}
                      placeholder="Cari opsi..."
                      className="w-full h-7 pl-7 pr-6 bg-zinc-950 border border-zinc-800 rounded-md text-zinc-100 text-[11px] placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
                    />
                    <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    {searchQuery && (
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setSearchQuery("")}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}

                <div className="overflow-y-auto max-h-28 space-y-0.5 custom-scrollbar pr-0.5 flex-1">
                  {filteredOptions.length === 0 ? (
                    <div className="py-3 text-center text-[11px] text-zinc-500 font-sans">
                      Opsi tidak ditemukan
                    </div>
                  ) : (
                    filteredOptions.map((name) => {
                      const isSelected = selectedJabatan === name;
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => {
                            onSelectJabatan(name);
                            setIsOpen(false);
                          }}
                          className={`w-full flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                            isSelected
                              ? "bg-zinc-800 text-white font-semibold"
                              : "text-zinc-300 hover:bg-zinc-800/60 hover:text-white"
                          }`}
                        >
                          <span className="truncate">{name}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0 ml-1.5" />}
                        </button>
                      );
                    })
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};