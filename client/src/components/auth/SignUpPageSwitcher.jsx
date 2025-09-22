// SignupPageSwitcher.jsx
import React from "react";
import { useSearchParams } from "react-router-dom";
import ClientSignup from "./ClientSignup";
import FreelancerSignup from "./FreelancerSignup";

export default function SignupPageSwitcher() {
  const [searchParams] = useSearchParams();
  const role = searchParams.get("role");

  if (role === "client") return <ClientSignup />;
  if (role === "freelancer") return <FreelancerSignup />;
  return <div className="p-6">Please select signup role first.</div>;
}
