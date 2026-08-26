export type FilterConfig = {
  id: string;
  label: string;
  type: string;
  options?: { label: string; value: string }[];
  range?: { min: string; max: string };
};
