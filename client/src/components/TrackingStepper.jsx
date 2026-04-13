import { StatusBadge } from "./ui";

function TrackingStepper({ order }) {
  const events = [...(order?.trackingEvents || [])].sort(
    (left, right) => new Date(left.createdAt) - new Date(right.createdAt)
  );

  if (events.length === 0) {
    return null;
  }

  return (
    <div className="tracking-stepper">
      {events.map((event, index) => (
        <div key={`${event.status}-${event.createdAt}-${index}`} className="tracking-step">
          <div className="tracking-marker" />
          <div className="tracking-content">
            <div className="mini-card-head">
              <StatusBadge value={event.status} />
              <small>{new Date(event.createdAt).toLocaleString("en-IN")}</small>
            </div>
            <p>{event.note}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default TrackingStepper;
