/**
 * Type declarations for Meteor packages without official types.
 * These provide fallback types so TypeScript doesn't error on imports.
 */

// React-meteor-data suspense module
declare module "meteor/react-meteor-data/suspense" {
  import type { Mongo } from "meteor/mongo";

  /**
   * SSR-safe subscription hook using Suspense
   * Server: no-op (returns undefined)
   * Client: throws Promise until subscription ready
   */
  export function useSubscribe(name: string, ...params: unknown[]): void;

  /**
   * SSR-safe useFind hook using Suspense
   * Server: throws Promise, queries DB via fetchAsync()
   * Client: synchronous read from minimongo
   * @param collection - The Mongo collection to query
   * @param args - [selector, options] tuple or null
   */
  export function useFind<T extends object>(
    collection: Mongo.Collection<T>,
    args: [Mongo.Selector<T>?, Mongo.Options<T>?] | null,
  ): T[];
}

// Fast Render package
declare module "meteor/communitypackages:fast-render" {
  interface FastRenderSink {
    request: { url: { pathname?: string }; cookies?: Record<string, string> };
    getHeaders(): Record<string, string | string[] | undefined>;
    renderIntoElementById(id: string, html: string): void;
    appendToHead(html: string): void;
    appendToBody(html: string): void;
    redirect(url: string, code?: number): void;
    setStatusCode(code: number): void;
    setHeader(key: string, value: string): void;
  }

  export const FastRender: {
    onPageLoad(callback: (sink: FastRenderSink) => void | Promise<void>): void;
  };
}

// Service configuration (used by accounts-base)
declare module "meteor/service-configuration" {
  export interface Configuration {
    service: string;
    [key: string]: unknown;
  }
}

// Express Sitemap XML (no official types)
declare module "express-sitemap-xml" {
  export function buildSitemaps(
    urls: string[],
    baseUrl: string,
  ): Promise<Record<string, string>>;
}

// Publication Collector for testing
declare module "meteor/anonyfox:publication-collector" {
  export interface CollectorOptions {
    userId?: string;
  }

  export interface CollectedData {
    [collectionName: string]: unknown[];
  }

  export class PublicationCollector {
    constructor(options?: CollectorOptions);
    collect(
      publicationName: string,
      ...args: unknown[]
    ): Promise<CollectedData>;
  }
}
