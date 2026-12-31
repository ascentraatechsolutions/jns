/**
 * Policy text shown on the four policy pages. It states only what the company has told us and
 * otherwise asks the visitor to get in touch. Have it reviewed by a legal adviser before launch.
 */
export interface Policy {
  title: string
  description: string
  sections: [heading: string, paragraphs: string[]][]
}

const contact: [string, string[]] = ['Contact Information', ['Questions about this policy can be sent to info@jnsorganics.com or raised by phone on +91 63030 79026.']]

export const policies = {
  privacy: {
    title: 'Privacy Policy',
    description: 'How JNS Organics intends to handle information shared through this website.',
    sections: [
      ['Introduction', ['This policy describes how JNS Organics Pvt. Ltd. intends to handle information shared through this website.', 'Details sent through the website’s forms are emailed to JNS Organics and stored so that the team can respond.']],
      ['Information We Collect', ['Enquiry and application forms ask for details such as name, company, email address, phone number, country, product requirements and, for job applications, a resume.']],
      ['How Information Is Used', ['To respond to enquiries, prepare quotations and consider job applications.']],
      ['Contact and Enquiry Data', ['Ask us how long your enquiry or application is kept and who can see it.']],
      ['Data Sharing', ['Contact us to ask whether your details are shared with anyone else, such as email or logistics providers.']],
      ['Data Security', ['Contact us with any questions about how your information is protected.']],
      ['Cookies', ['The embedded Google Maps on the Contact page may set its own cookies.']],
      ['User Rights', ['To ask to see, correct or delete the information you have sent us, contact us using the details below.']],
      contact,
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    description: 'Terms of use for the JNS Organics website.',
    sections: [
      ['Website Usage', ['This website provides information about JNS Organics and a way to enquire about products.']],
      ['Product Information', ['Product details are provided for reference. Confirm specifications against the documentation supplied with a quotation.']],
      ['Enquiry and Quotation', ['Requesting a quote or submitting an enquiry is a request for information, not an order.']],
      ['Pricing', ['No prices are published on this website. Prices, validity and taxes are set out in your quotation.']],
      ['Orders and Acceptance', ['Contact our team to place an order. We will confirm the terms with you.']],
      ['Product Documentation', ['Safety Data Sheets (SDS) and technical documentation are available upon request.']],
      ['Limitation of Liability', ['Information on this website is provided for general reference. Please confirm details with us before relying on them.']],
      ['Intellectual Property', ['Please contact us before reusing content or the JNS Organics name and logo from this website.']],
      ['Changes to Terms', ['Any changes to these terms will be published on this page.']],
      contact,
    ],
  },
  refund: {
    title: 'Refund Policy',
    description: 'Refunds and cancellations at JNS Organics.',
    sections: [
      ['Policy Overview', ['Refunds and cancellations are handled according to the terms agreed for your order.']],
      ['Refund Eligibility', ['Contact us with your order details to ask whether it qualifies for a refund.']],
      ['Cancellation Requests', ['To cancel an order, contact our team as early as possible.']],
      ['Refund Review Process', ['Send us your order details and the reason for your request. We will tell you what else we need.']],
      ['Refund Processing', ['We will confirm the method and timing of any approved refund with you.']],
      ['Exceptions', ['Ask us before ordering whether any conditions apply, for example to custom-sourced products.']],
      contact,
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    description: 'Shipping and delivery at JNS Organics.',
    sections: [
      ['Shipping Overview', ['JNS Organics manages logistics and documentation for supplied products. Specific terms are agreed with each quotation.']],
      ['Domestic Shipping', ['Contact us to check delivery to your location.']],
      ['International Shipping', ['We support international trade with documentation, sourcing and logistics coordination. Contact us about your destination.']],
      ['Processing Times', ['Processing times depend on the product and quantity. We will confirm them with your quotation.']],
      ['Delivery Coordination', ['Our team coordinates delivery with you once your order is confirmed.']],
      ['Packaging', ['Flexible packaging options are available for bulk and small-volume requirements.']],
      ['Shipping Charges', ['Ask for shipping charges when you request a quotation.']],
      ['Documentation', ['Safety Data Sheets and technical documentation are available upon request.']],
      ['Delays and Exceptions', ['Contact us if you have a question about the progress of your delivery.']],
      contact,
    ],
  },
} satisfies Record<string, Policy>
