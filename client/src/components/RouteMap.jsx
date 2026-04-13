function RouteMap({ stops = [], title = "Route map" }) {
  const positionedStops = stops.filter(
    (stop) => typeof stop.location?.lat === "number" && typeof stop.location?.lng === "number"
  );

  if (positionedStops.length < 2) {
    return (
      <div className="map-card empty">
        <strong>{title}</strong>
        <p>Map view becomes available when at least two stops have coordinates.</p>
      </div>
    );
  }

  const lats = positionedStops.map((stop) => stop.location.lat);
  const lngs = positionedStops.map((stop) => stop.location.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latRange = maxLat - minLat || 0.01;
  const lngRange = maxLng - minLng || 0.01;

  const points = positionedStops.map((stop) => {
    const x = 24 + ((stop.location.lng - minLng) / lngRange) * 252;
    const y = 180 - ((stop.location.lat - minLat) / latRange) * 132;

    return {
      ...stop,
      x,
      y,
    };
  });

  const polylinePoints = points.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <div className="map-card">
      <div className="mini-card-head">
        <strong>{title}</strong>
        <span className="subtle-inline">{positionedStops.length} stops mapped</span>
      </div>
      <svg viewBox="0 0 300 210" className="route-map-svg" role="img" aria-label={title}>
        <rect x="0" y="0" width="300" height="210" rx="24" className="map-bg" />
        <polyline points={polylinePoints} className="map-line" />
        {points.map((point) => (
          <g key={point.id || point.sequence}>
            <circle cx={point.x} cy={point.y} r="11" className={`map-stop ${point.status}`} />
            <text x={point.x} y={point.y + 4} textAnchor="middle" className="map-stop-label">
              {point.sequence}
            </text>
          </g>
        ))}
      </svg>
      <div className="map-legend">
        {points.map((point) => (
          <div key={`${point.id || point.sequence}-legend`} className="map-legend-row">
            <span className="map-pin">{point.sequence}</span>
            <div>
              <strong>{point.label}</strong>
              <p>{point.address}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RouteMap;
