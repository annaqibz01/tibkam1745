// src/features/auth/pages/FirstBootSetup.tsx
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, User, UserCheck } from "lucide-react";
import { useBackendBootstrapState } from "../components/BackendBootstrapGate";
import { useFirstBootSetup } from "../hooks/useFirstBootSetup";

export default function FirstBootSetup() {
  const navigate = useNavigate();
  const { markSetupComplete } = useBackendBootstrapState();
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);
  const usernameRef = useRef<HTMLInputElement>(null);

  const { values, fieldErrors, formError, isSubmitting, setField, handleSubmit } =
    useFirstBootSetup({
      onSuccess: (createdUsername) => {
        markSetupComplete();
        navigate("/login", {
          replace: true,
          state: {
            prefillUsername: createdUsername,
            setupNotice: "Akun administrator berhasil dibuat. Silakan masuk.",
          },
        });
      },
    });

  useEffect(() => { usernameRef.current?.focus(); }, []);

  const inputClass = (hasError: boolean, withRightToggle = false) =>
    `w-full h-9 pl-9 ${withRightToggle ? "pr-9" : "pr-3"} bg-zinc-950 border rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 transition-colors disabled:opacity-50 ${
      hasError ? "border-rose-500/60 focus:border-rose-500 focus:ring-rose-500" : "border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500"
    }`;

  return (
    <div className="h-full w-full flex items-center justify-center bg-zinc-950 p-4 overflow-y-auto select-text">
      <div className="w-full max-w-md">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xl">
          <div className="text-center mb-5 flex flex-col items-center">
            <img src="/logo_tibkam_sayap_saja.svg" alt="Logo Tibkam" className="h-10 w-auto mb-2.5 object-contain pointer-events-none" />
            <h1 className="text-base font-bold text-zinc-100 tracking-wide">Setup Administrator Pertama</h1>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Database lokal masih kosong. Buat akun administrator utama untuk mulai menggunakan aplikasi. Langkah ini hanya muncul satu kali.
            </p>
          </div>

          {formError && (
            <div className="mb-4 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div>
              <label htmlFor="setup-username" className="block text-[11px] font-medium text-zinc-300 mb-1">Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-zinc-500"><User className="w-4 h-4" /></div>
                <input ref={usernameRef} id="setup-username" type="text" value={values.username} onChange={(e) => setField("username", e.target.value)} placeholder="Contoh: admin" autoComplete="username" disabled={isSubmitting} className={inputClass(Boolean(fieldErrors.username))} />
              </div>
              {fieldErrors.username && <p className="text-[11px] text-rose-400 mt-1">{fieldErrors.username}</p>}
            </div>

            <div>
              <label htmlFor="setup-name" className="block text-[11px] font-medium text-zinc-300 mb-1">Nama Lengkap</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-zinc-500"><UserCheck className="w-4 h-4" /></div>
                <input id="setup-name" type="text" value={values.name} onChange={(e) => setField("name", e.target.value)} placeholder="Nama administrator" autoComplete="name" disabled={isSubmitting} className={inputClass(Boolean(fieldErrors.name))} />
              </div>
              {fieldErrors.name && <p className="text-[11px] text-rose-400 mt-1">{fieldErrors.name}</p>}
            </div>

            <div>
              <label htmlFor="setup-email" className="block text-[11px] font-medium text-zinc-300 mb-1">Email (Opsional)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-zinc-500"><Mail className="w-4 h-4" /></div>
                <input id="setup-email" type="email" value={values.email} onChange={(e) => setField("email", e.target.value)} placeholder="admin@contoh.local" autoComplete="email" disabled={isSubmitting} className={inputClass(Boolean(fieldErrors.email))} />
              </div>
              {fieldErrors.email && <p className="text-[11px] text-rose-400 mt-1">{fieldErrors.email}</p>}
            </div>

            <div>
              <label htmlFor="setup-password" className="block text-[11px] font-medium text-zinc-300 mb-1">Kata Sandi</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-zinc-500"><Lock className="w-4 h-4" /></div>
                <input id="setup-password" type={showPassword ? "text" : "password"} value={values.password} onChange={(e) => setField("password", e.target.value)} placeholder="Minimal 8 karakter" autoComplete="new-password" disabled={isSubmitting} className={inputClass(Boolean(fieldErrors.password), true)} />
                <button type="button" tabIndex={-1} onClick={() => setShowPassword((prev) => !prev)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none" title={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}>
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              {fieldErrors.password && <p className="text-[11px] text-rose-400 mt-1">{fieldErrors.password}</p>}
            </div>

            <div>
              <label htmlFor="setup-password-confirm" className="block text-[11px] font-medium text-zinc-300 mb-1">Konfirmasi Kata Sandi</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-zinc-500"><Lock className="w-4 h-4" /></div>
                <input id="setup-password-confirm" type={showConfirm ? "text" : "password"} value={values.passwordConfirm} onChange={(e) => setField("passwordConfirm", e.target.value)} placeholder="Ulangi kata sandi" autoComplete="new-password" disabled={isSubmitting} className={inputClass(Boolean(fieldErrors.passwordConfirm), true)} />
                <button type="button" tabIndex={-1} onClick={() => setShowConfirm((prev) => !prev)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none" title={showConfirm ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}>
                  {showConfirm ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              {fieldErrors.passwordConfirm && <p className="text-[11px] text-rose-400 mt-1">{fieldErrors.passwordConfirm}</p>}
            </div>

            <button type="submit" disabled={isSubmitting} className="w-full h-9 mt-2 flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-lg border border-indigo-500/30 transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500">
              {isSubmitting ? (<><Loader2 className="w-3.5 h-3.5 animate-spin" /><span>Menyimpan...</span></>) : (<span>Simpan Administrator</span>)}
            </button>
          </form>

          <div className="mt-5 pt-3.5 border-t border-zinc-800/80 flex items-center justify-center gap-1.5 text-[10px] text-zinc-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Disimpan secara lokal tanpa kata sandi bawaan</span>
          </div>
        </div>
      </div>
    </div>
  );
}
