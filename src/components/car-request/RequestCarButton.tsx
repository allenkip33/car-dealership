"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { CURRENCY } from "@/lib/money";
import { RequestCarForm } from "./RequestCarForm";

export function RequestCarButton({ look }: { look?: "main" | "quiet" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button look={look} onClick={() => setOpen(true)}>Ask for a car</Button>
      <Modal title="Ask for a car" open={open} onClose={() => setOpen(false)}>
        <RequestCarForm currency={CURRENCY} />
      </Modal>
    </>
  );
}
