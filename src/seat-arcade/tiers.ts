export const tiers = [
 { kind:'base', title:'Base', xp:0, perk:'Access all Play USD games' },
 { kind:'bronze', title:'Bronze', xp:1000, perk:'Bronze 3D emblem' },
 { kind:'silver', title:'Silver', xp:5000, perk:'Silver 3D emblem' },
 { kind:'gold', title:'Gold', xp:25000, perk:'Animated gold emblem' },
 { kind:'platinum', title:'Platinum', xp:100000, perk:'Platinum 3D emblem' },
 { kind:'emerald', title:'Emerald', xp:300000, perk:'Emerald 3D emblem' },
 { kind:'diamond', title:'Diamond', xp:750000, perk:'Diamond 3D emblem' },
 { kind:'obsidian', title:'Obsidian', xp:1500000, perk:'Obsidian 3D emblem' },
];

export function currentTier(xp: number) {
  for (let index = tiers.length - 1; index > 0; index--) {
    if (xp >= tiers[index]!.xp) return index;
  }
  return 0;
}
