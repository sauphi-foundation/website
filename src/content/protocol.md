---
title: The protocol
description: Explore the proposed architecture, privacy objectives, and development roadmap for the SAUPHI identity protocol.
eyebrow: The protocol · Human identity reimagined
headline: Identity is not an account.
lead: A universal protocol. Not another identity provider.
introduction: SAUPHI aims to establish an open, decentralized protocol that allows individuals to manage their digital identities, prove information and establish trusted relationships without surrendering unnecessary personal data or depending on a central identity authority.
status: Protocol architecture — In development
---

## The internet was built around accounts, not people.

Every new digital service typically requires individuals to create another account, disclose personal information and trust another organization to protect it.

Over time, this creates a fragmented digital existence:

- Hundreds of accounts and credentials.
- Repeated collection of the same personal information.
- Unnecessary copies of sensitive data.
- Dependence on centralized identity providers.
- Increased exposure to data breaches.
- Persistent identifiers that enable cross-service tracking.
- Limited control over information once disclosed.

<figure class="protocol-figure">
  <div class="protocol-branches">
    <p class="protocol-node"><strong>Individual</strong><span>Discloses information separately to each service</span></p>
    <ul class="protocol-branch-list">
      <li><strong>Retail service</strong><span>Account and its own copy of personal information</span></li>
      <li><strong>Professional service</strong><span>Account and its own copy of personal information</span></li>
      <li><strong>Public service</strong><span>Account and its own copy of personal information</span></li>
    </ul>
  </div>
  <figcaption>Each service maintains a separate account and stores its own copy of the information it collects.</figcaption>
</figure>

The problem is not simply authentication.

It is the architecture of digital identity itself.

## Prove what matters. Reveal only what is necessary.

SAUPHI proposes a different relationship between individuals and digital services.

Instead of repeatedly transferring personal information, individuals should be able to present verifiable, purpose-specific proofs.

<figure class="protocol-figure">
  <ol class="protocol-flow">
    <li><strong>Independent credential issuers</strong><span>Issue credentials to the individual</span></li>
    <li class="protocol-node"><strong>Individual</strong><span>Controls identity tools and chooses which information to disclose</span></li>
    <li><strong>Separate service providers or verifiers</strong><ul><li>Verifier A receives a purpose-specific proof in relationship A.</li><li>Verifier B receives a purpose-specific proof in relationship B.</li></ul><span>Each relationship uses a distinct identifier where one is needed.</span></li>
  </ol>
  <p class="protocol-figure-note">No central identity authority. No universal tracking identifier.</p>
  <figcaption>Conceptual architecture — subject to technical specification.</figcaption>
</figure>

The protocol defines how independent participants interact. It does not own their identities.

## Less information. More trust.

These examples illustrate future use cases. Disclosure requirements depend on the legitimate purpose, applicable law and trust requirements of each interaction.

### Age verification

<dl class="protocol-comparison">
  <div><dt>Traditional approach</dt><dd><ul><li>Full name</li><li>Date of birth</li><li>Government-issued identification</li></ul></dd></div>
  <div><dt>SAUPHI objective</dt><dd>Verifiable proof that the individual meets the required age threshold.</dd></div>
</dl>

### Residency verification

<dl class="protocol-comparison">
  <div><dt>Traditional approach</dt><dd><ul><li>Full residential address</li><li>Utility bill or identity document</li></ul></dd></div>
  <div><dt>SAUPHI objective</dt><dd>Verifiable proof that the individual resides within the required jurisdiction.</dd></div>
</dl>

### Professional qualifications

<dl class="protocol-comparison">
  <div><dt>Traditional approach</dt><dd><ul><li>Copies of diplomas</li><li>Personal records</li><li>Repeated manual verification</li></ul></dd></div>
  <div><dt>SAUPHI objective</dt><dd>Verifiable proof of a relevant qualification issued by a recognized institution.</dd></div>
</dl>

### Digital service access

<dl class="protocol-comparison">
  <div><dt>Traditional approach</dt><dd><ul><li>New account</li><li>Email address</li><li>Password</li><li>Repeated personal information</li></ul></dd></div>
  <div><dt>SAUPHI objective</dt><dd>A purpose-specific digital relationship using only the information and credentials genuinely required by the service.</dd></div>
</dl>

## One human. Many identities.

Individuals should be free to use distinct digital identities across different parts of their lives. SAUPHI aims to support contexts such as these:

<figure class="protocol-figure">
  <div class="protocol-branches">
    <p class="protocol-node"><strong>Individual</strong><span>Chooses which identity to use in each context</span></p>
    <ul class="protocol-branch-list">
      <li>Personal relationships</li>
      <li>Professional activities</li>
      <li>Commercial interactions</li>
      <li>Public services</li>
      <li>Anonymous or pseudonymous participation</li>
    </ul>
  </div>
  <figcaption>Each context represents a separate relationship.</figcaption>
</figure>

These contexts should remain independent unless the individual intentionally establishes a connection or a legitimate verification requirement calls for it.

## Architectural principles

### Sovereignty

Individuals should retain control over their identity tools, credentials and disclosure decisions. [Article I](/manifesto#article-i) · [Article V](/manifesto#article-v)

### Selective disclosure

The protocol should favor verifiable proofs over unnecessary transfers of personal information. [Article III](/manifesto#article-iii)

### Unlinkability

Unrelated interactions should not be systematically correlatable through persistent universal identifiers. [Article II](/manifesto#article-ii) · [Article VI](/manifesto#article-vi)

### Decentralized trust

Trust should arise from verifiable credentials, legitimate issuers and purpose-specific trust relationships rather than a universal identity authority. [Article I](/manifesto#article-i) · [Article XI](/manifesto#article-xi)

### Compartmentalization

A compromised credential, device or relationship should not automatically compromise an individual's entire digital existence. [Article VII](/manifesto#article-vii)

### Independent recovery

Individuals should have secure recovery options without introducing a universal master key or mandatory recovery authority. [Article VIII](/manifesto#article-viii)

### Interoperability

Independent implementations should be able to communicate through publicly documented standards. [Article IV](/manifesto#article-iv) · [Article IX](/manifesto#article-ix)

### Voluntary participation

SAUPHI must preserve the individual's freedom to participate, choose alternatives or refuse the protocol entirely. [Article X](/manifesto#article-x) · [Article XII](/manifesto#article-xii)

## Assume compromise. Design for survival.

SAUPHI's security architecture will be developed on the assumption that devices, credentials, software and institutions can fail or become compromised.

Design objectives include:

- Limiting the consequences of individual security failures.
- Avoiding catastrophic single points of compromise.
- Supporting credential revocation and replacement.
- Preventing unnecessary correlation between identity contexts.
- Supporting secure, independent recovery.
- Minimizing the amount of personal information exposed to any participant.

Security must be evaluated through formal threat modeling, independent review, testing and cryptographic analysis.

## What SAUPHI is not

SAUPHI is not:

- A centralized identity provider.
- A universal government identity database.
- A mandatory digital identity system.
- A social network.
- A cryptocurrency or speculative token.
- A personal data marketplace.
- A commercial authentication subscription.
- A universal surveillance infrastructure.

SAUPHI does not require personal information to be published on public or immutable ledgers.

The protocol must not become another institution that individuals are forced to trust.

## Open by design. Technology-neutral by principle.

SAUPHI will evaluate existing open standards, cryptographic techniques and decentralized identity architectures before introducing new mechanisms.

Potential areas of research include:

- Verifiable credentials.
- Selective disclosure.
- Zero-knowledge proofs.
- Pairwise identifiers.
- Cryptographic key management.
- Credential revocation.
- Independent recovery mechanisms.
- Interoperable identity wallets.
- Decentralized trust frameworks.

These areas are open for research. Technology selections are pending. The technical specification will be published separately following research, threat modeling and architectural review.

## Development roadmap

<ol class="protocol-roadmap">
  <li><h3>Phase 01 — Founding Principles</h3><span class="protocol-phase-status published">Published for review</span><p>Founding manifesto and philosophical requirements.</p></li>
  <li><h3>Phase 02 — Protocol Architecture</h3><span class="protocol-phase-status">In development</span><p>Trust model, identity relationships, security boundaries, threat model and recovery principles.</p></li>
  <li><h3>Phase 03 — Technical Specification</h3><span class="protocol-phase-status">Planned</span><p>Formal protocol definitions, data formats, cryptographic requirements and interoperability rules.</p></li>
  <li><h3>Phase 04 — Reference Implementation</h3><span class="protocol-phase-status">Planned</span><p>Experimental implementations, developer tools and interoperability testing.</p></li>
  <li><h3>Phase 05 — Independent Validation</h3><span class="protocol-phase-status">Planned</span><p>Security reviews, cryptographic analysis, external contributions and real-world evaluation.</p></li>
</ol>

---

The future of digital identity should not depend on who owns the infrastructure.

It should depend on principles that protect the individual, regardless of who implements the technology.

**One human. Many identities. No master.**

<div class="actions protocol-actions">
  <a class="button primary" href="/manifesto">Read the manifesto</a>
  <a class="button secondary" href="/open-source">Explore Open Source</a>
</div>
