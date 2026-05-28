const CATEGORY_COLORS = [
  'bg-[#15475A]/50 text-[#15475A]', // primary teal
  'bg-[#F4AC45]/50 text-[#F4AC45]', // accent
  'bg-[#75485E]/50 text-[#75485E]', // mauve
  'bg-[#808F85]/50 text-[#808F85]', // olive
];

export function getCategoryColor(category: string) {
  let hash = 0;

  for (let i = 0; i < category.length; i++) {
    hash = category.charCodeAt(i) + ((hash << 5) - hash);
  }

  const index = Math.abs(hash) % CATEGORY_COLORS.length;

  return CATEGORY_COLORS[index];
}
