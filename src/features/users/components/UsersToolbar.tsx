// src/features/users/components/UsersToolbar.tsx
import React from "react";
import { Shield, Activity, Lock } from "lucide-react";
import { BaseToolbar, GlassDropdown, type DropdownOption } from "@/components/shared";
import { ROLE_FILTER_OPTIONS, STATUS_OPTIONS } from "@/utils/userHelpers";

import type { LockedManagedRole } from "../hooks/useUsers";

interface UsersToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  roleFilter: string;
  onRoleFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  onRefresh: () => void;
  isLoading: boolean;
  lockedRole?: LockedManagedRole;
}

export const UsersToolbar: React.FC<UsersToolbarProps> = ({
  searchTerm,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  statusFilter,
  onStatusFilterChange,
  onRefresh,
  isLoading,
  lockedRole = null,
}) => {
  const roleOptions: DropdownOption[] = ROLE_FILTER_OPTIONS.map((r) => ({
    value: r,
    label: r === "Semua Role" ? r : `Role: ${r}`,
  }));

  const statusOptions: DropdownOption[] = STATUS_OPTIONS.map((s) => ({
    value: s,
    label: s === "Semua Status" ? s : `Status: ${s}`,
  }));

  return (
    <BaseToolbar
      search={searchTerm}
      onSearchChange={onSearchChange}
      placeholder="Cari nama atau username pengguna..."
      onRefresh={onRefresh}
      isLoading={isLoading}
      searchIconColorClass="text-indigo-400"
    >
      {/* Dropdown Filter Role */}
      <GlassDropdown
        value={lockedRole ?? roleFilter}
        onChange={onRoleFilterChange}
        options={roleOptions}
        defaultLabel="Semua Role"
        icon={
          lockedRole ? (
            <Lock className="w-3.5 h-3.5 text-amber-400" />
          ) : (
            <Shield className="w-3.5 h-3.5 text-indigo-400" />
          )
        }
        activeColorClass="border-zinc-700 bg-zinc-800 text-white"
        minWidthClass="min-w-[180px]"
        disabled={Boolean(lockedRole)}
      />

      {/* Dropdown Filter Status */}
      <GlassDropdown
        value={statusFilter}
        onChange={onStatusFilterChange}
        options={statusOptions}
        defaultLabel="Semua Status"
        icon={<Activity className="w-3.5 h-3.5 text-emerald-400" />}
        activeColorClass="border-zinc-700 bg-zinc-800 text-white"
        minWidthClass="min-w-[180px]"
      />
    </BaseToolbar>
  );
};