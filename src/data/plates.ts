/**
 * How each plate lies on the table. `width`: the picture as a part of the table's diameter, after the real size of the vessel;
 * `turn`: how far the picture is turned so that the dish faces the guest; `tall`: the height of the vessel, for its shadow; `shade`: the shadow picture against the plate.
 */
export const plates: Record<string, { width: number; turn: number; tall: number; shade: number }> = {
  'dim-sum-krevett': { width: .221, turn: 0, tall: .62, shade: 1.291 },
  karrikrevetid: { width: .224, turn: 0, tall: .46, shade: 1.291 },
  vesikastan: { width: .248, turn: 0, tall: .44, shade: 1.291 },
  'krobe-lootosejuur': { width: .238, turn: 0, tall: .44, shade: 1.291 },
  'vurtsikas-kana': { width: .262, turn: 0, tall: .24, shade: 1.292 },
  /* These are beside the menu only. */
  tuunikalasalsa: { width: .170, turn: 0, tall: .16, shade: 1.510 },
  kaheksajalg: { width: .230, turn: 0, tall: .44, shade: 1.291 },
  supp: { width: .180, turn: 0, tall: .46, shade: 1.291 },
};
