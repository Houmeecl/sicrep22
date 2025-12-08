'use client'

import RoleSelector from "@/app/components/RoleSelector";

export default function Roles() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Roles & Usuarios</h1>
        <p className="text-muted-foreground">
          Gestión de permisos y tipos de usuario del sistema
        </p>
      </div>
      
      <RoleSelector />
    </div>
  );
}
