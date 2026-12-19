"use client";

import { useState } from "react";
import ResumeStartDialog from "@/components/ResumeStartDialog";

type Props = {
  label: string;
  className: string;
};

export default function TemplateResumeStart({ label, className }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {label}
      </button>

      <ResumeStartDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
