import { useAuth } from "../../context/AuthContext";

const DashboardPage = () => {
  const { user } = useAuth();

  return (
    <section>
      <h1>Welcome, {user?.name}!</h1>
      <p>
        {user?.role === "agent"
          ? "Your support agent workspace."
          : "Your customer support workspace."}
      </p>
    </section>
  );
};

export default DashboardPage;
