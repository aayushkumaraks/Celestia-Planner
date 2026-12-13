import type { CharacterRole, ElementType } from '../../types/knowledge';

export const ELEMENT_STYLES: Record<
  ElementType,
  { badge: string; border: string; text: string; dot: string; icon: string }
> = {
  Pyro: {
    badge: 'bg-[#d94f3d]/15 text-[#b43322] border-[#d94f3d]/40',
    border: 'border-[#d94f3d]/45',
    text: 'text-[#c9412f]',
    dot: 'bg-[#e35643]',
    icon: '🔥',
  },
  Hydro: {
    badge: 'bg-[#368ce2]/15 text-[#2264a8] border-[#368ce2]/40',
    border: 'border-[#368ce2]/45',
    text: 'text-[#2b72bc]',
    dot: 'bg-[#3b96f0]',
    icon: '💧',
  },
  Electro: {
    badge: 'bg-[#8d52c9]/15 text-[#67349c] border-[#8d52c9]/40',
    border: 'border-[#8d52c9]/45',
    text: 'text-[#733cad]',
    dot: 'bg-[#9b5de0]',
    icon: '⚡',
  },
  Cryo: {
    badge: 'bg-[#45a8c4]/15 text-[#236f85] border-[#45a8c4]/40',
    border: 'border-[#45a8c4]/45',
    text: 'text-[#2c829b]',
    dot: 'bg-[#57c2df]',
    icon: '❄️',
  },
  Anemo: {
    badge: 'bg-[#3da68e]/15 text-[#1f6e5c] border-[#3da68e]/40',
    border: 'border-[#3da68e]/45',
    text: 'text-[#26826d]',
    dot: 'bg-[#47bfa3]',
    icon: '🍃',
  },
  Geo: {
    badge: 'bg-[#c78b2a]/15 text-[#8a5b11] border-[#c78b2a]/40',
    border: 'border-[#c78b2a]/45',
    text: 'text-[#9e6916]',
    dot: 'bg-[#e0a23b]',
    icon: '🪨',
  },
  Dendro: {
    badge: 'bg-[#529e3a]/15 text-[#356e23] border-[#529e3a]/40',
    border: 'border-[#529e3a]/45',
    text: 'text-[#3e7d2b]',
    dot: 'bg-[#67ba4c]',
    icon: '🌿',
  },
};

export const ROLE_LABELS: Record<CharacterRole, string> = {
  on_field_dps: 'Main DPS',
  off_field_dps: 'Sub-DPS',
  buffer: 'Buffer',
  healer: 'Healer',
  shielder: 'Shielder',
  enabler: 'Enabler',
};
