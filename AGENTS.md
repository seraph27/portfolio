# Verify who owns a project before listing it

| Rule | Verification |
| --- | --- |
| 2026-12-15. Verify project ownership in the source repository before adding names, images or links under `src/content/projects/`. Unrelated products can share a name. | Check Seraph HQ against the owner's cloud dashboard in `misaka-cos/src/hq-ui.mjs`. Use sample data for screenshots. The Projects build rejects links on this private entry in `src/pages/projects.astro`. |
