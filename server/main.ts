import { Meteor } from "meteor/meteor";

// SSR: Import App to enable server-side rendering
import "/imports/ui/App";

// API imports (server-side)
import { seedPrompts } from "/imports/api/prompts/server";
import "/imports/api/purchases/server";

// Backend HTTP routes (sitemap, robots.txt)
import "./backend";

Meteor.startup(async () => {
  // Seed example prompts if collection is empty
  await seedPrompts();
});
