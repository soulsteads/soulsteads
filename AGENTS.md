# Contributor guidelines

## Commit messages and reviews

Use a short imperative subject, a blank line and one natural paragraph of at
most 250 characters, including spaces. Explain the change and the reason for it
together. Avoid labels, bullets and repetition. Put test evidence in the PR.
Never paste full hashes into commit messages, PR titles, descriptions,
reviews, comments or documentation. Use a release tag or a unique short ID
(usually 8–12 characters). Keep exact verification values in machine-readable
manifests and lockfiles. Never verify a download with an abbreviated digest.

## Documentation and scope

Write for someone using the product for the first time. Open the README with
the problem it solves, the shortest working start and how to tell it worked.
Keep each guide focused on one task. Use clear headings, copyable commands and
expected results. Move troubleshooting and reference details out of the quick
start. Remove stale steps, log dumps and duplicate instructions.

Choose the smallest change that solves the user problem. Reuse a tested
Soulsteads Platform component when it removes duplication. Keep product
decisions local, pin shared code and test consumers before changing a contract.
Avoid new abstractions or dependencies without a concrete second use.

## Installation and onboarding

Show one install and upgrade command for each installable product. Change
only the repository name. Keep options, environment variables and extra
pipeline stages out of the command.

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

Preserve configuration, accounts and data. Test a second run, an
upgrade from a published package and recovery after interruption in disposable
homes. Ask at the terminal before enabling or restarting a user service.
If declined, run in the foreground. Support explicit noninteractive choices.
Finish with the working browser URL or the next CLI command.

Use consistent username and password setup without asking people to copy an
enrollment key. Every onboarding choice must stay editable in the normal
Settings UI. Support complete setup, inspection and changes from the CLI
without a browser. Test both directions, including persistence after restart.
Redact secret values and support replacing them. Desktop libraries must be
optional on Linux. Test missing libraries and failed launches, keeping the
service usable and showing a safe browser URL. Never print credentials.

## Local validation

Run `./validate.sh` from a clean checkout with your changes before requesting
review. A pass requires exit status zero and a successful check of the changed
user flow. Add a regression test for fixes. Report commands, results and skips
in the PR. Treat missing prerequisites and untested behavior as gaps.

Keep routine PR checks short and Linux-only. Run the relevant full workflows
manually on release candidates, including macOS and package upgrades where
supported. Verify the exact release revision and artifacts before publishing.
