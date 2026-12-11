export const tiers = [
 { kind:'base', title:'Base', xp:0, perk:'Access all games' },
 { kind:'bronze', title:'Bronze', xp:100_000, perk:'Bronze 3D emblem' },
 { kind:'silver', title:'Silver', xp:1_000_000, perk:'Silver 3D emblem' },
 { kind:'gold', title:'Gold', xp:5_000_000, perk:'Animated gold emblem' },
 { kind:'platinum', title:'Platinum', xp:20_000_000, perk:'Platinum 3D emblem' },
 { kind:'emerald', title:'Emerald', xp:75_000_000, perk:'Emerald 3D emblem' },
 { kind:'diamond', title:'Diamond', xp:250_000_000, perk:'Diamond 3D emblem' },
 { kind:'obsidian', title:'Obsidian', xp:1_000_000_000, perk:'Obsidian 3D emblem' },
];

export function currentTier(xp: number) {
  for (let index = tiers.length - 1; index > 0; index--) {
    if (xp >= tiers[index]!.xp) return index;
  }
  return 0;
}
