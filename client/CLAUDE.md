@AGENTS.md

# Client

- `src/app/` thin route files only.
- `src/features/<module>/` screens, one folder per server module.
- `src/components/ui/` shadcn components (Base UI: use `items` on Select, `buttonVariants` for link buttons).
- `src/lib/` API hook, local storage store, types, formatting.
- Colours are tokens in `src/app/globals.css`. Light theme only.
- TypeScript stays on 6.x here until typescript-eslint supports 7.
