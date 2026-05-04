const builSearchParams = (
  searchParamsData: Record<string, string | number | boolean | undefined>,
  searchParam,
) => {
  const params = new URLSearchParams(searchParam);

  Object.entries(searchParamsData).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });

  return params;
};

export default builSearchParams;
