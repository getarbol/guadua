# Security

`@arbol-ai/guadua` draws the screens where clinicians read and write patients' records, so we treat
vulnerabilities in it seriously.

## Report a vulnerability

Report it privately through GitHub's private vulnerability reporting: open the repository's
**Security** tab and choose **Report a vulnerability**
([direct link](https://github.com/getarbol/project-arbol-guadua/security/advisories/new)).

Please do not open a public issue, pull request or discussion for a vulnerability.

Include what you can: the affected version, what an attacker can do, steps or a minimal example that
reproduce it, and any suggested fix. We will acknowledge the report, keep you informed while we
investigate, credit you in the advisory if you wish, and publish the fix as a new version.

## In scope

- Cross-site scripting: a component that renders text it receives as HTML.
- A component that leaks what it is given (values, labels) to a third party, the console or storage.
- Focus behaviour that exposes hidden content, such as a dialog readable while closed.

## Out of scope

- An application's own data handling, permissions or copy.
- Vulnerabilities in dependencies, which should be reported to their maintainers (tell us too if Guadua
  must react).
