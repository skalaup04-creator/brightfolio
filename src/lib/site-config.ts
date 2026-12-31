/**
 * Company details — edit this one file to update the name, WhatsApp numbers,
 * email and social links everywhere on the site.
 */
export const siteConfig = {
  companyName: "SkalaUp",
  siteUrl: "https://skalaup.com",
  emirates: [
    "Abu Dhabi",
    "Ajman",
    "Dubai",
    "Fujairah",
    "Ras Al Khaimah",
    "Sharjah",
    "Umm Al Quwain",
  ],
  // Remote service coverage, not office locations.
  serviceCountries: [
    "United Arab Emirates",
    "Saudi Arabia",
    "Qatar",
    "Kuwait",
    "Bahrain",
    "Oman",
    "United Kingdom",
    "Switzerland",
    "Germany",
    "Netherlands",
    "France",
    "Denmark",
    "Sweden",
    "Norway",
    "Finland",
    "United States",
    "Canada",
    "Australia",
    "India",
  ],
  tagline: "Design, technical drawings and digital solutions",
  intro:
    "We design spaces, signs and websites, and prepare Tekla Structures models and fabrication drawings for steelwork.",
  email: "hello@skalaup.com",
  emailSubject: "Project Enquiry",
  /** The first number receives website enquiries. */
  whatsappNumbers: [
    { region: "UAE", number: "971527594102", display: "+971 52 759 4102" },
    { region: "India", number: "918879131738", display: "+91 88791 31738" },
  ],
  defaultWhatsAppMessage: "Hello, I would like to discuss a project.",
  /** Leave a link empty until the real profile exists; the icon then shows as inactive. */
  social: [
    { name: "LinkedIn", url: "https://www.linkedin.com/company/skalaup-web-design-services/" },
    { name: "Instagram", url: "https://www.instagram.com/skalaup/" },
    { name: "Facebook", url: "https://www.facebook.com/people/Skala-Up/61597608803768/" },
    { name: "YouTube", url: "https://www.youtube.com/channel/UCVV7PW-fhXLkQFJbMHI2GNw" },
  ],
} as const;

const primaryNumber = siteConfig.whatsappNumbers[0].number;

/** WhatsApp chat link with a pre-filled message. */
export function buildWhatsAppUrl(
  message: string = siteConfig.defaultWhatsAppMessage,
  number: string = primaryNumber,
): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Pre-filled message for an enquiry about one service. */
export function serviceEnquiryMessage(serviceTitle: string): string {
  return `Hello, I would like to enquire about your ${serviceTitle} service.`;
}

export function buildServiceWhatsAppUrl(serviceTitle: string): string {
  return buildWhatsAppUrl(serviceEnquiryMessage(serviceTitle));
}

/** Leave the recipient empty so the visitor can choose a WhatsApp contact. */
export function buildServiceShareUrl(service: { id: string; title: string }): string {
  const link = `${siteConfig.siteUrl}/#${service.id}`;
  return buildWhatsAppUrl(`${siteConfig.companyName} — ${service.title}\n${link}`, "");
}

export function buildMailtoUrl(): string {
  return `mailto:${siteConfig.email}?subject=${encodeURIComponent(siteConfig.emailSubject)}`;
}
