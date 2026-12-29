// src/features/auth/hooks/useFirstBootSetup.ts
import { useState, type FormEvent } from "react";
import { getNormalizedPbBaseUrl } from "./useBackendBootstrap";

export interface FirstBootFormValues {
  username: string;
  name: string;
  email: string;
  password: string;
  passwordConfirm: string;
}

export type FirstBootField = keyof FirstBootFormValues;
export type FirstBootFieldErrors = Partial<Record<FirstBootField, string>>;
interface SetupErrorResponse { message?: string; fields?: Record<string, string> }

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(values: FirstBootFormValues): FirstBootFieldErrors {
  const errors: FirstBootFieldErrors = {};
  const username = values.username.trim();
  const name = values.name.trim();
  const email = values.email.trim();

  if (!username) errors.username = "Username wajib diisi.";
  else if (username.length < 3 || username.length > 50)
    errors.username = "Username harus terdiri dari 3 hingga 50 karakter.";
  else if (!USERNAME_PATTERN.test(username))
    errors.username = "Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.";

  if (!name) errors.name = "Nama lengkap wajib diisi.";
  if (email && !EMAIL_PATTERN.test(email)) errors.email = "Format email tidak valid.";

  if (!values.password) errors.password = "Kata sandi wajib diisi.";
  else if (values.password.length < 8) errors.password = "Kata sandi minimal 8 karakter.";

  if (!values.passwordConfirm) errors.passwordConfirm = "Konfirmasi kata sandi wajib diisi.";
  else if (values.passwordConfirm !== values.password)
    errors.passwordConfirm = "Konfirmasi kata sandi tidak cocok.";

  return errors;
}

interface UseFirstBootSetupOptions { onSuccess: (username: string) => void }

export function useFirstBootSetup({ onSuccess }: UseFirstBootSetupOptions) {
  const [values, setValues] = useState<FirstBootFormValues>({
    username: "",
    name: "",
    email: "",
    password: "",
    passwordConfirm: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FirstBootFieldErrors>({});
  const [formError, setFormError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const setField = (field: FirstBootField, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    if (formError) setFormError("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setFormError("Periksa kembali kolom yang ditandai sebelum menyimpan.");
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setFormError("");
    const payload = {
      username: values.username.trim(),
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      passwordConfirm: values.passwordConfirm,
    };

    try {
      const res = await fetch(`${getNormalizedPbBaseUrl()}/api/setup/init-admin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 201) {
        onSuccess(payload.username);
        return;
      }
      const data = (await res.json().catch(() => ({}))) as SetupErrorResponse;
      if (data.fields && typeof data.fields === "object") {
        setFieldErrors(data.fields as FirstBootFieldErrors);
      }
      setFormError(data.message || "Gagal menyimpan akun administrator awal.");
    } catch {
      setFormError("Tidak dapat terhubung ke server database lokal. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return { values, fieldErrors, formError, isSubmitting, setField, handleSubmit };
}
