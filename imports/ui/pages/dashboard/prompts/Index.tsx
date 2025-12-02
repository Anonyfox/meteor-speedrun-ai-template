import { Accounts } from "meteor/accounts-base";
import { Meteor } from "meteor/meteor";
import React, { useMemo, useState } from "react";
import { Alert } from "react-bootstrap";
import { Helmet } from "react-helmet-async";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { type IPromptCardProps } from "../../../components/molecules";
import { useAuth, usePrompts } from "../../../hooks";
import { DashboardTemplate } from "../templates/Dashboard";
import {
  PromptsListTemplate,
  type StatusFilter,
} from "../templates/PromptsList";

/**
 * Dashboard Prompts List Page
 *
 * Lists and manages user's prompts with filtering.
 */
export const DashboardPromptsPage: React.FC = () => {
  // All hooks must be called before any early returns
  const { user, userId, loading: authLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { prompts } = usePrompts({ owned: true });
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const userEmail = user?.emails?.[0]?.address;

  // Client-side filtering (hook must be before returns)
  const filteredPrompts = useMemo(() => {
    return prompts.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (searchTerm.trim()) {
        const search = searchTerm.toLowerCase();
        return (
          p.title.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search) ||
          p.tags?.some((t) => t.toLowerCase().includes(search))
        );
      }
      return true;
    });
  }, [prompts, searchTerm, statusFilter]);

  // Convert to card props (derived, not a hook)
  const promptCards: IPromptCardProps[] = useMemo(
    () =>
      filteredPrompts.map((p) => ({
        id: p._id || "",
        title: p.title,
        description: p.description,
        category: p.category,
        price: p.price,
        status: p.status,
        tags: p.tags,
      })),
    [filteredPrompts],
  );

  // Handlers
  const handleEdit = (id: string) => {
    navigate(`/dashboard/prompts/${id}`);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Delete this prompt? This cannot be undone.")) return;
    Meteor.call("prompts.remove", id, (error: Meteor.Error) => {
      if (error) alert(`Error: ${error.message}`);
    });
  };

  const handleLogout = () => {
    Accounts.logout(() => navigate("/"));
  };

  // Not logged in - check userId (available on server via FastRender)
  if (!userId && !authLoading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-body-secondary">
        <Alert variant="warning" className="text-center">
          <p className="fw-medium mb-2">
            Please log in to access the dashboard
          </p>
          <Link to="/account" className="btn btn-primary">
            Go to Login
          </Link>
        </Alert>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>My Prompts | Dashboard</title>
      </Helmet>

      <DashboardTemplate
        title="My Prompts"
        currentPath={location.pathname}
        userEmail={userEmail}
        onLogout={handleLogout}
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Prompts", active: true },
        ]}
        actions={
          <Link to="/dashboard/prompts/new" className="btn btn-primary">
            + New Prompt
          </Link>
        }
      >
        <PromptsListTemplate
          prompts={promptCards}
          isLoading={false}
          totalCount={prompts.length}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </DashboardTemplate>
    </>
  );
};
