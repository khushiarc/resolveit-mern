import { Ticket } from "lucide-react";

const EmptyState = ({
  title = "No tickets found",
  description = "Your tickets will appear here when available.",
}) => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Ticket size={25} />
      </div>

      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
};

export default EmptyState;
