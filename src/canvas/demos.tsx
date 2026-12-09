/** Small stateful wrappers that let controlled components respond to input. */
import { useState, type ReactNode } from "react";
import { Button, Dialog, ShareIcon, Tag, type DialogSize, type TagSize, type TagVariant } from "../components";

export function TagToggleDemo({
  label,
  initial,
  variant,
  size,
}: {
  label: string;
  initial: boolean;
  variant?: TagVariant;
  size?: TagSize;
}) {
  const [selected, setSelected] = useState(initial);
  return <Tag label={label} variant={variant} size={size} selected={selected} onClick={() => setSelected((s) => !s)} />;
}

/** Every dialog example opens from this same trigger. */
export function DialogDemo({
  size,
  title,
  description,
  children,
  withFooter = false,
}: {
  size?: DialogSize;
  title: string;
  description?: string;
  children?: ReactNode;
  withFooter?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button variant="secondary" iconStart={<ShareIcon size={16} />} onClick={() => setOpen(true)}>
        シェアする
      </Button>
      <Dialog
        open={open}
        onClose={close}
        size={size}
        title={title}
        description={description}
        footer={
          withFooter ? (
            <>
              <Button variant="ghost" onClick={close}>
                キャンセル
              </Button>
              <Button onClick={close}>シェアする</Button>
            </>
          ) : undefined
        }
      >
        {children}
      </Dialog>
    </>
  );
}
