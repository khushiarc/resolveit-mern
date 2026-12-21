import { useCallback, useEffect, useState } from "react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import CustomerDashboard from "./CustomerDashboard";
import AgentDashboard from "./AgentDashboard";

import LoadingState from "../../components/dashboard/LoadingState";
import EmptyState from "../../components/dashboard/EmptyState";

const DashboardPage = () => {
  const { user } = useAuth();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const firstResponse = await api.get("/tickets", {
        params: {
          page: 1,
          limit: 50,
        },
      });

      const firstData = firstResponse.data;
      let allTickets = firstData.tickets || [];

      const totalPages = firstData.totalPages || 1;

      if (totalPages > 1) {
        const remainingRequests = [];

        for (let page = 2; page <= totalPages; page += 1) {
          remainingRequests.push(
            api.get("/tickets", {
              params: {
                page,
                limit: 50,
              },
            }),
          );
        }

        const remainingResponses = await Promise.all(remainingRequests);

        remainingResponses.forEach((response) => {
          allTickets = allTickets.concat(response.data.tickets || []);
        });
      }

      setTickets(allTickets);
    } catch (err) {
      console.error("Dashboard ticket loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <h3>Unable to load dashboard</h3>
        <p>{error}</p>
        <button onClick={fetchTickets} className="retry-button">
          Try again
        </button>
      </div>
    );
  }

  if (user?.role === "agent") {
    return <AgentDashboard tickets={tickets} />;
  }

  if (user?.role === "customer") {
    return <CustomerDashboard tickets={tickets} />;
  }

  return (
    <EmptyState
      title="Account role not recognized"
      description="Please contact the administrator."
    />
  );
};

export default DashboardPage;
