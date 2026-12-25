/** Things that can appear in a crafting recipe. Add a 16x16 texture to public/items/ and a line here. */
export const ingredients: Record<string, { name: string; image: string }> = {
  gold_ingot: { name: 'Gold Ingot', image: '/items/gold_ingot.png' },
  dragon_egg: { name: 'Dragon Egg', image: '/items/dragon_egg.png' },
  diamond_sword: { name: 'Diamond Sword', image: '/items/diamond_sword.png' },
  fire_charge: { name: 'Fire Charge', image: '/items/fire_charge.png' },
};
