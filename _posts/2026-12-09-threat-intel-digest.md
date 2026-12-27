---
layout: "single"
title: "Vulnerability Digest \u2013 December 9, 2026"
excerpt: "Today’s data highlights ten critical CVEs, all scored 10.0 and none marked as KEV additions. Reported issues include unauthenticated access or code execution, buffer overflows, SQL injection, path control, and sandbox boundary weaknesses. Advisories span enterprise and industrial products, django CMS, and the MongoDB Node.js driver. No KEV additions were reported."
permalink: "/threat-intel-digest/2026-12-09/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-09/"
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

Today’s data highlights ten critical CVEs, all scored 10.0 and none marked as KEV additions. Reported issues include unauthenticated access or code execution, buffer overflows, SQL injection, path control, and sandbox boundary weaknesses. Advisories span enterprise and industrial products, django CMS, and the MongoDB Node.js driver. No KEV additions were reported.

### Defender priorities
- Inventory affected products and versions across your environment.
- Prioritize review and remediation of the listed CVSS 10.0 vulnerabilities.
- Review vendor advisories for affected configurations and versions.

## CISA KEV additions (0)

None in this window.

## New critical CVEs (15)

- **[CVE-2026-120171](/threat-intel/cve/CVE-2026-120171/)** — SAP_SE SAP Commerce Cloud (yForms) · CVSS 10.0
  A configuration issue in affected SAP Commerce Cloud deployments allowed unintended external access to an environment component. An unauthenticated attacker could perform unauthorized operations, including content modifications, with potentially high impact on confidentiality, integrity, and availability.
- **[CVE-2026-129558](/threat-intel/cve/CVE-2026-129558/)** — Hitachi JP1/IT Desktop Management 2 - Manager · CVSS 10.0
  A stack-based buffer overflow affects the listed JP1/IT Desktop Management 2 products and versions. The supplied data does not specify further consequences.
- **[CVE-2026-129559](/threat-intel/cve/CVE-2026-129559/)** — Hitachi JP1/IT Desktop Management 2 - Manager · CVSS 10.0
  A stack-based buffer overflow affects the listed JP1/IT Desktop Management 2 products and versions. The supplied data does not specify further consequences.
- **[CVE-2026-129560](/threat-intel/cve/CVE-2026-129560/)** — Hitachi JP1/IT Desktop Management 2 - Manager · CVSS 10.0
  The listed JP1/IT Desktop Management 2 products and versions have an external control of file name or path vulnerability. The supplied data does not specify further consequences.
- **[CVE-2026-129561](/threat-intel/cve/CVE-2026-129561/)** — Hitachi JP1/IT Desktop Management 2 - Manager · CVSS 10.0
  A SQL injection vulnerability affects the listed Hitachi desktop management products and versions. It could compromise systems running affected versions.
- **[CVE-2026-120164](/threat-intel/cve/CVE-2026-120164/)** — SAP_SE SAP Kyma API Gateway · CVSS 10.0
  Overlapping routing configurations in SAP Kyma API Gateway can allow unauthenticated requests to reach protected functionality. An attacker could read sensitive backend data and modify records; availability is not affected.
- **[CVE-2026-146998](/threat-intel/cve/CVE-2026-146998/)** — MISP · CVSS 10.0
  When the simdjson_plus PHP extension is installed, its JSON encoder can overflow a buffer while encoding certain double-precision values. Unauthenticated remote input can reach this path, potentially affecting MISP systems that use the extension.
- **[CVE-2026-126124](/threat-intel/cve/CVE-2026-126124/)** — Ivanti IT Service Management · CVSS 10.0
  Untrusted data deserialization in Ivanti IT Service Management allows a remote unauthenticated attacker to execute code. The flaw affects the listed versions before the specified releases and security patches.
- **[CVE-2026-103934](/threat-intel/cve/CVE-2026-103934/)** — agentfront enclave · CVSS 10.0
  Enclave's property checks missed names computed at runtime, and its secure proxy could return an unwrapped object beyond a recursion depth of 10. The weaknesses could be combined to escape the sandbox.
- **[CVE-2026-129311](/threat-intel/cve/CVE-2026-129311/)** — agentfront enclave · CVSS 10.0
  Enclave's membrane could expose a host-realm function from which sandboxed code could reach a working Function constructor. This undermines the sandbox's code-execution boundary.
- **[CVE-2026-85282](/threat-intel/cve/CVE-2026-85282/)** — agentfront enclave · CVSS 10.0
  Enclave's secure proxy did not wrap values returned by calls to wrapped functions, allowing a raw host Promise to reach the sandbox. This weakens the boundary between sandboxed code and host values.
- **[CVE-2026-85283](/threat-intel/cve/CVE-2026-85283/)** — agentfront enclave · CVSS 10.0
  Enclave's value sanitizer called `.map()` on an untrusted array-like value using a host-realm callback. A sandboxed script could use a Proxy to access the host Function constructor, undermining the sandbox boundary.
- **[CVE-2026-130526](/threat-intel/cve/CVE-2026-130526/)** — Adobe ColdFusion 2025 · CVSS 10.0
  An XML external entity restriction flaw in Adobe ColdFusion could allow arbitrary code execution in the context of the current user. Exploitation does not require user interaction.
- **[CVE-2026-145737](/threat-intel/cve/CVE-2026-145737/)** — Solace PubSub+ · CVSS 9.9
  A stack-based buffer overflow in the Solace message engine's SMF XA transaction parser can allow remote code execution or broker shutdown. It results from mishandling a signed length value.
- **[CVE-2026-107473](/threat-intel/cve/CVE-2026-107473/)** — Hitachi JP1/Integrated Management 3 - Manager · CVSS 9.9
  JP1/Integrated Management Manager products have a server-side request forgery vulnerability. An attacker may cause the affected server to make unintended requests.

## Security advisories (12)

- [Siemens Mendix OIDC Provider](https://www.cisa.gov/news-events/ics-advisories/icsa-26-342-08) — CISA (CVE-2026-124981)
- [CISA Malcolm](https://www.cisa.gov/news-events/ics-advisories/icsa-26-342-02) — CISA (CVE-2026-117672, CVE-2026-129519, CVE-2026-130431)
- [Hitachi Energy RTU500 series CMU](https://www.cisa.gov/news-events/ics-advisories/icsa-26-342-03) — CISA (CVE-2026-102633, CVE-2026-10765, CVE-2026-113351)
- [Siemens Desigo CC, Siveillance Control](https://www.cisa.gov/news-events/ics-advisories/icsa-26-342-05) — CISA (CVE-2026-114938)
- [CEFALY Connected](https://www.cisa.gov/news-events/ics-advisories/icsa-26-342-01) — CISA (CVE-2026-3414)
- [Siemens Industrial Edge Management Pro/Virtual](https://www.cisa.gov/news-events/ics-advisories/icsa-26-342-07) — CISA (CVE-2026-114938)
- [Schneider Electric Oracle Java SE and OpenJDK](https://www.cisa.gov/news-events/ics-advisories/icsa-26-342-04) — CISA (CVE-2026-114938)
- [Siemens Mendix Runtime](https://www.cisa.gov/news-events/ics-advisories/icsa-26-342-09) — CISA (CVE-2026-135278)
- [Siemens Industrial Edge](https://www.cisa.gov/news-events/ics-advisories/icsa-26-342-06) — CISA (CVE-2026-113425, CVE-2026-121810, CVE-2026-123007)
- [Delegated django CMS administrators can take over superuser accounts](https://github.com/advisories/GHSA-vwcw-r26r-22cc) — GitHub
- [django CMS allows staff users to disclose restricted plugin content via an unscoped parent lookup](https://github.com/advisories/GHSA-79vf-xh44-8cpm) — GitHub
- [MongoDB Node.js driver SRV validation can redirect database traffic outside the expected domain](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c) — GitHub (CVE-2026-126837)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-09/) on the [Threat Intelligence Dashboard](/threat-intel/).*
