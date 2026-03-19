import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';
import Chart from 'react-apexcharts';

export default function GaugeBox({ box }) {
  const { state } = useContext(AppContext);
  const [deviceFeature, setDeviceFeature] = useState(null);
  const [boxName, setBoxName] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      try {
        if (!box.device_feature) {
          if (mounted) setLoading(false);
          return;
        }
        const res = await state.httpClient.get('/api/v1/device', {
          device_feature_selectors: box.device_feature
        });
        if (mounted) {
          if (res.length > 0 && res[0].features) {
            const f = res[0].features.find(feat => feat.selector === box.device_feature);
            if (f) {
              setDeviceFeature(f);
              setBoxName(res[0].name);
            }
          }
          setLoading(false);
        }
      } catch (e) {
        console.error(e);
        if (mounted) setLoading(false);
      }
    };
    fetchData();
    return () => { mounted = false; };
  }, [box.device_feature, state.httpClient]);

  if (loading) {
    return (
      <div className="card glass-card mb-4" style={{ minHeight: '120px' }}>
        <div className="card-body d-flex align-items-center justify-content-center">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (!deviceFeature) {
    return (
      <div className="card glass-card mb-4">
        <div className="card-body text-center">
          <p className="text-muted">No device found</p>
        </div>
      </div>
    );
  }

  const min = deviceFeature.min !== null && deviceFeature.min !== undefined ? deviceFeature.min : 0;
  const max = deviceFeature.max !== null && deviceFeature.max !== undefined ? deviceFeature.max : 100;
  const value = deviceFeature.last_value !== null && deviceFeature.last_value !== undefined ? deviceFeature.last_value : 0;
  const percentage = max !== min ? Math.round(((value - min) / (max - min)) * 100) : 0;

  const options = {
    chart: { type: 'radialBar', offsetY: -10, toolbar: { show: false } },
    plotOptions: {
      radialBar: {
        startAngle: -135,
        endAngle: 135,
        dataLabels: {
          name: { fontSize: '16px', offsetY: 120 },
          value: { 
            offsetY: 76, 
            fontSize: '22px', 
            formatter: () => `${value.toFixed(1)} ${deviceFeature.unit || ''}`
          }
        }
      }
    },
    fill: {
      type: 'gradient',
      gradient: { shade: 'dark', shadeIntensity: 0.15, inverseColors: false, opacityFrom: 1, opacityTo: 1, stops: [0, 50, 65, 91] }
    },
    stroke: { dashArray: 4 },
    labels: [boxName || box.name || 'Value']
  };

  return (
    <div className="card glass-card mb-4">
      <div className="card-body p-0 pt-3">
        <Chart options={options} series={[percentage]} type="radialBar" height={250} />
      </div>
    </div>
  );
}
