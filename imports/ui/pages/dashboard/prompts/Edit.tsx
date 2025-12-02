import { Accounts } from "meteor/accounts-base";
import { Meteor } from "meteor/meteor";
import React, { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Alert } from "react-bootstrap";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth, usePrompt } from "../../../hooks";
import { type IPromptFormData } from "../../../components/molecules";
import { DashboardTemplate } from "../templates/Dashboard";
import { PromptEditTemplate } from "../templates/PromptEdit";

const emptyFormData: IPromptFormData = {
  title: "",
  description: "",
  content: "",
  category: "coding",
  tags: [],
  price: 0,
};

/**
 * Dashboard Prompt Edit/Create Page
 *
 * Create new prompts or edit existing ones.
 */
export const DashboardPromptEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);

  const { user, userId, loading: authLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { prompt } = usePrompt(id);
  const userEmail = user?.emails?.[0]?.address;

  // Form state
  const [values, setValues] = useState<IPromptFormData>(emptyFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  // Initialize form with prompt data
  useEffect(() => {
    if (prompt) {
      setValues({
        title: prompt.title,
        description: prompt.description,
        content: prompt.content,
        category: prompt.category,
        tags: prompt.tags || [],
        price: prompt.price,
      });
    }
  }, [prompt]);

  // Not logged in - check userId (available on server via FastRender)
  if (!userId && !authLoading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-body-secondary">
        <Alert variant="warning" className="text-center">
          <p className="fw-medium mb-2">Please log in to access the dashboard</p>
          <Link to="/account" className="btn btn-primary">
            Go to Login
          </Link>
        </Alert>
      </div>
    );
  }

  // Handlers
  const handleChange = (field: keyof IPromptFormData, value: unknown) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setError(undefined);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(undefined);

    const method = isEditMode ? "prompts.update" : "prompts.create";
    const args = isEditMode ? [id, values] : [values];

    Meteor.call(method, ...args, (err: Meteor.Error, result: string) => {
      setIsSubmitting(false);
      if (err) {
        setError(err.message || "An error occurred");
      } else {
        // Navigate to edit page for new prompts, or back to list
        if (!isEditMode && result) {
          navigate(`/dashboard/prompts/${result}`);
        } else {
          navigate("/dashboard/prompts");
        }
      }
    });
  };

  const handleCancel = () => {
    navigate("/dashboard/prompts");
  };

  const handlePublish = () => {
    if (!id) return;
    setIsSubmitting(true);
    Meteor.call("prompts.publish", id, (err: Meteor.Error) => {
      setIsSubmitting(false);
      if (err) {
        setError(err.message || "Failed to publish");
      }
    });
  };

  const handleArchive = () => {
    if (!id) return;
    setIsSubmitting(true);
    Meteor.call("prompts.archive", id, (err: Meteor.Error) => {
      setIsSubmitting(false);
      if (err) {
        setError(err.message || "Failed to archive");
      }
    });
  };

  const handleLogout = () => {
    Accounts.logout(() => navigate("/"));
  };

  const pageTitle = isEditMode ? "Edit Prompt" : "Create Prompt";

  // For edit mode: show not found if no prompt after suspense resolves
  const notFound = isEditMode && !prompt;

  return (
    <>
      <Helmet>
        <title>{pageTitle} | Dashboard</title>
      </Helmet>

      <DashboardTemplate
        title={pageTitle}
        currentPath={location.pathname}
        userEmail={userEmail}
        onLogout={handleLogout}
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Prompts", href: "/dashboard/prompts" },
          { label: isEditMode ? "Edit" : "New", active: true },
        ]}
      >
        <PromptEditTemplate
          mode={isEditMode ? "edit" : "create"}
          isLoading={false}
          notFound={notFound}
          values={values}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          onPublish={isEditMode && prompt?.status === "draft" ? handlePublish : undefined}
          onArchive={isEditMode && prompt?.status === "published" ? handleArchive : undefined}
          status={prompt?.status}
          isSubmitting={isSubmitting}
          error={error}
        />
      </DashboardTemplate>
    </>
  );
};
