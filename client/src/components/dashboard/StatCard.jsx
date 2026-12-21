import { ArrowUpRight } from "lucide-react";

const StatCard = ({ title, value, icon: Icon, description }) => {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <div className="stat-icon">
          <Icon size={21} />
        </div>
        <ArrowUpRight size={17} className="stat-arrow" />
      </div>

      <h3>{value ?? 0}</h3>
      <p className="stat-title">{title}</p>
      {description && <span className="stat-description">{description}</span>}
    </article>
  );
};

export default StatCard;
