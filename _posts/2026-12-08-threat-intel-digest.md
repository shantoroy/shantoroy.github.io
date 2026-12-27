---
layout: "single"
title: "Vulnerability Digest \u2013 December 8, 2026"
excerpt: "The report includes one newly listed known-exploited vulnerability: an unauthenticated email could trigger script execution in Outlook on the web and allow mail access or sending as the affected user."
permalink: "/threat-intel-digest/2026-12-08/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-08/"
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

The report includes one newly listed known-exploited vulnerability: an unauthenticated email could trigger script execution in Outlook on the web and allow mail access or sending as the affected user. Other critical findings affect products including TeamViewer, Sylius PayPalPlugin, MaxKey, SAP Commerce Cloud, Linux, and ONLYOFFICE, with reported risks ranging from remote code execution to token forgery and unauthorized operations. The advisories also span injection, path traversal, denial of service, and information disclosure issues in applications and libraries.

### Defender priorities
- Prioritize remediation of Microsoft Exchange CVE-2026-145693, listed in the KEV catalog.
- Inventory affected products and dependencies; apply available fixes, including the specified Sylius and MaxKey updates.
- Check deployments for unchanged default keys and the unauthenticated interfaces described in the findings.

## CISA KEV additions (1)

- **[CVE-2026-145693](/threat-intel/cve/CVE-2026-145693/)** — Microsoft Exchange Server · CVSS 9.3
  An unauthenticated attacker can send a crafted email that runs attacker-controlled script when viewed in Outlook on the web. The script can read or send mail as the affected user.

## New critical CVEs (15)

- **[CVE-2026-125690](/threat-intel/cve/CVE-2026-125690/)** — TeamViewer Full Client · CVSS 10.0
  A chain of vulnerabilities in TeamViewer clients could allow an unauthenticated attacker to achieve remote code execution. Fixed versions are available, but further technical details are being withheld temporarily.
- **[CVE-2026-97388](/threat-intel/cve/CVE-2026-97388/)** — Sylius PayPalPlugin · CVSS 10.0
  Before versions 1.7.9 and 2.0.11, the unauthenticated PayPal refund webhook accepts a resource URL without verifying that the request came from PayPal. The server fetches that URL with the merchant's PayPal OAuth access token, which an attacker-controlled server can capture.
- **[CVE-2026-96783](/threat-intel/cve/CVE-2026-96783/)** — dromara MaxKey · CVSS 10.0
  MaxKey versions 4.1.12 and earlier ship a fixed key store containing the full default RSA private key, which is not regenerated during deployment. The login JWT endpoint verifies external tokens with this built-in key, undermining the trust in that verification.
- **[CVE-2026-96784](/threat-intel/cve/CVE-2026-96784/)** — dromara MaxKey · CVSS 10.0
  Before version 4.2.0, MaxKey's default-enabled passkey registration interface does not verify that the requester is logged in or owns the target account. It accepts account-identifying values from the request when starting registration, enabling unauthorized passkey registration.
- **[CVE-2026-120171](/threat-intel/cve/CVE-2026-120171/)** — SAP_SE SAP Commerce Cloud (yForms) · CVSS 10.0
  A configuration issue in affected SAP Commerce Cloud deployments allowed unintended external access to an environment component. An unauthenticated attacker could perform unauthorized operations, including content modifications, with potentially high impact on confidentiality, integrity, and availability.
- **[CVE-2026-143522](https://nvd.nist.gov/vuln/detail/CVE-2026-143522)** — Linux · CVSS 9.8
  In the Linux kernel, the following vulnerability has been resolved: net: prevent receive header offset overflow during decapsulation Repeated decapsulation can leave skb->data far from skb->head while the remaining packe…
- **[CVE-2026-143754](/threat-intel/cve/CVE-2026-143754/)** — Linux · CVSS 9.8
  The bcm4908_enet driver does not order accesses to the TX ring indexes shared by poll_tx() and start_xmit(). On arm64, this can cause poll_tx() to observe inconsistent ring state.
- **[CVE-2026-142118](/threat-intel/cve/CVE-2026-142118/)** — OnlyOffice OnlyOffice Workspace · CVSS 9.8
  ONLYOFFICE Workspace versions 12.8.0 and earlier use a shared default key to sign authentication tokens. An unauthenticated remote attacker who knows the key can forge tokens and obtain administrator-level portal access.
- **[CVE-2026-142119](https://nvd.nist.gov/vuln/detail/CVE-2026-142119)** — OnlyOffice OnlyOffice Workspace · CVSS 9.8
  ONLYOFFICE Workspace versions 12.8 and earlier running on Mono do not validate the integrity of ViewState data on the affected authentication page. An unauthenticated remote attacker can exploit this weakness to execute …
- **[CVE-2026-133538](/threat-intel/cve/CVE-2026-133538/)** — Mogh Tech Komodo · CVSS 9.8
  Komodo versions 1.13.0 through 2.3.4 include a published default secret for signing login tokens. If that default remains in use, an unauthenticated attacker can create valid tokens and gain privileged API access.
- **[CVE-2026-133539](https://nvd.nist.gov/vuln/detail/CVE-2026-133539)** — Mogh Tech Komodo Periphery · CVSS 9.8
  Mogh Tech’s Komodo Periphery v1.19.5 does not require authentication on its HTTP JSON-RPC endpoint when no passkeys are configured, which is the shipped default (CWE-306). An unauthenticated remote attacker can run arbit…
- **[CVE-2026-124048](https://nvd.nist.gov/vuln/detail/CVE-2026-124048)** — Progress Software Corporation WhatsUp Gold · CVSS 9.8
  In Progress WhatsUp Gold versions prior to 26.1.0, an insecure deserialization vulnerability exists in a network service. An unauthenticated remote attacker can execute arbitrary code.
- **[CVE-2026-130001](/threat-intel/cve/CVE-2026-130001/)** — mustache · CVSS 9.8
  Before version 1.1.3, an attacker who controls a Mustache template string can use built-in reflection and metaprogramming methods to reach objects and functions not explicitly passed to the template. The advisory demonstrates arbitrary code execution in the Ruby application's context on Ruby 3.3 and later, as well as file access and resource exhaustion.
- **[CVE-2026-58922](https://nvd.nist.gov/vuln/detail/CVE-2026-58922)** — Google Android · CVSS 9.8
  In multiple locations, there is a possible way to bypass mTLS authentication due to a parser asymmetry. This could lead to remote escalation of privilege with no additional execution privileges needed. User interaction i…
- **[CVE-2026-64854](/threat-intel/cve/CVE-2026-64854/)** — versity versitygw · CVSS 9.8
  In versitygw versions before 1.7.0, LDAP IAM inserts access-key IDs into LDAP filters without escaping them, before request signatures are verified. Certain credential input paths can inject LDAP filter syntax, and the Authorization header path permits wildcard enumeration.

## Security advisories (12)

- [CISA Adds One Known Exploited Vulnerability to Catalog](https://www.cisa.gov/news-events/alerts/2026/12/07/cisa-adds-one-known-exploited-vulnerability-catalog) — CISA (CVE-2026-145693)
- [whatsapp-api-js: Pre-auth Unbounded Webhook Body Buffering DoS](https://github.com/advisories/GHSA-647v-fx48-f595) — GitHub (CVE-2026-84991)
- [express-restify-mongoose: NoSQL injection via unfiltered $where/$function/$accumulator in user-supplied query parameter](https://github.com/advisories/GHSA-5r4m-2pw8-7gvw) — GitHub (CVE-2026-85281)
- [phonenumbers: Remote panic in Parse() via crafted RFC3966 input with `tel:` after `;phone-context=`](https://github.com/advisories/GHSA-374v-j3m9-frpm) — GitHub (CVE-2026-81193)
- [Morgan: Path traversal via attacker-controlled filenames and URLs from a package index](https://github.com/advisories/GHSA-c57w-9q2x-54pc) — GitHub (CVE-2026-77284)
- [Nextcloud MCP Server: Unauthenticated cross-user scope tampering & disclosure on the user-management API (`/users/{id}/scopes` & `/access`)](https://github.com/advisories/GHSA-x88r-fhx7-52h6) — GitHub (CVE-2026-62970)
- [Versity Gateway: Pre-auth LDAP filter injection via access-key-id allows blind extraction of user secret keys](https://github.com/advisories/GHSA-h9jm-vfr6-ppcp) — GitHub (CVE-2026-64854)
- [Versity Gateway: CopyObject/UploadPartCopy object-key path traversal](https://github.com/advisories/GHSA-4j3m-92w4-89g3) — GitHub (CVE-2026-64853)
- [OpenDJ Unbounded VLV offset array allocation → memory-exhaustion DoS](https://github.com/advisories/GHSA-q4wx-wj4j-4657) — GitHub (CVE-2026-62375)
- [unzipper: Zip Slip Arbitrary File Write via Sibling-Prefix Path Validation Bypass](https://github.com/advisories/GHSA-2756-j7rr-9464) — GitHub (CVE-2026-59972)
- [EverOS: Path traversal in the knowledge document upload via unvalidated filename](https://github.com/advisories/GHSA-grm3-hcqf-hm28) — GitHub (CVE-2026-115875)
- [OpenBao - Internal Operation Dispatching Leads to Token Creation](https://github.com/advisories/GHSA-rh46-vc3j-w2w3) — GitHub (CVE-2026-104088)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-08/) on the [Threat Intelligence Dashboard](/threat-intel/).*
