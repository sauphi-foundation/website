---
title: Use cases
description: Ten everyday scenarios that illustrate SAUPHI’s design goals for selective disclosure, independent identities and recovery.
eyebrow: REAL LIFE · LESS DATA · MORE FREEDOM
headline: Live your life. Not your accounts.
status: Illustrative use cases — protocol under development.
introduction:
  - Imagine a digital world where proving something about yourself does not require revealing everything about yourself.
  - Where buying a product, accessing a service, applying for a job or participating in society does not automatically mean creating another account or surrendering another copy of your personal information.
  - That is the future SAUPHI aims to enable.
scenarios:
  - id: online-shopping
    label: Online shopping
    title: Buy a product. Not another account.
    situation: You want to purchase something from an online retailer you may never visit again.
    today: [Full name, Email address, Phone number, Password, Billing and shipping addresses, A persistent customer account]
    objective: [A purpose-specific commercial relationship, Payment confirmation, Delivery information when necessary, Only the additional information legitimately required for the transaction]
    caveat: Delivery, taxation, warranties and legally required records may still require specific information.
    takeaway: A purchase should not automatically become a permanent digital relationship.
    benefit: No unnecessary permanent account. No universal customer identifier.
    alt: A shopping cart receives payment confirmation as unnecessary account fields fade.
    articles: [iii, vi]
  - id: age-verification
    label: Age verification
    title: Prove your age. Keep your birthday.
    situation: You need to demonstrate that you meet a minimum age requirement.
    today: [Full legal name, Exact date of birth, Government-issued identification, Photograph, Document number]
    objective: [A verifiable proof that the required age threshold is met, Additional information only where legally necessary]
    takeaway: Knowing that you are old enough does not always require knowing who you are.
    alt: A masked identity document yields an age-threshold proof with no birth date or document number.
    proof:
      - [Request, Age 18 or older]
      - [Proof, Requirement satisfied]
      - [Date of birth, Not disclosed]
      - [Identity document number, Not disclosed]
    articles: [ii, iii]
  - id: digital-services
    label: Digital services
    title: Another service. Not another password.
    situation: You want to use a new website, application or online service.
    today: [Create an account, Provide an email address, Choose a password, Verify the email address, Trust another organization with your credentials, Manage another recovery process]
    objective: [Establish a relationship-specific digital identity, Authenticate using independently controlled identity tools, Disclose only the attributes required by the service, Maintain continuity without relying on a universal identity provider]
    caveat: Services may still need to maintain application-specific records.
    takeaway: Access should not require surrendering control of your identity.
    alt: A stack of password fields gives way to three independent service relationships.
    articles: [i, iv]
  - id: professional-qualifications
    label: Professional qualifications
    title: Prove your qualifications. Not your entire history.
    situation: An employer needs to verify a professional qualification.
    today: [Copies of diplomas, Personal identification, Educational records, Manual verification with institutions, Repeated storage of supporting documents]
    objective: [A verifiable credential from a recognized issuer, Proof of a relevant qualification, Verification of credential validity where supported, Disclosure limited to the legitimate hiring requirement]
    caveat: A trustworthy issuer is still needed to establish the truth of a qualification.
    takeaway: Trust the qualification without collecting an unnecessary dossier.
    alt: A diploma becomes a verifiable qualification credential while supporting records stay behind.
    articles: [iii, xi]
  - id: residency
    label: Residency and eligibility
    title: Prove where you qualify. Not exactly where you live.
    situation: A service is available only to residents of a particular jurisdiction.
    today: [Full residential address, Utility bills, Government identification, Copies of supporting documents]
    objective: [Verifiable proof of residency within the required jurisdiction, Proof of eligibility for the specific service, No exact street address unless necessary]
    takeaway: Eligibility and identification are not always the same thing.
    alt: A geographic region is verified while a precise street location remains hidden.
    proof:
      - [Jurisdiction, "Québec, Canada"]
      - [Residency requirement, Satisfied]
      - [Street address, Not disclosed]
    articles: [iii, v]
  - id: healthcare
    label: Healthcare
    title: Share what your care requires. Nothing more.
    situation: A healthcare professional needs specific information to provide appropriate care.
    today: [Repeated registration forms, Multiple copies of identification documents, Fragmented personal records, Repeated collection of administrative information]
    objective: [Purpose-specific identity verification, Verifiable insurance or coverage credentials where supported, Selective disclosure of relevant administrative information, Separate identity relationships with healthcare organizations]
    caveat: Medical professionals still need information for safe care, legal compliance and accurate patient identification. Clinical records continue to serve their own purpose.
    takeaway: Privacy should support healthcare, not compromise it.
    alt: A healthcare professional receives coverage and required administrative information while unrelated records stay private.
    articles: [iii, v]
  - id: financial-services
    label: Financial services
    title: Meet the requirements. Limit the exposure.
    situation: A financial institution needs to establish eligibility and comply with regulatory obligations.
    today: [Repeated identity verification, Copies of government-issued documents, Multiple records containing sensitive personal information, Repeated submission of previously verified attributes]
    objective: [Reusable verifiable credentials where legally accepted, Purpose-specific proofs of relevant attributes, Independent verification of trusted issuers, Reduced duplication of personal information where permitted]
    caveat: SAUPHI is not intended to circumvent KYC, AML, sanctions screening, tax reporting or other legitimate regulatory requirements.
    takeaway: Compliance should not require unnecessary exposure.
    alt: Required compliance proofs reach a financial institution while duplicate records remain behind a boundary.
    articles: [iii, xi]
  - id: online-communities
    label: Online communities
    title: Be yourself. Without revealing yourself.
    situation: You want to participate in a discussion, community or online forum without connecting that activity to your professional or personal identity.
    today: [Persistent email addresses, Social login providers, Reusable account identifiers, Potential correlation across unrelated platforms]
    objective: [A relationship-specific pseudonymous identity, Continuity and reputation within the community, Proof of eligibility where necessary, No protocol-mandated universal identifier linking unrelated activities]
    caveat: Communities can still enforce moderation and legitimate accountability requirements. Network-level tracking and other external signals can still correlate activity.
    takeaway: Privacy should not require deception.
    alt: Three distinct pseudonymous identities surround an individual without a shared visible identifier.
    articles: [ii, vi, xi]
  - id: data-breaches
    label: Data breaches
    title: One breach should not expose your entire life.
    situation: A company you interacted with suffers a security breach.
    todayHeading: A compromised database may contain
    today: [Names, Addresses, Email addresses, Password hashes, Identity documents, Persistent customer identifiers]
    objective: [Less unnecessary personal information stored by participating services, Relationship-specific credentials, Compartmentalized identity contexts, Credential replacement or revocation where supported, Reduced potential impact of a single compromised relationship]
    caveat: Breaches can still occur and cause harm.
    takeaway: The safest unnecessary data is the data that was never collected.
    alt: A breach exposes reusable records in a traditional database. In the conceptual design, the compromised relationship is isolated from other contexts.
    articles: [v, vii]
  - id: identity-recovery
    label: Lost or compromised devices
    navLabel: Identity recovery
    title: Lose your phone. Not your identity.
    situation: Your primary device is lost, stolen or destroyed.
    today: [Multiple password resets, Dependence on email recovery, Dependence on individual service providers, Potential permanent account loss]
    objective: [Independent recovery mechanisms, Replacement of compromised credentials, Recovery without a mandatory universal authority, Security boundaries designed to limit the impact of device compromise]
    caveat: Recovery architecture remains under development.
    takeaway: A device is replaceable. Your digital existence should be recoverable.
    alt: A damaged device and a replacement device are shown with a separate, recoverable identity relationship.
    articles: [vii, viii]
---
