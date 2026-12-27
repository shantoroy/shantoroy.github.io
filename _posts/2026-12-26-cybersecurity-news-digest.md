---
layout: "single"
title: "Cybersecurity News Digest \u2013 December 26, 2026"
excerpt: "Today’s stories highlight risks across software trust and system integrity, from a Linux backdoor and a leaked signing key to a vulnerable container image. Payment data and credentials were also in focus, alongside attacks exploiting weaknesses in online checkout, certificate handling, and deposit processing."
permalink: "/cybersecurity-digest/2026-12-26/"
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
*Auto-generated daily digest from the [AI/CyberSec Hub](/ai-sec-hub/). Summaries are AI-assisted; always check the linked sources. [All Cybersecurity News Digests](/cybersecurity-digest/).*

Today’s stories highlight risks across software trust and system integrity, from a Linux backdoor and a leaked signing key to a vulnerable container image. Payment data and credentials were also in focus, alongside attacks exploiting weaknesses in online checkout, certificate handling, and deposit processing.

## Google Finds Backdoor in Debian Anacron

A backdoor in Debian’s Anacron package can run selected payloads as root and affects specified versions of Debian, Ubuntu, and Kali Linux. Linux defenders should check whether their systems are affected.

Source: [The Hacker News](https://thehackernews.com/2026/12/google-uncovers-linux-backdoor-hidden.html)

## Nexi Breach Exposes Payment Data

Unauthorized access at Nexi exposed data from about 42,000 payment transactions, including some CVVs. The incident underscores the risks of storing and handling payment information.

Source: [The Hacker News](https://thehackernews.com/2026/12/nexi-breach-exposes-card-data-from.html)

## Supré Checkout Skimmer May Have Stolen Card Details

A skimmer on Supré’s checkout page may have captured credit card details from more than 32,000 customers. The incident illustrates how compromised online payment flows can expose customer data.

Source: [The Hacker News](https://thehackernews.com/2026/12/webrtc-skimmer-may-have-stolen-32000.html)

## Leaked Adoptium Key Used to Sign Altered Listing

A leaked Adoptium key was used to sign a Temurin marketplace listing that pointed to a changed download URL. The incident highlights how compromised signing credentials can undermine trust in software distribution.

Source: [The Hacker News](https://thehackernews.com/2026/12/leaked-adoptium-key-used-to-sign.html)

## Adminer Fixes Pre-Auth RCE, but Docker Image Remains Vulnerable

Adminer 6.3.4 fixes an unauthenticated code-execution flaw, but the official Docker image still ships the vulnerable release. Users of that image should account for the mismatch when assessing exposure.

Source: [The Hacker News](https://thehackernews.com/2026/12/adminer-fixes-critical-pre-auth-rce.html)

## Lazarus Uses Rewritten BLINDINGCAN and Password-Decryption Tools

Lazarus used a rewritten BLINDINGCAN backdoor against a Japanese machine. Its tools can decrypt Chrome and Edge passwords, putting browser credentials at risk.

Source: [The Hacker News](https://thehackernews.com/2026/12/lazarus-deploys-rewritten-blindingcan.html)

## iOS Certificate Flaw Could Trigger AirDrop PDF Opening

A fixed iOS certificate weakness allowed nearby attackers to make iPhones open AirDrop PDFs without a tap. The behavior could occur even when a device was configured to accept files only from contacts.

Source: [The Hacker News](https://thehackernews.com/2026/12/researchers-exploit-ios-certificate.html)

## INTERPOL Operation Seizes $142 Million in Cyber-Fraud Assets

A five-month INTERPOL-led operation identified 5,760 suspects and seized about $142 million in assets. The results point to the scale of enforcement activity against cyber-enabled financial crime.

Source: [The Hacker News](https://thehackernews.com/2026/12/interpol-led-cyber-fraud-operation.html)

## Coinbase Deposit Bug Used to Steal Corporate Funds

Hackers exploited a Coinbase deposit-processing bug to steal corporate cryptocurrency. The bug was patched, and customer funds and accounts were reportedly unaffected.

Source: [The Hacker News](https://thehackernews.com/2026/12/hackers-exploit-coinbase-deposit.html)

## Three wolfSSL Client-Certificate Bypasses Patched

Researchers found three wolfSSL client-certificate bypasses, and all have been patched without CVE identifiers. The flaws show how weaknesses in certificate trust handling can undermine server authentication.

Source: [The Hacker News](https://thehackernews.com/2026/12/researcher-finds-3-wolfssl-client.html)

## Takeaways

- Check affected Linux systems and software images for the Anacron backdoor and vulnerable Adminer release.
- Review payment-data exposure and checkout security in light of the Nexi and Supré incidents.
- Treat signing keys and browser credentials as high-value targets; the reported attacks show the consequences of their compromise.
