---
layout: "single"
title: "Vulnerability Digest \u2013 December 30, 2026"
excerpt: "Today\u2019s KEV additions include multiple unauthenticated remote-access and authorization flaws in Trellix HX Console and PaperCut NG/MF, alongside issues affecting VMware vCenter, GLPI, and CAREL boss Supervisors. Trellix HX Console\u2019s listed flaws include a CVSS 10.0 SSRF issue, while the PaperCut entries span authentication, access control, and unsafe deserialization."
permalink: "/threat-intel-digest/2026-12-30/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-30/"
header:
  image: "https://live.staticflickr.com/65535/55672381423_3128d9aaf7_b.jpg"
  teaser: "https://live.staticflickr.com/65535/55672381423_3128d9aaf7_b.jpg"
categories:
  - "Threat-Intel-Digest"
tags:
  - "Threat Intelligence"
  - "CVE"
  - "CISA KEV"
  - "Digest"
toc: true
toc_label: "Table of Contents"
toc_icon: "package"
---
*Auto-generated from CISA KEV, NVD and public advisories; summaries are AI-assisted.*

Today’s KEV additions include multiple unauthenticated remote-access and authorization flaws in Trellix HX Console and PaperCut NG/MF, alongside issues affecting VMware vCenter, GLPI, and CAREL boss Supervisors. Trellix HX Console’s listed flaws include a CVSS 10.0 SSRF issue, while the PaperCut entries span authentication, access control, and unsafe deserialization. Separately, critical CVEs include remotely exploitable issues in Mercury B360G, ShortPixel Image Optimizer, proxygen, Linux, and several Perl Mojo/Mojolicious components; these are not marked as KEV in the supplied data. Advisories also flag certificate-validation bypasses, code and SQL injection, credential exposure, and denial-of-service risks.

### Defender priorities
- Check exposure to KEV-listed Trellix HX Console and PaperCut NG/MF issues; prioritize mitigation.
- Review network access to affected management interfaces and services, including vCenter and CAREL boss Supervisors.
- Inventory critical-CVE and advisory-affected components, then assess and prioritize applicable fixes.

## CISA KEV additions (12)

- **[CVE-2026-107101](/threat-intel/cve/CVE-2026-107101/)** — Trellix Trellix HX Console · CVSS 9.2
  Improper Host header validation in Trellix HX Console can let an unauthenticated remote attacker bypass authentication and access protected information. The flaw can be chained with CVE-2026-107105 and CVE-2026-13403.
- **[CVE-2026-107105](/threat-intel/cve/CVE-2026-107105/)** — Trellix Trellix HX Console · CVSS 9.2
  An authorization bypass in Trellix HX Console can let an unauthenticated remote attacker with network access upload arbitrary files to the security-content update directory. The flaw can be chained with CVE-2026-107101 and CVE-2026-13403.
- **[CVE-2026-13403](/threat-intel/cve/CVE-2026-13403/)** — Trellix Trellix HX Console · CVSS 10.0
  Trellix HX Console exposes an unauthenticated PDF-generation endpoint vulnerable to server-side request forgery through its code parameter. This can allow an unauthenticated user to execute arbitrary commands on the console.
- **[CVE-2026-160616](/threat-intel/cve/CVE-2026-160616/)** — PaperCut PaperCut NG/MF · CVSS 7.1
  Insufficient access-control granularity in a PaperCut NG/MF external API can let an authenticated nonprivileged attacker modify restricted configuration and security settings.
- **[CVE-2026-160619](/threat-intel/cve/CVE-2026-160619/)** — PaperCut MF · CVSS 9.2
  Under some circumstances, a PaperCut MF device integration deserializes untrusted data. An unauthenticated attacker with network access who can write a crafted file to a sensitive location can execute code with application-server privileges.
- **[CVE-2026-94182](/threat-intel/cve/CVE-2026-94182/)** — PaperCut PaperCut NG/MF · CVSS 9.3
  A weakness in PaperCut NG/MF Release Station XML-RPC authentication can let an unauthenticated remote attacker obtain a valid authentication token. The token can provide access to protected application functionality.
- **[CVE-2026-149566](/threat-intel/cve/CVE-2026-149566/)** — Broadcom VMware vCenter · CVSS 7.2
  A command injection flaw in VMware vCenter's sendmail workflow can let an authenticated attacker with administrative privileges and network access execute arbitrary commands on vCenter.
- **[CVE-2026-160618](/threat-intel/cve/CVE-2026-160618/)** — PaperCut NG/MF · CVSS 5.9
  A file name or path control flaw in PaperCut MF can let a privileged attacker write attacker-controlled content to locations writable by the Application Server account.
- **[CVE-2020-15175](/threat-intel/cve/CVE-2020-15175/)** — GLPI Project / Teclib GLPI · CVSS 9.1
  An unauthenticated attacker can remove the .htaccess protection from GLPI’s files directory through the pluginimage.send.php endpoint. This may expose sensitive files, including logs and user sessions, and enable theft of administrator session credentials.
- **[CVE-2026-149358](/threat-intel/cve/CVE-2026-149358/)** — CAREL boss Supervisors
  A remote attacker with access to the web management interface can use predictable credentials for a built-in privileged account. Successful exploitation can provide administrative access and expose supervision data or allow changes that may disrupt refrigeration and HVAC supervision.
- **[CVE-2026-161211](/threat-intel/cve/CVE-2026-161211/)** — Validator Nu.Validator · CVSS 9.8
  Before 26.12.22, Nu Html Checker web-service deployments accepted untrusted schema locations and fetched and compiled the referenced schemas. Processing Schematron schemas with bundled Saxon 9.1 could let an unauthenticated remote attacker execute commands with the service account's privileges or disclose information.
- **[CVE-2026-52728](/threat-intel/cve/CVE-2026-52728/)** — pluginsGLPI GenericObject · CVSS 8.9
  An authenticated user permitted to update GenericObject object types can inject PHP code into generated locale files. The code can execute in the web-server context, and the flaw has been chained with a separate authorization weakness to achieve unauthenticated remote code execution.

## New critical CVEs (15)

- **[CVE-2026-161581](/threat-intel/cve/CVE-2026-161581/)** — Mercury B360G · CVSS 10.0
  Incorrect authorization in the password-handling function of the Mercury B360G Dms Web Management Daemon can be remotely exploited.
- **[CVE-2026-159389](/threat-intel/cve/CVE-2026-159389/)** — ShortPixel ShortPixel Image Optimizer · CVSS 9.9
  A code injection flaw in ShortPixel Image Optimizer can allow remote code inclusion. The affected versions are stated as n/a through 6.6.3.
- **[CVE-2026-155693](/threat-intel/cve/CVE-2026-155693/)** — Facebook proxygen · CVSS 9.8
  proxygen versions before v2026.12.28.00 have a use-after-free in the coroutine HTTP/3 stream-codec lifecycle. A remote HTTP/3 peer can trigger callback-driven removal while the codec is still processing, potentially terminating the application.
- **[CVE-2026-157741](/threat-intel/cve/CVE-2026-157741/)** — Linux · CVSS 9.8
  The Linux kernel sizes zero-copy socket buffers using the XSk frame size, allowing packet data to overwrite the skb shared information. This can corrupt kernel memory.
- **[CVE-2026-157840](/threat-intel/cve/CVE-2026-157840/)** — Linux · CVSS 9.8
  Linux IPv4 ICMP error handlers can match sockets that never send IPv4, including IPv6 sockets. A remote sender can cause IPv4 errors to be processed for an unintended IPv6 socket.
- **[CVE-2026-110272](/threat-intel/cve/CVE-2026-110272/)** — Vendor not specified · CVSS 9.8
  Mojo::Message::Request before 9.51 can remove a SCRIPT_NAME prefix from PATH_INFO even when the server has already removed it, and does not require a separator after the prefix. This can dispatch paths such as /app/appadmin to the /admin route, bypassing path rules.
- **[CVE-2026-160261](https://nvd.nist.gov/vuln/detail/CVE-2026-160261)** — Vendor not specified · CVSS 9.8
  Mojo::UserAgent versions before 9.56 for Perl send proxy credentials to the target server when a proxy tunnel is reused. Mojo::UserAgent is a non-blocking HTTP and WebSocket user agent. A Proxy-Authorization header is ge…
- **[CVE-2026-160305](https://nvd.nist.gov/vuln/detail/CVE-2026-160305)** — Vendor not specified · CVSS 9.8
  Mojolicious::Plugin::DefaultHelpers versions from 8.18 before 9.56 for Perl relay truncated chunked responses as complete in the proxy helpers. Mojolicious::Plugin::DefaultHelpers provides the default helpers of Mojolici…
- **[CVE-2026-160322](/threat-intel/cve/CVE-2026-160322/)** — Vendor not specified · CVSS 9.8
  Mojo::IOLoop::Server versions before 9.56 do not apply a timeout to connections until a TLS handshake completes. A remote client can leave handshakes unfinished and keep connections open, consuming server resources.
- **[CVE-2026-160434](/threat-intel/cve/CVE-2026-160434/)** — Vendor not specified · CVSS 9.8
  Mojolicious::Routes::Pattern before 9.56 inserts placeholder values into generated paths without escaping slashes or dot segments. A controlled value can make generated links or redirects point to a different resource.
- **[CVE-2026-160443](/threat-intel/cve/CVE-2026-160443/)** — Vendor not specified · CVSS 9.8
  Mojolicious::Plugin::DefaultHelpers versions from 8.18 to before 9.56 buffer complete backend responses in memory for proxy helper HEAD requests, even though a HEAD response body is not sent. This can consume server memory unnecessarily while handling those requests.
- **[CVE-2026-160458](/threat-intel/cve/CVE-2026-160458/)** — Progress Chef Infra Server · CVSS 9.8
  Cinc Server uses a fixed, publicly known key to sign password-reset links instead of a per-server secret. An unauthenticated remote attacker who knows a user's username and email address and can reach the server's /id/ pages can create a valid reset link without accessing the user's mailbox.
- **[CVE-2026-159722](https://nvd.nist.gov/vuln/detail/CVE-2026-159722)** — Viszt Péter Csomagpontok és szállítási címkék WooCommerce-hez · CVSS 9.8
  Deserialization of Untrusted Data vulnerability in Viszt Péter Csomagpontok és szállítási címkék WooCommerce-hez hungarian-pickup-points-for-woocommerce allows Object Injection.This issue affects Csomagpontok és szállítá…
- **[CVE-2026-157155](https://nvd.nist.gov/vuln/detail/CVE-2026-157155)** — KaizenCoders Update URLs & Quick and Easy way to search old links and replace them with new links in WordPress · CVSS 9.8
  Deserialization of Untrusted Data vulnerability in KaizenCoders Update URLs & Quick and Easy way to search old links and replace them with new links in WordPress update-urls allows Object Injection.This issue affects Upd…
- **[CVE-2026-158502](/threat-intel/cve/CVE-2026-158502/)** — Pepro Dev. Group PeproDev Ultimate Invoice · CVSS 9.8
  PeproDev Ultimate Invoice deserializes untrusted data, allowing object injection. This can cause unintended object behavior in affected installations.

## Security advisories (12)

- [Forge: X.509 name constraints bypass via the deprecated subjectAltName extension OID](https://github.com/advisories/GHSA-3749-gxg9-4qm7) — GitHub (CVE-2026-161318)
- [Forge: basicConstraints bypass via duplicate extensions in verifyCertificateChain()](https://github.com/advisories/GHSA-4f2g-8g52-xpr2) — GitHub (CVE-2026-161320)
- [Uproot: Code Injection via TStreamerInfo Metadata](https://github.com/advisories/GHSA-6946-mq52-g438) — GitHub (CVE-2026-9147)
- [ReactNative Run: Untrusted npm lifecycle scripts executed server-side and service bound to all interfaces in reactnative-esm](https://github.com/advisories/GHSA-g8j9-wcpg-fwqf) — GitHub (CVE-2026-161965)
- [Cube: SQL Injection in database drivers via a specially crafted request](https://github.com/advisories/GHSA-hfjj-rfm5-6x53) — GitHub (CVE-2026-161194)
- [Forge: X.509 name constraints of a trust anchor not applied when the chain ends in a self-issued certificate](https://github.com/advisories/GHSA-m29p-c7xq-xwj3) — GitHub (CVE-2026-161319)
- [Kestra: Unauthenticated management `/worker` endpoint exposes live task configuration and plaintext credentials](https://github.com/advisories/GHSA-m65f-q5gj-hg46) — GitHub (CVE-2026-73246)
- [node-tar: ReadEntry.arrayBuffer() returns the whole zlib output buffer or shared Buffer pool behind a small entry, disclosing other process memory](https://github.com/advisories/GHSA-q6pp-gp3x-fc7h) — GitHub (CVE-2026-162092)
- [SmallVec: Safe Cow::Owned conversion leaves SmallVec owning freed memory](https://github.com/advisories/GHSA-q7pr-3hx6-cgc4) — GitHub (CVE-2026-161201)
- [node-tar: extract() from a gzip stream that fails partway throws from codecStream's 'data' handler and exits the process](https://github.com/advisories/GHSA-qxp6-2fh7-hvwj) — GitHub (CVE-2026-162048)
- [Nginx UI: Debug request-trace endpoints leak plaintext credentials to read-only (api:read) personal access tokens](https://github.com/advisories/GHSA-r7jh-phfh-fm3q) — GitHub (CVE-2026-161188)
- [CISA Adds Four Known Exploited Vulnerabilities to Catalog](https://www.cisa.gov/news-events/alerts/2026/12/29/cisa-adds-four-known-exploited-vulnerabilities-catalog) — CISA (CVE-2020-15175, CVE-2026-149358, CVE-2026-161211)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-30/) on the [Threat Intelligence Dashboard](/threat-intel/).*
