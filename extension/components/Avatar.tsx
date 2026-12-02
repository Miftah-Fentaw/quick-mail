import { useState } from 'react';

import { useAccount } from '@/hooks/useAccount';
import { useAccountPhoto } from '@/hooks/useAccountPhoto';
import type { Person } from '@/lib/types';

/** The kind of solid colours Google gives to people without a photo. */
const COLORS = [
  '#c2185b',
  '#7b1fa2',
  '#3f51b5',
  '#0277bd',
  '#00796b',
  '#558b2f',
  '#d84315',
  '#a75b00',
  '#5d4037',
  '#455a64',
];

/** The same address always gets the same colour. */
function colorFor(email: string): string {
  let hash = 0;
  for (const char of email) hash = (hash * 31 + char.charCodeAt(0)) % 100_003;
  return COLORS[hash % COLORS.length]!;
}

/** Covers the letter once it has loaded. */
function AccountPhoto() {
  const { data: photo } = useAccountPhoto();
  const [brokenPhoto, setBrokenPhoto] = useState<string>();
  if (!photo || photo === brokenPhoto) return null;
  return (
    <img
      src={photo}
      alt=""
      draggable={false}
      // Google turns down requests that say which page they come from.
      referrerPolicy="no-referrer"
      onError={() => setBrokenPhoto(photo)}
      className="absolute inset-0 size-full object-cover"
    />
  );
}

interface AvatarProps {
  person: Person;
  isLarge?: boolean;
}

/** A letter, or the Google photo when it is the signed-in user. */
export function Avatar({ person, isLarge = false }: AvatarProps) {
  const { account } = useAccount();
  const isUser = person.email.toLowerCase() === account?.email.toLowerCase();
  const letter = (person.name || person.email).charAt(0).toUpperCase();
  return (
    <span
      aria-hidden
      style={{ backgroundColor: colorFor(person.email) }}
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full font-medium text-white select-none ${
        isLarge ? 'size-20 text-4xl' : 'size-9 text-sm'
      }`}
    >
      {letter}
      {isUser && <AccountPhoto />}
    </span>
  );
}
