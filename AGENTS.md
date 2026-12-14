# Project

VS Code extension that discovers Makefile targets and exposes them as tasks and an explorer tree view.

# Tooling

- Use `npm`. Do not add `yarn` or `pnpm` files or commands.
- Node 26 LTS (see `.github/actions/setup_workspace/action.yaml`).
- `npm run lint` - type-check and eslint
- `make compile_prod` - production bundle
- `make test` - headless test run
- Run prettier on changed files once after all edits, before ending the turn. Do not run it after every edit.

# Commits and pull requests

- Commits use no type prefix. Write one bare line stating what was done. Add a body with a list only when there are several changes worth listing.
- Pull request titles use the Angular format. The change type goes there. This repo squash-merges, so only the PR title reaches the release tooling.
- Allowed types: `feat`, `fix`, `perf`, `chore`, `docs`, `style`, `refactor`, `build`, `ci`, `test`, and `BREAKING CHANGE` in the description.

# Publishing a release

- Pushing or merging does not release. Only run the `Release` workflow (`workflow_dispatch`) in GitHub Actions.
- It uses the Angular preset over the commits since the last tag to set the version, update the changelog, tag, and publish with `vsce publish`.
