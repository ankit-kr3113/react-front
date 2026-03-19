import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';
import Chart from 'react-apexcharts';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const PERIODS = { YEAR: 'year', MONTH: 'month', DAY: 'day' };
const DISPLAY_MODES = { CURRENCY: 'currency', KWH: 'kwh' };

export default function EnergyConsumptionBox({ box }) {
  const { state } = useContext(AppContext);
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState(PERIODS.MONTH);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [displayMode, setDisplayMode] = useState(DISPLAY_MODES.CURRENCY);
  const [totalConsumption, setTotalConsumption] = useState(0);

  const getGroupBy = () => {
    switch (selectedPeriod) {
      case PERIODS.YEAR: return 'month';
      case PERIODS.MONTH: return 'day';
      case PERIODS.DAY: return 'hour';
      default: return 'day';
    }
  };

  const getDateRange = () => {
    let startDate, endDate;
    switch (selectedPeriod) {
      case PERIODS.YEAR:
        startDate = new Date(selectedDate.getFullYear(), 0, 1);
        endDate = new Date(selectedDate.getFullYear() + 1, 0, 1);
        break;
      case PERIODS.MONTH:
        startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
        endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1);
        break;
      case PERIODS.DAY:
        startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
        endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate() + 1);
        break;
      default:
        startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
        endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1);
    }
    return { startDate, endDate };
  };

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      try {
        if (!box.device_features || box.device_features.length === 0) {
          if (mounted) setLoading(false);
          return;
        }
        setLoading(true);
        setError(null);
        
        const { startDate, endDate } = getDateRange();
        const data = await state.httpClient.get('/api/v1/device_feature/energy_consumption', {
          device_features: box.device_features.join(','),
          from: startDate.toISOString(),
          to: endDate.toISOString(),
          group_by: getGroupBy(),
          display_mode: displayMode
        });

        if (!mounted) return;

        let total = 0;
        const newSeries = [];

        const allTimestamps = new Set();
        data.forEach(d => {
          if (d.values) d.values.forEach(v => allTimestamps.add(new Date(v.created_at).getTime()));
        });
        const sortedTimestamps = Array.from(allTimestamps).sort();

        data.forEach(deviceData => {
          const isSubscription = deviceData.deviceFeature && deviceData.deviceFeature.is_subscription === true;
          if (isSubscription && !box.show_subscription_prices) return;

          const name = deviceData.deviceFeature && deviceData.deviceFeature.name 
            ? `${deviceData.device.name} - ${deviceData.deviceFeature.name}` 
            : deviceData.device.name;

          const valueMap = new Map();
          if (deviceData.values) {
            deviceData.values.forEach(val => {
               total += parseFloat(val.sum_value || 0);
               valueMap.set(new Date(val.created_at).getTime(), parseFloat(val.sum_value || 0));
            });
          }

          const seriesData = sortedTimestamps.map(ts => ({ x: ts, y: valueMap.get(ts) || 0 }));
          newSeries.push({ name, data: seriesData });
        });

        setTotalConsumption(total);
        setSeries(newSeries);
        setLoading(false);
      } catch (e) {
        console.error(e);
        if (mounted) {
          setError(e.message || 'Error fetching data');
          setLoading(false);
        }
      }
    };
    fetchData();
    return () => { mounted = false; };
  }, [box.device_features, selectedPeriod, selectedDate, displayMode, state.httpClient]);

  const options = {
    chart: { type: 'bar', stacked: true, toolbar: { show: false } },
    xaxis: { type: 'datetime' },
    yaxis: {
      labels: { formatter: (val) => val ? val.toFixed(2) : '0' }
    },
    dataLabels: { enabled: false }
  };

  return (
    <div className="card glass-card mb-4">
      <div className="card-header border-0 pb-0 d-flex justify-content-between align-items-center">
        <h5 className="card-title m-0 text-muted">{box.name || 'Energy Consumption'}</h5>
      </div>
      <div className="card-body">
        
        {/* Controls */}
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
          <div className="btn-group mb-2">
            <button className={`btn btn-sm ${selectedPeriod === PERIODS.DAY ? 'btn-primary' : 'btn-outline-primary'}`} 
              onClick={() => setSelectedPeriod(PERIODS.DAY)}>Day</button>
            <button className={`btn btn-sm ${selectedPeriod === PERIODS.MONTH ? 'btn-primary' : 'btn-outline-primary'}`} 
              onClick={() => setSelectedPeriod(PERIODS.MONTH)}>Month</button>
            <button className={`btn btn-sm ${selectedPeriod === PERIODS.YEAR ? 'btn-primary' : 'btn-outline-primary'}`} 
              onClick={() => setSelectedPeriod(PERIODS.YEAR)}>Year</button>
          </div>
          
          <div className="mb-2">
            <DatePicker 
              selected={selectedDate} 
              onChange={date => setSelectedDate(date)} 
              showMonthYearPicker={selectedPeriod === PERIODS.MONTH}
              showYearPicker={selectedPeriod === PERIODS.YEAR}
              className="form-control form-control-sm"
              dateFormat={selectedPeriod === PERIODS.YEAR ? 'yyyy' : (selectedPeriod === PERIODS.MONTH ? 'MMMM yyyy' : 'dd/MM/yyyy')}
            />
          </div>

          <div className="btn-group mb-2">
            <button className={`btn btn-sm ${displayMode === DISPLAY_MODES.CURRENCY ? 'btn-secondary' : 'btn-outline-secondary'}`} 
              onClick={() => setDisplayMode(DISPLAY_MODES.CURRENCY)}>Curr</button>
            <button className={`btn btn-sm ${displayMode === DISPLAY_MODES.KWH ? 'btn-secondary' : 'btn-outline-secondary'}`} 
              onClick={() => setDisplayMode(DISPLAY_MODES.KWH)}>kWh</button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="d-flex justify-content-center py-5"><div className="spinner"></div></div>
        ) : error ? (
           <div className="alert alert-danger">{error}</div>
        ) : series.length === 0 ? (
          <p className="text-muted text-center py-4">No data</p>
        ) : (
          <div>
            <div className="text-center mb-3">
              <span className="text-muted small">Total</span>
              <h4 className="fw-bold mb-0 text-primary">
                {totalConsumption.toFixed(2)} {displayMode === DISPLAY_MODES.CURRENCY ? '$' : 'kWh'}
              </h4>
            </div>
            <Chart options={options} series={series} type="bar" height={300} />
          </div>
        )}
      </div>
    </div>
  );
}
