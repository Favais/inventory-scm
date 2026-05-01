import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  RechartsDevtools,
  RECHARTS_DEVTOOLS_PORTAL_ID,
} from '@recharts/devtools';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

export interface StockMovement {
  date: string;
  stockIn: number;
  stockOut: number;
}
export const stockMovementData: StockMovement[] = [
  { date: 'Nov', stockIn: 1200, stockOut: 900 },
  { date: 'Dec', stockIn: 600, stockOut: 500 },
  { date: 'Jan', stockIn: 1700, stockOut: 1300 },
  { date: 'Feb', stockIn: 1400, stockOut: 1200 },
  { date: 'Mar', stockIn: 1800, stockOut: 1500 },
  { date: 'Apr', stockIn: 2000, stockOut: 1700 },
];

const StockMvChart = () => {
  return (
    <div className='bg-white rounded-lg shadow p-3 cursor-pointer hover:shadow-lg h-full'>
      <div className='flex justify-between p-2'>
        <p className='text-s font-medium text-gray-600'>Stock Movement</p>
        <Select defaultValue='monthly'>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='monthly'>Monthly</SelectItem>
            <SelectItem value='weekly'>Weekly</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <AreaChart
        data={stockMovementData}
        style={{
          width: '100%',
          //   height: '100%'
          //   maxHeight: '70vh',
          //   maxWidth: '700px',
          aspectRatio: 2,
        }}
        margin={{
          top: 20,
          bottom: 0,
          left: 10,
          right: 10,
        }}
        responsive
      >
        <Legend
          align='right'
          //   verticalAlign='bottom'
          wrapperStyle={{ marginTop: 0, fontSize: 14 }}
        />
        <Tooltip />
        <CartesianGrid
          //   strokeDasharray='10'
          horizontal={true}
          vertical={false}
        />
        <XAxis
          dataKey='date'
          tick={{ fontSize: 12, display: 'flex' }}
          axisLine={false}
          tickLine={false}
          tickMargin={10}
          minTickGap={20}
          scale='auto'
        />
        <YAxis
          width='auto'
          tick={{ fontSize: 12 }}
          tickFormatter={(value) => `${value / 1000}K`}
          axisLine={false}
          tickLine={false}
          minTickGap={10}
          tickMargin={20}
          //   domain={['dataMin - 200', 'dataMax + 200']}
        />
        <Area
          name='Stock In'
          type='monotone'
          dataKey='stockIn'
          fill='#F4AC45'
          stroke='#F4AC45'
        />
        <Area
          name='Stock In'
          type='monotone'
          dataKey='stockOut'
          fill='#15475A'
          stroke='F4AC45'
        />
      </AreaChart>
    </div>
  );
};

export default StockMvChart;
