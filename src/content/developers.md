---
title: Developers
description: Explore SAUPHI’s engineering principles, planned research, conceptual architecture and future developer ecosystem.
eyebrow: Engineering · Cryptography · Open standards
headline: Don't build another identity provider.
lead: Build a world that doesn't need one.
introduction:
  - SAUPHI is an open protocol initiative exploring how digital identity can be designed around individual sovereignty, selective disclosure, decentralized trust and independent recovery.
  - We are not building another authentication platform.
  - We are working toward an interoperable foundation that independent developers, organizations and individuals can implement without depending on a central operator.
status: Architecture and research phase.
---

## Principles before implementation.

### Assume compromise

Every device, credential, application and institution must be considered potentially compromisable.

### Minimize trust

Participants should not be required to trust more entities than necessary for a specific interaction.

### Minimize disclosure

Collect, transmit and retain only the information genuinely required.

### Isolate failures

A compromised relationship should not automatically compromise unrelated identity contexts.

### Avoid universal secrets

No single universal master key should provide unrestricted control over an individual's entire digital existence.

### Design recovery from the beginning

Recovery must be a foundational architectural requirement, not an afterthought.

### Prefer established standards

Evaluate existing, independently reviewed technologies before inventing new mechanisms.

### Make security verifiable

Security claims must be supported by explicit assumptions, threat models, reproducible tests and independent review.

## Independent components. Shared rules.

<figure class="developers-diagram">
  <ul class="developers-architecture" role="list">
    <li><strong>Credential issuers → Credential holders</strong><span>Issue credentials to individuals using identity wallets they control.</span></li>
    <li><strong>Credential holders → Service providers and verifiers</strong><span>Present only what the interaction requires, using separate identity contexts for different relationships.</span></li>
    <li><strong>Verifiers → Trust and credential status mechanisms</strong><span>Evaluate issuer trust and credential status where applicable, with privacy safeguards subject to research.</span></li>
    <li><strong>Individuals ↔ Independent recovery participants</strong><span>Explore recovery as a separate trust boundary, with no mandatory recovery operator.</span></li>
  </ul>
  <p>Independent implementations would follow shared protocol rules. Each participant retains its own responsibilities and trust boundary.</p>
  <figcaption>Conceptual architecture — not a finalized technical specification.</figcaption>
</figure>

## The problems worth solving.

These areas are under exploration or planned for research. Technology selections are pending.

<ul class="developers-research" role="list">
  <li><img src="/images/developers/identity.svg" alt="" width="96" height="64" loading="lazy" decoding="async"><div><h3>Identity and identifiers</h3><p>Explore pairwise identifiers, pseudonymous relationships and separation between identity contexts.</p></div></li>
  <li><img src="/images/developers/proof.svg" alt="" width="96" height="64" loading="lazy" decoding="async"><div><h3>Credentials and proofs</h3><p>Explore verifiable credentials, selective disclosure, proof composition and zero-knowledge techniques.</p></div></li>
  <li><img src="/images/developers/keys.svg" alt="" width="96" height="64" loading="lazy" decoding="async"><div><h3>Cryptography and key management</h3><p>Evaluate cryptographic primitives, key separation, rotation, secure storage and cryptographic agility.</p></div></li>
  <li><img src="/images/developers/trust.svg" alt="" width="96" height="64" loading="lazy" decoding="async"><div><h3>Trust models</h3><p>Define how participants establish confidence in issuers, credentials and verification results without relying on a mandatory central authority.</p></div></li>
  <li><img src="/images/developers/recovery.svg" alt="" width="96" height="64" loading="lazy" decoding="async"><div><h3>Recovery and continuity</h3><p>Explore independent recovery, device migration, credential replacement and resilience against permanent identity loss.</p></div></li>
  <li><img src="/images/developers/status.svg" alt="" width="96" height="64" loading="lazy" decoding="async"><div><h3>Revocation and credential status</h3><p>Investigate privacy-preserving methods of determining whether credentials remain valid.</p></div></li>
  <li><img src="/images/developers/metadata.svg" alt="" width="96" height="64" loading="lazy" decoding="async"><div><h3>Privacy and metadata</h3><p>Study correlation risks, network metadata, timing information, identifier reuse and unintended information leakage.</p></div></li>
  <li><img src="/images/developers/interop.svg" alt="" width="96" height="64" loading="lazy" decoding="async"><div><h3>Interoperability</h3><p>Define how independently developed implementations can communicate, validate credentials and exchange proofs consistently.</p></div></li>
  <li><img src="/images/developers/governance.svg" alt="" width="96" height="64" loading="lazy" decoding="async"><div><h3>Protocol governance</h3><p>Explore transparent mechanisms for technical proposals, versioning, compatibility and protocol evolution.</p></div></li>
  <li><img src="/images/developers/abuse.svg" alt="" width="96" height="64" loading="lazy" decoding="async"><div><h3>Abuse resistance</h3><p>Study impersonation, fraud, coercion, replay attacks, malicious issuers and other adversarial behavior without introducing unnecessary universal surveillance.</p></div></li>
</ul>

## Request a proof. Not a dossier.

<p class="developer-notice" id="developer-examples-notice">Conceptual API examples. No SDK, API, wire format or protocol specification is currently available.</p>

These TypeScript-style examples are illustrative pseudocode. The eventual syntax and behavior are open design questions.

<figure class="developer-code" aria-describedby="developer-examples-notice">
  <figcaption>Request</figcaption>
  <pre tabindex="0"><code><span class="code-keyword">const</span> request = {
  <span class="code-property">purpose</span>: <span class="code-string">"age-verification"</span>,
  <span class="code-property">requirement</span>: {
    <span class="code-property">attribute</span>: <span class="code-string">"age"</span>,
    <span class="code-property">operator</span>: <span class="code-string">"&gt;="</span>,
    <span class="code-property">value</span>: <span class="code-value">18</span>
  },
  <span class="code-property">disclosure</span>: <span class="code-string">"minimum-required"</span>
};</code></pre>
</figure>

<figure class="developer-code" aria-describedby="developer-examples-notice">
  <figcaption>Illustrative response</figcaption>
  <pre tabindex="0"><code><span class="code-keyword">const</span> result = {
  <span class="code-property">requirementSatisfied</span>: <span class="code-value">true</span>,
  <span class="code-property">disclosedAttributes</span>: []
};</code></pre>
</figure>

<figure class="developer-code" aria-describedby="developer-examples-notice">
  <figcaption>Purpose-specific relationship</figcaption>
  <pre tabindex="0"><code><span class="code-keyword">const</span> relationship = {
  <span class="code-property">context</span>: <span class="code-string">"merchant.example"</span>,
  <span class="code-property">identifier</span>: <span class="code-string">"relationship-specific"</span>,
  <span class="code-property">scope</span>: [<span class="code-string">"purchase"</span>],
  <span class="code-property">expires</span>: <span class="code-string">"transaction-complete"</span>
};</code></pre>
</figure>

<figure class="developers-diagram developer-proof">
  <ol>
    <li><strong>Service requests a proof.</strong> It specifies the purpose and evidence it needs.</li>
    <li><strong>Identity tool evaluates the request.</strong> It identifies what disclosure would involve.</li>
    <li class="developer-consent"><strong>Individual decides.</strong> The person sees the intended disclosure and can approve or decline it.</li>
    <li><strong>Identity tool presents a limited proof.</strong> Presentation follows approval.</li>
    <li><strong>Verifier evaluates the proof.</strong> Technical verification is separate from the individual’s consent.</li>
  </ol>
  <figcaption>Conceptual proof flow. Consent and verification are separate decisions.</figcaption>
</figure>

## Trust nothing blindly. Including SAUPHI.

A protocol intended to protect human identity must be designed for hostile environments. Research must consider:

- Compromised devices.
- Malicious applications.
- Credential theft.
- Compromised issuers.
- Colluding verifiers.
- Replay attacks.
- Metadata correlation.
- Recovery abuse.
- Coercion.
- Supply-chain compromise.
- Implementation vulnerabilities.
- Cryptographic obsolescence.

<figure class="developers-diagram developer-security">
  <ul role="list">
    <li class="developer-compromised"><strong>Relationship A</strong><span>Compromise within this trust boundary</span></li>
    <li><strong>Relationship B</strong><span>Separate credentials and trust boundary</span></li>
    <li><strong>Recovery context</strong><span>Separate recovery controls and trust boundary</span></li>
  </ul>
  <figcaption>Conceptual containment objective. Whether compromise can cross these boundaries requires formal validation.</figcaption>
</figure>

The project intends to establish:

- Explicit security assumptions.
- Documented threat models.
- Reproducible security tests.
- Independent cryptographic review.
- Interoperability testing.
- Responsible vulnerability disclosure procedures.

A protocol should earn trust through evidence, not demand it through authority.

## Build on what works. Challenge what doesn't.

SAUPHI intends to evaluate existing open standards and established cryptographic research. Potential research references include:

- W3C Verifiable Credentials.
- Decentralized Identifiers.
- OpenID for Verifiable Credentials.
- Selective disclosure credential formats.
- Zero-knowledge proof systems.
- WebAuthn and FIDO standards.
- Modern cryptographic key-management approaches.
- Privacy-preserving credential status mechanisms.

These references identify areas for evaluation. Technology selections are pending. Blockchain is not assumed to be necessary. Personal information must not be placed on public or immutable ledgers.

The protocol's foundational principles must guide technology selection, rather than technology selection determining its principles.

## Everything needed to build independently.

<ul class="developers-roadmap" role="list">
  <li><h3>Protocol specification</h3><span>Planned</span><p>Formal definitions, requirements, message formats and interoperability rules.</p></li>
  <li><h3>Reference implementation</h3><span>Planned</span><p>An open implementation for experimentation, validation and interoperability testing.</p></li>
  <li><h3>Developer SDKs</h3><span>Planned</span><p>Libraries for integrating independently developed applications.</p></li>
  <li><h3>Identity wallet reference tools</h3><span>Planned</span><p>Experimental tools for credential management, proof generation and identity relationships.</p></li>
  <li><h3>Conformance test suite</h3><span>Planned</span><p>Reproducible tests for evaluating implementation compatibility.</p></li>
  <li><h3>Security test framework</h3><span>Planned</span><p>Adversarial testing, documented attack scenarios and security regression tests.</p></li>
  <li><h3>Technical documentation</h3><span>Planned</span><p>Architecture documents, integration guides, examples and protocol references.</p></li>
  <li><h3>RFC process</h3><span>Planned</span><p>A transparent mechanism for proposing, reviewing and evolving technical specifications.</p></li>
</ul>

## Help define the protocol, not just implement it.

SAUPHI intends to welcome contributions from software engineers, protocol architects, cryptographers, security researchers, privacy engineers, distributed systems specialists, UX and accessibility designers, standards experts, and academic researchers.

Contributions can include challenging architectural assumptions, identifying security weaknesses, proposing alternatives and documenting limitations. Disagreement supported by evidence should be welcomed.

The formal contribution process and technical repositories are being prepared.

<div class="actions">
  <a class="button primary" href="/open-source">Explore Open Source</a>
  <a class="button secondary" href="/manifesto">Read the manifesto</a>
</div>

## Developer commitments

These are foundational design commitments. Implementation and independent validation are still ahead.

<ul class="developers-commitments" role="list">
  <li>No mandatory central API.</li>
  <li>No proprietary identity gateway.</li>
  <li>No universal master identifier.</li>
  <li>No required commercial subscription.</li>
  <li>No protocol-mandated tracking.</li>
  <li>No personal information on public ledgers.</li>
  <li>No exclusive implementation rights.</li>
  <li>No blind trust.</li>
</ul>

## The best infrastructure is the infrastructure nobody owns exclusively.

SAUPHI is not looking to become the next dominant identity platform.

It aims to establish an open foundation upon which independent implementations can coexist, compete, interoperate and evolve.

The protocol must serve humanity without requiring humanity to serve the protocol.

**Build independently. Interoperate openly. Protect the individual.**

<div class="actions">
  <a class="button primary" href="/protocol">Explore the protocol</a>
  <a class="button secondary" href="/open-source">Explore Open Source</a>
</div>

**One human. Many identities. No master.**
