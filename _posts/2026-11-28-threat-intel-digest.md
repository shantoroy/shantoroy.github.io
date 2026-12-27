---
layout: "single"
title: "Vulnerability Digest \u2013 November 28, 2026"
excerpt: "Three CVEs were added to CISA's Known Exploited Vulnerabilities catalog: two affecting OSGeo GeoServer (CVE-2026-120705, an XML injection flaw, and CVE-2026-129243, an authorization bypass) and one in Drupal Core's installer (CVE-2026-136716, CVSS 9.8). All three can be exploited by unauthenticated remote attackers."
permalink: "/threat-intel-digest/2026-11-28/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-11-28/"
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

Three CVEs were added to CISA's Known Exploited Vulnerabilities catalog: two affecting OSGeo GeoServer (CVE-2026-120705, an XML injection flaw, and CVE-2026-129243, an authorization bypass) and one in Drupal Core's installer (CVE-2026-136716, CVSS 9.8). All three can be exploited by unauthenticated remote attackers. Separately, three Mitel OpenScape 4000 flaws (CVE-2026-137721, CVE-2026-137723 and CVE-2026-137724) were disclosed, two at CVSS 10.0, covering command injection and improper authentication. Several critical WordPress plugin flaws were also reported, including code injection, PHP object injection, privilege escalation and arbitrary file upload. RealVNC also has a CVSS 9.8 unauthenticated flaw in its UDP-based connections.

### Defender priorities

- **Patch KEV-listed products first:** Update GeoServer and Drupal Core, and check Drupal sites for incomplete or unusual installation states.
- **Remediate Mitel OpenScape 4000 and RealVNC:** Apply vendor fixes for the Mitel Platform and Manager components and for the RealVNC UDP flaw. Restrict network exposure of these services until patched.
- **Audit WordPress plugins:** Identify and update or remove the affected plugins (Sneeit Framework, WPMasterToolKit, Revertix, WebinarIgnition, MemberPress Discord Addon and the crmperks form database plugin). Review sites for unexpected file uploads or new privileged accounts.

## CISA KEV additions (3)

- **[CVE-2026-120705](/threat-intel/cve/CVE-2026-120705/)** — OSGeo GeoServer
  GeoServer is vulnerable to XML injection via a crafted ID parameter in the WFS 2.0 GetFeatureById stored query, letting an unauthenticated attacker read local text files or make the server fetch attacker-specified HTTP/HTTPS URLs. It can be chained with CVE-2026-129244, CVE-2026-129243, CVE-2026-129245 and CVE-2026-129242 for unauthenticated remote code execution, and exploitation has been observed.
- **[CVE-2026-129243](/threat-intel/cve/CVE-2026-129243/)** — OSGeo GeoServer
  GeoServer has an incorrect authorization flaw where a request with a prefixed service parameter bypasses service-level role checks. An unauthenticated remote attacker can invoke operations protected only by those checks, and it is chainable with CVE-2026-129244, CVE-2026-120705, CVE-2026-129245 and CVE-2026-129242 for remote code execution; exploitation has been observed.
- **[CVE-2026-136716](/threat-intel/cve/CVE-2026-136716/)** — Drupal Core · CVSS 9.8
  Drupal Core's installer can be reached and abused when a site is in an unusual or incomplete installation state, due to improper handling of exceptional conditions. An unauthenticated remote attacker can take over the site, and exploitation has been observed in the wild.

## New critical CVEs (15)

- **[CVE-2026-137721](/threat-intel/cve/CVE-2026-137721/)** — Mitel OpenScape 4000 · CVSS 10.0
  The Platform component of Mitel OpenScape 4000 and OpenScape 4000 Manager has a command injection flaw caused by insufficient parameter sanitization. An attacker could execute arbitrary commands in the context of the system.
- **[CVE-2026-137724](/threat-intel/cve/CVE-2026-137724/)** — Mitel OpenScape 4000 · CVSS 10.0
  The Platform component of Mitel OpenScape 4000 and OpenScape 4000 Manager has improper authentication that lets an unauthenticated attacker gain unauthorized access and obtain sensitive information.
- **[CVE-2026-134963](/threat-intel/cve/CVE-2026-134963/)** — Webdeclic WPMasterToolKit · CVSS 9.9
  The WPMasterToolKit WordPress plugin has a code injection flaw due to improper control of code generation. Successful exploitation could let an attacker run injected code on the site.
- **[CVE-2026-106125](/threat-intel/cve/CVE-2026-106125/)** — Sneeit Sneeit Framework · CVSS 9.8
  The Sneeit Framework WordPress plugin exposes an unauthenticated AJAX action that passes an attacker-supplied 'callback' value to call_user_func() after only a function_exists() check, with attacker-controlled arguments. This allows remote code execution without logging in.
- **[CVE-2026-115867](/threat-intel/cve/CVE-2026-115867/)** — crmperks Database for Contact Form 7, WPforms, Elementor forms · CVSS 9.8
  The WordPress plugin's copy_files function lacks file extension validation and accepts attacker-controlled stream wrapper URIs as the source. Unauthenticated attackers can upload files that may be executable, which can compromise the site.
- **[CVE-2026-134994](/threat-intel/cve/CVE-2026-134994/)** — Nitramix Revertix &#8211; Backup, Migration, Staging &amp; Clone · CVSS 9.8
  The Revertix backup/migration WordPress plugin deserializes untrusted data, allowing PHP object injection. This can lead to severe compromise depending on available code gadgets.
- **[CVE-2026-135933](/threat-intel/cve/CVE-2026-135933/)** — Tobias WebinarIgnition · CVSS 9.8
  WebinarIgnition has an incorrect privilege assignment flaw that allows privilege escalation. Attackers could gain higher privileges than intended, with a CVSS score of 9.8.
- **[CVE-2026-136115](/threat-intel/cve/CVE-2026-136115/)** — expresstechsoftware MemberPress Discord Addon · CVSS 9.8
  MemberPress Discord Addon has an incorrect privilege assignment flaw that permits privilege escalation. Attackers could obtain elevated rights on affected sites (CVSS 9.8).
- **[CVE-2026-137738](/threat-intel/cve/CVE-2026-137738/)** — RealVNC RealVNC Viewer · CVSS 9.8
  RealVNC UDP-based connections can be exploited without authentication, potentially allowing remote code execution (as root on some platforms) or a crash. It affects multiple RealVNC viewers, server, and apps.
- **[CVE-2026-137723](/threat-intel/cve/CVE-2026-137723/)** — Mitel OpenScape 4000 · CVSS 9.6
  The Platform component of Mitel OpenScape 4000 and its Manager insufficiently sanitizes parameters, enabling command injection. A successful attack could run arbitrary commands in the system's context.
- **[CVE-2026-106169](/threat-intel/cve/CVE-2026-106169/)** — Google Cloud Application Integration · CVSS 9.4
  Deserialization of untrusted data in the eventbus execution of Google Cloud Application Integration lets an authenticated attacker run code remotely via a crafted serialized Java object. Google states it was patched on 22 September 2026.
- **[CVE-2026-124981](/threat-intel/cve/CVE-2026-124981/)** — Siemens Mendix OIDC Provider (Mendix 10 compatible) · CVSS 9.4
  Affected Mendix OIDC Provider modules do not validate JWT integrity at the Token Introspection endpoint, associating tokens with legitimate records based only on the jti value. This could let unauthorized parties be treated as valid token holders; the description is truncated.
- **[CVE-2026-137706](/threat-intel/cve/CVE-2026-137706/)** — Direk Tech Smart Portal · CVSS 9.4
  Direk Tech Smart Portal lacks proper authorization checks, so an authenticated remote attacker can add a chosen account to the Active Directory Domain Admins group. This yields full domain administrator privileges.
- **[CVE-2026-135009](/threat-intel/cve/CVE-2026-135009/)** — David Lingren Media LIbrary Assistant · CVSS 9.3
  Media Library Assistant, a WordPress plugin, is vulnerable to blind SQL injection due to improper neutralization of SQL special elements. This could let attackers extract or manipulate database content.
- **[CVE-2026-136113](/threat-intel/cve/CVE-2026-136113/)** — Hello Clever Pty Hello Clever Gateway for WooCommerce · CVSS 9.3
  The Hello Clever Gateway for WooCommerce plugin fails to properly neutralize SQL special elements, allowing SQL injection that could expose or alter database data in e-commerce sites.

## Security advisories (1)

- [CISA Adds Three Known Exploited Vulnerabilities to Catalog](https://www.cisa.gov/news-events/alerts/2026/11/27/cisa-adds-three-known-exploited-vulnerabilities-catalog) — CISA (CVE-2026-120705, CVE-2026-129243, CVE-2026-136716)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-11-28/) on the [Threat Intelligence Dashboard](/threat-intel/).*
