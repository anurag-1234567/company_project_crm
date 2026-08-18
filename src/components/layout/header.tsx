"use client";

interface HeaderProps {
  title: string;
}

export function Header({ title }: HeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4 md:px-6">
      <h1 className="font-display text-sm font-semibold tracking-tight">{title}</h1>
    </header>
  );
}
