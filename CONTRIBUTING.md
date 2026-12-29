# Contributing to Soulsteads

You’re welcome here. You don’t need to know the whole codebase or write code to help: a clear bug report, a tested example, or a documentation correction is enough.

## A good first contribution

Try a setup guide and tell us exactly where a new reader gets stuck. A clearer product description, a corrected link, or a small website accessibility fix is welcome.

This repo is the website, product catalog, and shared installer. If a problem belongs to a specific tool, find its repository in the [product lineup](README.md#what-you-can-do).

If you’re not sure where to start, open an [issue](https://github.com/soulsteads/soulsteads/issues) with what you tried and what you’d like to change. For a small, obvious fix, it’s fine to open a pull request directly. For a larger design or behavior change, start a discussion in an issue before investing a lot of time.

## Send a pull request

1. Fork the repository and create a branch from `main`.
2. Keep the change focused. Include a test or docs update where it will help the next person.
3. Open a PR against `main`. Say what changed, why, and what you verified. Link the issue if there is one. A draft PR is fine, especially if you want feedback early.

For website changes, include a screenshot if it helps, and check both a narrow and wide window. For installer changes, start with a dry run on a disposable setup.

For a bug report, include the version or commit, the steps to reproduce, and what you expected instead. Use disposable data. Don’t post access tokens, private logs, or security-sensitive reproductions in a public issue; ask a maintainer how to share them privately.

## Test a quickstart from scratch

A quickstart should install the real product and take someone to one useful result using setup they can keep. Test it in a clean home or a disposable machine, without relying on a previous install, credentials, or a checkout that the guide did not ask them to create.

1. **Install from a published package.** Put a copyable Bash install command in the README wherever the project ships a CLI or service. Like Homebrew, it should install the published package without cloning, building from source, or starting the product. For libraries, lead with the actual dependency and integration steps.
   - Use persistent user-owned paths and preserve existing settings. Do not seed sample records or start a throwaway workspace by default.
   - For server products, make a user-level service the normal setup after configuration: use the current user's systemd instance or LaunchAgent where supported, never require sudo, and explain how to inspect, stop, and restart it.
   - Keep foreground startup available where supported. CLI-only tools and libraries do not need a service.
2. Tell people what to open next. For a browser app, give the exact local URL and say where to find the right key or password, without putting any secret in the guide, URL, or logs.
3. Give them one useful thing to do and say what success looks like. Keep demos and fixtures in optional or developer guides. Test against a disposable environment, but use the same install path you tell users to run.
4. Show how to stop and restart, what data remains, and where it lives. Keep upgrade, service setup, and advanced options in linked guides.

In the PR, record which release or commit you tested and where you stopped. For a browser flow, try a wrong or missing credential as well as a valid one, and test a narrow and a wide viewport. Don't count a screenshot or a passing download as a successful sign-in.

## Check your change locally

Run `./validate.sh` with Node.js and Python 3.11 or newer before requesting review.
It runs the offline suite launcher tests without a container engine. Include the results and any
skipped checks in your PR. GitHub runs a short Linux check on pull requests.
Dispatch full platform and packaging workflows for release candidates.

Use Node.js 24, as in the website check.

```sh
node --test tests/*.test.mjs
node --check docs/assets/site.js
git diff --check
```

You don’t need to run the whole CI matrix for a first PR. If you couldn’t run a relevant check, just say which one and why. See the [CI workflow](.github/workflows/check.yml) for the full setup. Contributions follow the repository’s [license](LICENSE).
