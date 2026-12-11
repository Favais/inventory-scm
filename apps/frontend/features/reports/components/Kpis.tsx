const Kpis = ({ kpis }) => {
  return (
    <div className='grid grid-cols-2 gap-3 xl:grid-cols-4'>
      {kpis?.map((kpis) => (
        <div
          key={String(kpis.label)}
          className='rounded-lg border bg-white p-4'
        >
          <p className='text-sm text-gray-500'>{kpis.label}</p>
          <p className='mt-2 text-2xl font-bold'>{kpis.value}</p>
        </div>
      ))}
    </div>
  );
};

export default Kpis;
