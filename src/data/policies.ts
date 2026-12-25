/**
 * DRAFT policy text for layout and review. Items in [square brackets] are
 * decisions only the company can make. Have the final wording approved (and
 * legally reviewed) before launch.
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
      ['Introduction', ['This policy describes how JNS Organics Pvt. Ltd. intends to handle information shared through this website.', 'The current website is a design demonstration: form entries are not sent to any server.']],
      ['Information We Collect', ['Enquiry and application forms ask for details such as name, company, email address, phone number, country, product requirements and, for job applications, a resume.']],
      ['How Information Is Used', ['To respond to enquiries, prepare quotations and consider job applications. [Company to confirm any other uses, such as marketing.]']],
      ['Contact and Enquiry Data', ['[Company to state how long enquiry and application records are kept and who can access them.]']],
      ['Data Sharing', ['[Company to list any third parties that receive data, for example email or logistics providers.]']],
      ['Data Security', ['[Company to describe the safeguards in place once the backend system is chosen.]']],
      ['Cookies', ['The RFQ basket is saved in your browser’s local storage so it is kept between visits. The embedded Google Maps on the Contact page may set its own cookies.', '[Company to confirm whether analytics will be added.]']],
      ['User Rights', ['[Company to describe how a person can ask to see, correct or delete their data, in line with applicable law.]']],
      contact,
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    description: 'Draft terms of use for the JNS Organics website.',
    sections: [
      ['Website Usage', ['This website provides information about JNS Organics and a way to enquire about products. [Company to confirm acceptable-use terms.]']],
      ['Product Information', ['Product details are provided for reference. Confirm specifications against the documentation supplied with a quotation.']],
      ['Enquiry and Quotation', ['Adding products to the RFQ basket or submitting an enquiry is a request for information, not an order.']],
      ['Pricing', ['No prices are published on this website. [Company to define quotation validity and taxes.]']],
      ['Orders and Acceptance', ['[Company to define how an order is placed and when it is accepted.]']],
      ['Product Documentation', ['Safety Data Sheets (SDS) and technical documentation are available upon request.']],
      ['Limitation of Liability', ['[To be drafted by the company’s legal adviser.]']],
      ['Intellectual Property', ['[Company to confirm ownership statements for the website content and the JNS Organics marks.]']],
      ['Changes to Terms', ['[Company to state how changes are announced.]']],
      contact,
    ],
  },
  refund: {
    title: 'Refund Policy',
    description: 'Draft structure for the JNS Organics refund and cancellation policy.',
    sections: [
      ['Policy Overview', ['[The company’s refund and cancellation rules have not yet been supplied. The sections below are placeholders and make no commitment.]']],
      ['Refund Eligibility', ['[Company to define which situations qualify for review.]']],
      ['Cancellation Requests', ['[Company to define how and until when an order can be cancelled.]']],
      ['Refund Review Process', ['[Company to define the evidence required and who reviews a request.]']],
      ['Refund Processing', ['[Company to define the method and timeline.]']],
      ['Exceptions', ['[Company to list non-refundable items, for example custom-sourced products.]']],
      contact,
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    description: 'Draft structure for the JNS Organics shipping policy.',
    sections: [
      ['Shipping Overview', ['JNS Organics manages logistics and documentation for supplied products. Specific terms are agreed with each quotation. [Company to confirm.]']],
      ['Domestic Shipping', ['[Regions served and carriers to be confirmed.]']],
      ['International Shipping', ['We support international trade with documentation, sourcing and logistics coordination. [Destinations and terms to be confirmed.]']],
      ['Processing Times', ['[To be confirmed by the company.]']],
      ['Delivery Coordination', ['[To be confirmed by the company.]']],
      ['Packaging', ['Flexible packaging options are available for bulk and small-volume requirements. [Hazardous-material packaging terms to be confirmed.]']],
      ['Shipping Charges', ['[To be confirmed by the company.]']],
      ['Documentation', ['Safety Data Sheets and technical documentation are available upon request. [Shipping documents to be confirmed.]']],
      ['Delays and Exceptions', ['[To be confirmed by the company.]']],
      contact,
    ],
  },
} satisfies Record<string, Policy>
