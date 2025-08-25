import React from 'react'

const TermsOfService = () => {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Terms of Service</h1>
      
      <div className="space-y-6">
        <section>
          <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
          <p className="text-muted-foreground">
            By accessing and using ClipFast.AI, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">2. Description of Service</h2>
          <p className="text-muted-foreground">
            ClipFast.AI provides AI-powered tools for creating and editing video content. Our service includes but is not limited to:
          </p>
          <ul className="list-disc pl-6 mt-2 space-y-2 text-muted-foreground">
            <li>Video editing and processing</li>
            <li>AI-powered content generation</li>
            <li>Content storage and management</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">3. User Accounts</h2>
          <p className="text-muted-foreground">
            To use our service, you must:
          </p>
          <ul className="list-disc pl-6 mt-2 space-y-2 text-muted-foreground">
            <li>Provide accurate and complete information</li>
            <li>Maintain the security of your account</li>
            <li>Not share your account credentials</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">4. Payment Terms</h2>
          <p className="text-muted-foreground">
            Our service is provided on a subscription basis. By subscribing, you agree to:
          </p>
          <ul className="list-disc pl-6 mt-2 space-y-2 text-muted-foreground">
            <li>Pay all fees associated with your subscription</li>
            <li>Provide accurate payment information</li>
            <li>Authorize recurring payments</li>
            <li>Abide by our refund policy</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">5. Content Ownership</h2>
          <p className="text-muted-foreground">
            You retain all rights to the content you create using our service. However, by using our service, you grant us a license to:
          </p>
          <ul className="list-disc pl-6 mt-2 space-y-2 text-muted-foreground">
            <li>Process and store your content</li>
            <li>Use your content to improve our service</li>
            <li>Display your content as part of our service</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">6. Prohibited Activities</h2>
          <p className="text-muted-foreground">
            You agree not to:
          </p>
          <ul className="list-disc pl-6 mt-2 space-y-2 text-muted-foreground">
            <li>Use our service for illegal purposes</li>
            <li>Upload harmful or malicious content</li>
            <li>Attempt to circumvent our security measures</li>
            <li>Use our service to violate others&apos; rights</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">7. Termination</h2>
          <p className="text-muted-foreground">
            We reserve the right to terminate or suspend your account and access to our service at our sole discretion, without notice, for conduct that we believe violates these Terms or is harmful to other users, us, or third parties, or for any other reason.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">8. Security and reCAPTCHA</h2>
          <p className="text-muted-foreground">
            Our service uses Google reCAPTCHA Enterprise to protect against spam, abuse, and automated attacks. By using our service, you acknowledge that:
          </p>
          <ul className="list-disc pl-6 mt-2 space-y-2 text-muted-foreground">
            <li>Google reCAPTCHA Enterprise may collect information about your device and interactions</li>
            <li>This information is subject to Google&apos;s Privacy Policy and Terms of Service</li>
            <li>reCAPTCHA is used to verify that you are a human user and not a bot</li>
            <li>The reCAPTCHA service helps us maintain the security and integrity of our platform</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">9. Contact Us</h2>
          <p className="text-muted-foreground">
            If you have any questions about these Terms, please contact us at:
            <br />
            <a href="mailto:info@weezygo.com" className="text-primary hover:underline">
              info@weezygo.com
            </a>
          </p>
        </section>
      </div>
    </div>
  )
}

export default TermsOfService 