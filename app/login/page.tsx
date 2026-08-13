"use client";

import ProtectedAuthPage from "@/components/ProtectedAuthPage";
import { AuthForms } from "@/components/AuthForms";

export default function LoginPage() {
  return (
    <ProtectedAuthPage>
      <AuthForms initialMode="login" />
    </ProtectedAuthPage>
  );
}
