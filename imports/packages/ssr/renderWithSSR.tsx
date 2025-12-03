/**
 * Custom SSR module - TypeScript port of communitypackages:react-router-ssr
 * with React Router v7 future flags for consistent behavior
 */

import { FastRender } from "meteor/communitypackages:fast-render";
import { Meteor } from "meteor/meteor";
import React, { StrictMode } from "react";
import type { RouteObject } from "react-router-dom";
import { ServerErrorTemplate } from "../../ui/pages/server-error/templates/ServerError";

// Future flags must be consistent between server and client
// v7_relativeSplatPath: affects route matching (both server and client)
// v7_startTransition: affects state updates (client-side RouterProvider only)
const SHARED_FUTURE_FLAGS = {
  v7_relativeSplatPath: true,
};

const CLIENT_FUTURE_FLAGS = {
  ...SHARED_FUTURE_FLAGS,
  v7_startTransition: true,
};

export interface SSROptions {
  renderTarget?: string;
}

/**
 * Main entry point - calls server or client renderer
 */
export const renderWithSSR = (
  routes: RouteObject[],
  options: SSROptions = {},
): void => {
  const { renderTarget = "react-target" } = options;

  if (Meteor.isServer) {
    serverRender(routes, renderTarget);
  } else {
    clientRender(routes, renderTarget);
  }
};

// =============================================================================
// SERVER
// =============================================================================

const serverRender = (routes: RouteObject[], renderTarget: string): void => {
  // Must use require for server-only imports in Meteor
  const { renderToPipeableStream } = require("react-dom/server");
  const {
    createStaticHandler,
    createStaticRouter,
    StaticRouterProvider,
  } = require("react-router-dom/server");
  const { HelmetProvider } = require("react-helmet-async");
  const { Headers, Request } = require("meteor/fetch");

  const handler = createStaticHandler(routes, {
    future: SHARED_FUTURE_FLAGS,
  });

  // Stream collector (same as original)
  class StreamCollector {
    chunks: string[] = [];
    write(chunk: Buffer | string) {
      this.chunks.push(Buffer.from(chunk).toString());
    }
    toString() {
      return this.chunks.join("");
    }
    on() {}
    end() {}
  }

  // Render to string using pipeable stream (same as original)
  const renderToString = (jsx: React.ReactElement): Promise<string> => {
    const collector = new StreamCollector();
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        abort();
        reject(
          new Error(
            "Timeout rendering SSR. Ensure suspendable components are wrapped in Suspense.",
          ),
        );
      }, 10000);

      const { pipe, abort } = renderToPipeableStream(jsx, {
        onShellReady: () => {
          pipe(collector);
        },
        onAllReady: () => {
          clearTimeout(timeout);
          resolve(collector.toString());
        },
        onError: (error: Error) => {
          clearTimeout(timeout);
          reject(error);
        },
        onShellError: (error: Error) => {
          clearTimeout(timeout);
          reject(error);
        },
      });
    });
  };

  // Create fetch Request from FastRender sink (same as original)
  const createFetchRequest = (sink: FastRenderSink): Request => {
    const sinkHeaders = sink.getHeaders();
    const url = sink.request.url;

    const headers = new Headers();
    for (const [key, values] of Object.entries(sinkHeaders)) {
      if (values) {
        if (Array.isArray(values)) {
          for (const value of values) {
            headers.append(key, value);
          }
        } else {
          headers.set(key, values);
        }
      }
    }

    const controller = new AbortController();

    const protocol = sinkHeaders["x-forwarded-proto"];
    const host = sinkHeaders.host;
    const baseUrl = `${protocol ? `${protocol}:` : ""}//${host}`;
    const fullUrl = `${baseUrl}${url.pathname || ""}`;

    return new Request(new URL(fullUrl), {
      method: "GET",
      headers,
      signal: controller.signal,
    });
  };

  // Check if URL is an app URL (same as original)
  const isAppUrl = (req: { url: { pathname?: string } }): boolean => {
    const url = req.url.pathname || "";
    if (url === "/favicon.ico" || url === "/robots.txt") return false;
    if (url === "/app.manifest") return false;
    if (url.startsWith("/__cordova")) return false;
    return true;
  };

  const helmetTags = [
    "base",
    "meta",
    "link",
    "script",
    "style",
    "title",
    "noscript",
  ];

  // Register SSR handler
  FastRender.onPageLoad(async (sink: FastRenderSink) => {
    if (!isAppUrl(sink.request)) {
      return;
    }

    try {
      const fetchRequest = createFetchRequest(sink);
      const context = await handler.query(fetchRequest);

      // Handle redirects
      if (context instanceof Response) {
        sink.redirect(context.headers.get("Location") || "/");
        return;
      }

      const router = createStaticRouter(handler.dataRoutes, context, {
        future: SHARED_FUTURE_FLAGS,
      });

      // Check for route-level status codes (e.g., 404 pages)
      const typedContext = context as StaticHandlerContext;
      if (typedContext.matches?.length) {
        const lastMatch = typedContext.matches[typedContext.matches.length - 1];
        const routeStatus = lastMatch?.route?.handle?.status;
        if (routeStatus) {
          sink.setStatusCode(routeStatus);
        }
      }

      // Create helmet context for SSR
      const helmetContext: { helmet?: Record<string, { toString(): string }> } =
        {};

      const AppJSX = (
        <StrictMode>
          <HelmetProvider context={helmetContext}>
            <StaticRouterProvider router={router} context={context} />
          </HelmetProvider>
        </StrictMode>
      );

      const renderedString = await renderToString(AppJSX);
      sink.renderIntoElementById(renderTarget, renderedString);

      // Helmet head tags from context
      const helmet = helmetContext.helmet;
      if (helmet) {
        for (const tag of helmetTags) {
          const content = helmet[tag]?.toString();
          if (content) {
            sink.appendToHead(content);
          }
        }
      }
    } catch (error) {
      // Log full error to stdout/stderr for debugging
      console.error("SSR Error:", error);

      // Render friendly 500 error page (no internals exposed)
      try {
        const { renderToStaticMarkup } = require("react-dom/server");

        sink.setStatusCode(500);

        const errorHtml = renderToStaticMarkup(
          <ServerErrorTemplate
            code={500}
            title="Something Went Wrong"
            description="We're sorry, but something unexpected happened. Our team has been notified and we're working to fix it."
            links={[
              { label: "Go Home", href: "/" },
              { label: "Try Again", href: sink.request.url.pathname || "/" },
            ]}
            brand="Speedrun"
          />,
        );

        sink.renderIntoElementById(renderTarget, errorHtml);
        sink.appendToHead("<title>Server Error - Speedrun</title>");
        sink.appendToHead('<meta name="robots" content="noindex" />');
      } catch (fallbackError) {
        // If even the error page fails, log it but don't crash
        console.error("SSR Error Page Fallback Failed:", fallbackError);
      }
    }
  });
};

// =============================================================================
// CLIENT
// =============================================================================

const clientRender = (routes: RouteObject[], renderTarget: string): void => {
  const ReactDOM = require("react-dom/client");
  const { RouterProvider, createBrowserRouter } = require("react-router-dom");
  const { HelmetProvider } = require("react-helmet-async");

  const router = createBrowserRouter(routes, {
    future: SHARED_FUTURE_FLAGS,
  });

  const AppJSX = (
    <StrictMode>
      <HelmetProvider>
        <RouterProvider router={router} future={CLIENT_FUTURE_FLAGS} />
      </HelmetProvider>
    </StrictMode>
  );

  FastRender.onPageLoad(() => {
    const container = document.getElementById(renderTarget);
    if (container) {
      ReactDOM.hydrateRoot(container, AppJSX);
    }
  });
};

// =============================================================================
// TYPES
// =============================================================================

interface FastRenderSink {
  request: { url: { pathname?: string } };
  getHeaders(): Record<string, string | string[] | undefined>;
  renderIntoElementById(id: string, html: string): void;
  appendToHead(html: string): void;
  redirect(url: string): void;
  setStatusCode(code: number): void;
}

interface RouteMatch {
  route: {
    handle?: {
      status?: number;
    };
  };
}

interface StaticHandlerContext {
  matches?: RouteMatch[];
}
