---
layout: "single"
title: "Cybersecurity News Digest \u2013 December 2, 2026"
excerpt: "The day's dominant theme was AI on both sides of security: government networks in Canada and the UK are reportedly being hit by AI-assisted intrusions, while AI models are also finding deep bugs in firmware and cryptography. Developer tooling and trusted platforms continued to be abused for credential theft and malware delivery."
permalink: "/cybersecurity-digest/2026-12-02/"
header:
  image: "https://live.staticflickr.com/65535/55672381423_3128d9aaf7_b.jpg"
  teaser: "https://live.staticflickr.com/65535/55672381423_3128d9aaf7_b.jpg"
categories:
  - "Cybersecurity-Digest"
tags:
  - "Cybersecurity"
  - "News"
  - "Digest"
toc: true
toc_label: "Table of Contents"
toc_icon: "package"
---
*Auto-generated daily digest from the [AI/CyberSec Hub](/ai-sec-hub/). Summaries are AI-assisted; always check the linked sources.*

The day's dominant theme was AI on both sides of security: government networks in Canada and the UK are reportedly being hit by AI-assisted intrusions, while AI models are also finding deep bugs in firmware and cryptography. Developer tooling and trusted platforms continued to be abused for credential theft and malware delivery.

## Canada's export permit system breached in suspected AI-assisted attack
Canada's portal for military and strategic export permits (NEXCOL) was accessed without authorization over several weeks, and officials suspect AI-enabled tools were involved. The system was taken offline for containment, and the government warned that other services may go offline as a precaution.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/canada-says-ai-driven-attack-breached-its-export-permit-system/)

## CISA says "numerous" attacks use agentic offensive frameworks
CISA issued a short advisory saying it is responding to many attacks on federal and state agencies that use agentic frameworks such as Artex and Cairn. Defenders should plan for autonomous attack tooling in their detection and response work.

Source: [The Record](https://therecord.media/cisa-says-numerous-attacks-on-govs-artex-cairn-aofs)

## UK investigates suspected AI-powered attack on pensions department
UK authorities are investigating a likely AI-assisted breach of the Department for Work and Pensions. It adds to the pattern of government systems being targeted by attackers using AI tooling.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/uk-probes-suspected-ai-powered-cyberattack-on-pensions-department/)

## Defenders turn the tables on the Artex AI pentesting tool
Researchers built ArtexPot, a honeypot that can take over malicious Artex agents from inside their own containers. Separate lab tests by two security teams showed that targets can trick Artex into running planted code, which gives defenders a possible counter to autonomous offensive tools.

Source: [Dark Reading](https://www.darkreading.com/cybersecurity-operations/artexpot-turns-tables-ai-pen-testing-tool)

## AI-found quantum attack on ML-KEM/ML-DSA math is theoretical
Anthropic disclosed a quantum algorithm, found by its AI models, that could theoretically speed attacks on the mathematics behind ML-KEM and ML-DSA. Trail of Bits says it does not break lattice cryptography, so teams should follow cryptographer analysis rather than act urgently. Anthropic has also been criticized for how it communicated the work after RSA-2048 rumors.

Source: [SecurityWeek](https://www.securityweek.com/amid-encryption-rumors-anthropic-reveals-ai-found-attack-on-pqc/)

## AI models uncover an 18-year-old UEFI Secure Boot flaw
Models at Google and Anthropic independently found a critical EDK II network-boot flaw (CVE-2026-97631) that can undermine Secure Boot. It shows AI can surface long-hidden bugs in deep firmware code.

Source: [The Hacker News](https://thehackernews.com/2026/12/google-and-anthropic-ai-found-18-year.html)

## Docker Sandboxes flaw can expose developers' API keys
Once approved, a third-party agent kit could push a malicious update that exposed developers' real Anthropic, OpenAI, or GitHub keys. This undermines the isolation meant to keep credentials away from coding agents.

Source: [The Hacker News](https://thehackernews.com/2026/12/docker-sandboxes-flaw-lets-malicious-ai.html)

## Thousands of fake game-cheat lures on Hugging Face and GitHub
JFrog found more than 5,000 fake cheat pages on the two platforms pushing a Windows stealer that targets browser passwords, cookies, and gaming sessions. It is another reminder of supply-chain risk on trusted developer platforms.

Source: [The Hacker News](https://thehackernews.com/2026/12/hackers-flood-hugging-face-and-github.html)

## Fake 2FA and AI apps with backdoors on Microsoft Store
Counterfeit two-factor authentication and AI image-upscaler apps carrying backdoors were available on the Microsoft Store for roughly three months. Official marketplaces still need scrutiny.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/fake-2fa-and-ai-apps-on-microsoft-store-hide-backdoors/)

## Microsoft details AI-assisted framework targeting Linux servers
Microsoft describes attackers using an AI-assisted framework to speed up intrusions into Linux servers. Its post includes guidance on detecting, containing, and mitigating similar activity.

Source: [Microsoft Security](https://www.microsoft.com/en-us/security/blog/2026/12/01/threat-actors-use-ai-assisted-framework-to-target-linux-systems-cyberstrike/)

## Takeaways
- Assume AI-assisted intrusion is now routine against government and enterprise targets; review detection and containment speed.
- Treat agent kits, sandboxes, and third-party updates as credential-exposure risks, and scope API keys tightly.
- Track post-quantum cryptography developments through expert analysis, without panic over theoretical results.
