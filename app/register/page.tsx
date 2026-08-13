"use client";

import ProtectedAuthPage from "@/components/ProtectedAuthPage";
import { AuthForms } from "@/components/AuthForms";

export default function RegisterPage() {
  return (
    <ProtectedAuthPage>
      <AuthForms initialMode="register" />
    </ProtectedAuthPage>
  );
}
