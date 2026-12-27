---
layout: "single"
title: "Vulnerability Digest \u2013 November 29, 2026"
excerpt: "Today's critical CVEs are dominated by remotely exploitable flaws in consumer and SOHO networking gear. TRENDnet, Tenda, and D-Link routers are affected by OS command injection or missing authentication (CVSS 9.3), and public exploits are available for all of them."
permalink: "/threat-intel-digest/2026-11-29/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-11-29/"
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

Today's critical CVEs are dominated by remotely exploitable flaws in consumer and SOHO networking gear. TRENDnet, Tenda, and D-Link routers are affected by OS command injection or missing authentication (CVSS 9.3), and public exploits are available for all of them. Two CVSS 10.0 issues affect software: template injection in Databasement's toast helper (CVE-2026-138223) and an authentication bypass in AutoCua's Telegram remote-control service (CVE-2026-138286). A sandbox escape in POSTAL 2 via malicious Steam Workshop mods (CVE-2026-138154) rounds out the list. There are no KEV additions and no advisories today, and none of these CVEs is flagged as KEV.

### Defender priorities

- Inventory and restrict remote access to the affected TRENDnet TEW-751DR, Tenda AC10U, D-Link R15, and D-Link R95 devices, since public exploits exist. Pay particular attention to UPnP, the Tenda `/goform/telnet` endpoint, and the D-Link SOAP interfaces.
- Identify any Databasement or AutoCua deployments and limit their network exposure until fixes are applied. For AutoCua, treat Telegram-based ownership checks as untrustworthy.
- Update POSTAL 2 to build 26810491 or later, and avoid untrusted Steam Workshop mods on Windows hosts.

## CISA KEV additions (0)

None in this window.

## New critical CVEs (15)

- **[CVE-2026-138223](/threat-intel/cve/CVE-2026-138223/)** — David-Crty Databasement · CVSS 10.0
  The toast notification helper in Databasement fails to neutralize special elements in the 'icon' argument, allowing template engine injection. It can be triggered remotely and is rated CVSS 10.0.
- **[CVE-2026-138286](/threat-intel/cve/CVE-2026-138286/)** — ComputerUseAgent AutoCua · CVSS 10.0
  The Telegram remote-control service in AutoCua has improper authentication in its _is_owner_chat function, so ownership checks can be bypassed remotely. This matters because the service is used to remotely control the agent.
- **[CVE-2026-138005](/threat-intel/cve/CVE-2026-138005/)** — TRENDnet TEW-751DR · CVSS 9.3
  TRENDnet TEW-751DR's UPnP event handler (gena.php) is vulnerable to OS command injection through the uri argument, exploitable remotely. A public exploit is available.
- **[CVE-2026-138082](/threat-intel/cve/CVE-2026-138082/)** — Tenda AC10U · CVSS 9.3
  Tenda AC10U's ATE service (ate_ifconfig_set in /bin/httpd) allows OS command injection remotely. A public exploit has been disclosed.
- **[CVE-2026-138154](/threat-intel/cve/CVE-2026-138154/)** — Running With Scissors POSTAL 2 · CVSS 9.3
  POSTAL 2 before build 26810491 has a sandbox escape where malicious Steam Workshop mods can call ConsoleCommand to launch a bundled batch file, running commands as the player on Windows.
- **[CVE-2026-138090](/threat-intel/cve/CVE-2026-138090/)** — Tenda AC10U · CVSS 9.3
  The ate_ifconfig_set function in the ATE service of Tenda AC10U allows OS command injection remotely. A public exploit exists.
- **[CVE-2026-138091](/threat-intel/cve/CVE-2026-138091/)** — Tenda AC10U · CVSS 9.3
  The TendaTelnet function at /goform/telnet in the Tenda AC10U web UI lacks authentication, allowing remote access to that functionality. A public exploit is available.
- **[CVE-2026-138165](/threat-intel/cve/CVE-2026-138165/)** — D-Link R15 · CVSS 9.3
  The upload handler at /flupl/nodered in D-Link R15 mishandles the filename argument, allowing remote OS command injection. A public exploit has been published.
- **[CVE-2026-138225](/threat-intel/cve/CVE-2026-138225/)** — D-Link R95 · CVSS 9.3
  The SetQoSHostInfo function in /bin/ssi (DHMAPI SOAP interface) on the D-Link R95 mishandles the Hostname argument, allowing remote OS command injection. A public exploit exists.
- **[CVE-2026-138226](/threat-intel/cve/CVE-2026-138226/)** — D-Link R95 · CVSS 9.3
  The SetSecureDNSSettings function in /bin/ssi (DHMAPI SOAP interface) on the D-Link R95 mishandles the URI argument, allowing remote OS command injection. A public exploit exists.
- **[CVE-2026-138227](/threat-intel/cve/CVE-2026-138227/)** — D-Link R95 · CVSS 9.3
  The SetTimeSettings function in the DHMAPI component of D-Link R95 improperly handles the TZLocation argument, enabling remote OS command injection. A public exploit exists.
- **[CVE-2026-138274](/threat-intel/cve/CVE-2026-138274/)** — Tenda W12 · CVSS 9.3
  The loginCheck function in the web management interface of Tenda W12 has improper authentication, allowing remote attackers to bypass login. A public exploit is available.
- **[CVE-2026-138278](/threat-intel/cve/CVE-2026-138278/)** — D-Link DIR-X1860Z · CVSS 9.3
  The hexString2bin function in liblubus.so (routerd component) on the D-Link DIR-X1860Z has a stack-based buffer overflow via the key_index argument, reachable remotely. A public exploit exists.
- **[CVE-2026-138279](/threat-intel/cve/CVE-2026-138279/)** — D-Link DIR-X1860Z · CVSS 9.3
  The /www/cgi-bin/telnet file on the D-Link DIR-X1860Z mishandles argument x, allowing remote OS command injection. A public exploit exists.
- **[CVE-2026-138280](/threat-intel/cve/CVE-2026-138280/)** — Tenda FH1201 · CVSS 9.3
  The authSecurityHandler function in /login.asp of Tenda FH1201 has improper authentication, which can be triggered remotely. A public exploit exists, so unauthorized access to the device's management interface is a real risk.

## Security advisories (0)

None in this window.

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-11-29/) on the [Threat Intelligence Dashboard](/threat-intel/).*
