export interface SeoPageContent {
  h1Title: string;
  h1Description: string;
  whyChooseTitle: string;
  whyChooseDescription: string;
  benefits: { icon: string; title: string; desc: string; cta: string; link: string; }[];
  faqs: { question: string; answer: string; }[];
  faqTitle: string;
  ctaTitle: string;
  ctaDescription: string;
}

// Helper to pick a random element from an array
const getRandomElement = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

// Helper to capitalize words, ignoring small common words
const capitalize = (s: string): string => {
  const smallWords = /^(a|an|and|as|at|but|by|for|in|nor|of|on|or|the|to|with)$/i;
  return s.toLowerCase().replace(/\b(\w+)/g, (match, word, offset) => {
    if (offset > 0 && smallWords.test(word)) return word;
    return word.charAt(0).toUpperCase() + word.slice(1);
  });
};

// --- Content Templates ---
const contentTemplates = {
  default: {
    h1Title: [
      "{cleanKeyword}: Quality Refurbished IT Solutions",
      "Professional {cleanKeyword} for Your Business",
      "Reliable {cleanKeyword} - Tested, Certified, and Guaranteed"
    ],
    h1Description: [
      "Your trusted partner for premium {categoryName}. We specialize in {cleanKeyword} and provide unmatched quality and service excellence.",
      "Discover top-tier {cleanKeyword} at HornetKart. Our refurbished {categoryName} meets the highest standards for performance and reliability.",
      "Upgrade your infrastructure with our certified {cleanKeyword}. We offer expert support and a full warranty on all {categoryName}."
    ],
    whyChooseTitle: [
      "Why Choose HornetKart for {cleanKeyword}?",
      "The HornetKart Advantage for {cleanKeyword}",
      "Your Premier Source for {cleanKeyword}"
    ],
    whyChooseDescription: [
      "We provide enterprise-grade {categoryName} that meets rigorous standards for performance and reliability, ensuring you get the best value for your investment.",
      "Our commitment to quality and customer satisfaction makes us the leading choice for refurbished {categoryName}. Experience the difference with HornetKart.",
      "Get the performance of new equipment without the price tag. Our certified {categoryName} are backed by expert support and a comprehensive warranty."
    ],
    benefits: [
      { icon: 'shield', title: 'Quality Assured', desc: 'Every {cleanKeyword} is rigorously tested and certified by our experts to ensure it meets enterprise standards.', cta: 'Learn More', link: '/quality-assurance' },
      { icon: 'tools', title: 'Expert Support', desc: 'Our technical team offers professional guidance, installation support, and ongoing assistance for all {categoryName}.', cta: 'Contact Support', link: '/contact' },
      { icon: 'award', title: 'Full Warranty', desc: 'We stand by our products. Your purchase includes comprehensive warranty coverage for complete peace of mind.', cta: 'View Terms', link: '/warranty' },
      { icon: 'dollar', title: 'Cost-Effective', desc: 'Get premium quality refurbished equipment at a fraction of the cost of new, without compromising on performance.', cta: 'Bulk Orders', link: '/bulk-orders' }
    ],
    faqs: [
      { question: 'Is refurbished {cleanKeyword} reliable?', answer: 'Absolutely. At HornetKart, all our refurbished {categoryName} undergoes a rigorous testing and certification process to ensure it meets the highest standards of performance and reliability, often matching that of new equipment.' },
      { question: 'What warranty is included with {cleanKeyword}?', answer: 'We provide a comprehensive warranty with every product. This covers hardware defects and ensures you receive prompt support from our technical team, giving you complete confidence in your purchase.' },
      { question: 'Can you assist with sourcing a specific model of {cleanKeyword}?', answer: 'Yes. Our procurement specialists have a vast network of suppliers and can help you source specific or hard-to-find models of {categoryName}. Contact us with your requirements, and we\'ll handle the rest.' }
    ],
    ctaTitle: [
      "Looking for a {cleanKeyword}?",
      "Ready to Upgrade Your IT Infrastructure?",
      "Find the Perfect {cleanKeyword} Today"
    ],
    ctaDescription: [
      "Get professional-grade equipment at unbeatable prices with full warranty coverage and expert support.",
      "Explore our extensive inventory of {categoryName} and find the right solution for your business needs.",
      "Contact our experts for a personalized quote and discover the value of certified refurbished equipment."
    ],
    faqTitle: [
      "Frequently Asked Questions about {cleanKeyword}",
      "Your Questions About {cleanKeyword}, Answered",
      "Common Questions on {cleanKeyword}"
    ]
  },
  transactional: { // Covers 'buy', 'purchase', 'refurbished'
    h1Title: [
      "Buy {cleanKeyword} - Fully Tested & Certified",
      "Purchase Genuine {cleanKeyword} with Confidence",
      "Refurbished {cleanKeyword}: Performance Guaranteed"
    ],
    h1Description: [
      "Purchase genuine {cleanKeyword} from HornetKart, India's leading supplier of high-quality, refurbished {categoryName}. All products are backed by a comprehensive warranty and expert technical support.",
      "Find the best deals on certified {cleanKeyword}. Our rigorous testing process ensures you receive reliable, enterprise-grade {categoryName} every time.",
      "Invest in quality with our refurbished {cleanKeyword}. Enjoy the performance of new equipment at a fraction of the cost, backed by our full warranty."
    ],
    whyChooseTitle: [
      "Why Buy Your {cleanKeyword} from HornetKart?",
      "The Smart Choice for Refurbished {cleanKeyword}",
      "Trust HornetKart for Your Next {cleanKeyword} Purchase"
    ],
    whyChooseDescription: [
      "We provide certified, enterprise-grade {categoryName} that delivers unmatched performance and reliability. Our rigorous testing process ensures you receive equipment you can trust.",
      "With competitive pricing, expert support, and a comprehensive warranty, HornetKart is the premier destination for refurbished IT equipment.",
      "Join thousands of satisfied customers who trust HornetKart for high-quality, certified {categoryName}."
    ],
    benefits: [
        { icon: 'check-circle', title: 'Certified & Tested', desc: 'Every {cleanKeyword} undergoes a multi-point inspection and is certified to meet original manufacturer standards.', cta: 'Our Process', link: '/quality-assurance' },
        { icon: 'award', title: 'Comprehensive Warranty', desc: 'Your purchase is protected by a full warranty, giving you complete peace of mind and confidence in your investment.', cta: 'Warranty Details', link: '/warranty' },
        { icon: 'truck', title: 'Fast, Secure Shipping', desc: 'We offer expedited and insured shipping across India, ensuring your {cleanKeyword} arrives safely and on time.', cta: 'Shipping Info', link: '/shipping-policy' },
        { icon: 'dollar', title: 'Competitive Pricing', desc: 'Get the best value on enterprise-grade {categoryName} with our competitive pricing and bulk order discounts.', cta: 'Get a Quote', link: '/get-quote' }
    ],
    faqs: [
        { question: 'What does \'refurbished\' mean for a {cleanKeyword}?', answer: 'A refurbished {cleanKeyword} is a pre-owned unit that has been professionally tested, repaired, and certified to be fully functional. It offers performance comparable to a new product at a much lower cost.' },
        { question: 'Is it safe to buy a refurbished {cleanKeyword}?', answer: 'Yes. At HornetKart, every refurbished product passes a rigorous certification process. We guarantee its quality and back it with a comprehensive warranty.' },
        { question: 'What is the warranty period for a {cleanKeyword}?', answer: 'All our products come with a standard warranty. Please check the product page for specific warranty details or contact our sales team for more information.' }
    ],
    ctaTitle: [
      "Ready to Purchase Your {cleanKeyword}?",
      "Find Your {cleanKeyword} Today",
      "Get the Best Deal on a {cleanKeyword}"
    ],
    ctaDescription: [
      "Browse our extensive inventory or contact our sales experts for a personalized quote on your IT equipment needs.",
      "Get a free quote today and experience the quality and value of HornetKart\'s refurbished {categoryName}.",
      "Don\'t wait. Secure your high-quality, refurbished {cleanKeyword} now and elevate your IT infrastructure."
    ],
    faqTitle: [
      "Questions About Buying a {cleanKeyword}?",
      "Your {cleanKeyword} Purchase FAQs",
      "Common Questions About Refurbished {cleanKeyword}"
    ]
  },
  affordable: { // Covers 'affordable', 'cheap', 'low-cost'
    h1Title: [
        "Affordable {cleanKeyword} - High-Quality, Low-Cost IT Solutions",
        "Budget-Friendly {cleanKeyword} Without Compromise",
        "Get the Best Price on a Quality {cleanKeyword}"
    ],
    h1Description: [
        "Discover budget-friendly {cleanKeyword} at HornetKart. We provide enterprise-grade, cost-effective {categoryName} that delivers performance and reliability without overspending.",
        "Looking for a low-cost {cleanKeyword}? Our certified refurbished options provide the perfect balance of price and performance for your business.",
        "Maximize your IT budget with our affordable {cleanKeyword}. Get the hardware you need at a price you\'ll love, backed by our full warranty."
    ],
    whyChooseTitle: [
        "Why HornetKart for an Affordable {cleanKeyword}?",
        "Maximum Value, Minimum Cost: The HornetKart Promise",
        "Your Source for Low-Cost, High-Quality {cleanKeyword}"
    ],
    whyChooseDescription: [
        "HornetKart is the leading provider of refurbished IT equipment, offering the perfect balance of price and performance. Our affordable {categoryName} helps businesses scale their infrastructure while staying within budget.",
        "We believe that a tight budget shouldn\'t mean compromising on quality. Our affordable {categoryName} are rigorously tested to ensure they meet enterprise standards.",
        "Get the most out of your investment with our cost-effective IT solutions. We provide reliable, high-performance {categoryName} at unbeatable prices."
    ],
    benefits: [
        { icon: 'dollar', title: 'Maximum ROI', desc: 'Our cost-effective solutions allow you to acquire enterprise-grade equipment at a fraction of the cost, maximizing your return on investment.', cta: 'Get Quote', link: '/get-quote' },
        { icon: 'award', title: 'Certified Reliability', desc: 'Every affordable product undergoes the same rigorous testing as our premium models, ensuring dependable performance.', cta: 'Learn More', link: '/quality-assurance' },
        { icon: 'truck', title: 'Fast & Insured Shipping', desc: 'We provide quick, secure, and insured shipping across India, so your equipment arrives safely and on time.', cta: 'Shipping Policy', link: '/shipping-policy' },
        { icon: 'scale', title: 'Scalable Solutions', desc: 'Build out your infrastructure with affordable, high-quality equipment that can grow with your business needs.', cta: 'Contact Sales', link: '/contact' }
    ],
    faqs: [
        { question: 'Are affordable {categoryName} reliable for business use?', answer: 'Yes. Our affordable models are enterprise-grade refurbished units that have passed extensive testing. They offer excellent reliability for business operations, often with performance comparable to new hardware.' },
        { question: 'What is the warranty on budget-friendly {cleanKeyword}?', answer: 'All our products, regardless of price, come with a comprehensive warranty. We ensure you receive reliable equipment backed by our expert technical support.' },
        { question: 'Do you offer bulk discounts on {cleanKeyword}?', answer: 'Absolutely. We provide attractive pricing for bulk orders, helping businesses save even more on their IT infrastructure. Contact our sales team for a custom quote.' }
    ],
    ctaTitle: [
        "Need an Affordable {cleanKeyword}?",
        "Get a Free Quote on a {cleanKeyword} Today",
        "Maximize Your Budget with a {cleanKeyword}"
    ],
    ctaDescription: [
        "Request a free quote today and get the best prices on enterprise-grade equipment without compromising on quality.",
        "Contact our sales team to learn more about our budget-friendly options and find the perfect {cleanKeyword} for your needs.",
        "Don\'t overspend on IT hardware. Get a high-quality, affordable {cleanKeyword} from HornetKart and invest where it matters most."
    ],
    faqTitle: [
      "FAQs About Affordable {cleanKeyword}",
      "Your Questions on Low-Cost {cleanKeyword}",
      "Affordable {cleanKeyword}: FAQs"
    ]
  },
  sourcing: { // Covers 'hard-to-find', 'obsolete', 'discontinued', 'rare'
    h1Title: [
        "Hard-to-Find {cleanKeyword} - Sourcing for Legacy & Specialized Systems",
        "Obsolete & Discontinued {cleanKeyword} Specialists",
        "Your Expert Source for Rare {cleanKeyword}"
    ],
    h1Description: [
        "HornetKart specializes in sourcing rare, obsolete, and discontinued {cleanKeyword}. We are your trusted choice for maintaining legacy systems and finding specific {categoryName} models.",
        "Need a specific or end-of-life {cleanKeyword}? Our global sourcing network can locate the exact parts you need to keep your legacy systems running.",
        "Extend the life of your IT infrastructure with our expert sourcing services for hard-to-find {categoryName}. We find the components others can\'t."
    ],
    whyChooseTitle: [
        "Why HornetKart for Hard-to-Find {cleanKeyword}?",
        "Expert Sourcing for Your Legacy Systems",
        "The Partner You Need for Obsolete {cleanKeyword}"
    ],
    whyChooseDescription: [
        "With our extensive global network of suppliers, we excel at locating specific IT components that are no longer in production. We ensure your legacy systems continue to run smoothly with certified, reliable parts.",
        "Don\'t let a discontinued part disrupt your operations. Our procurement specialists are experts at navigating the global market to find the {categoryName} you need.",
        "We are committed to helping you maintain your existing infrastructure. Trust our expertise to source any hard-to-find {cleanKeyword} with guaranteed compatibility."
    ],
    benefits: [
        { icon: 'search', title: 'Global Sourcing Network', desc: 'Our expert procurement team leverages a worldwide network to find the exact models you need, no matter how rare.', cta: 'Submit Request', link: '/sourcing-request' },
        { icon: 'check-circle', title: 'Certified & Tested', desc: 'Every hard-to-find component is rigorously tested for functionality and reliability before it is shipped to you.', cta: 'Learn More', link: '/quality-assurance' },
        { icon: 'archive', title: 'Legacy System Support', desc: 'We help you extend the life of your existing infrastructure by providing critical, end-of-life components.', cta: 'Contact Support', link: '/contact' },
        { icon: 'shield-check', title: 'Guaranteed Compatibility', desc: 'Our experts ensure that the parts we source are fully compatible with your legacy systems, preventing integration issues.', cta: 'Get Quote', link: '/get-quote' }
    ],
    faqs: [
        { question: 'Can you help me source a discontinued {cleanKeyword} model?', answer: 'Yes. We specialize in finding discontinued and end-of-life IT equipment. Provide our team with the model number, and we will leverage our global network to source it for you.' },
        { question: 'Are rare {categoryName} tested before shipping?', answer: 'Absolutely. Every product, especially rare components, undergoes thorough testing to ensure it is fully functional and reliable. We guarantee the quality of all our equipment.' },
        { question: 'How long does it take to source a hard-to-find item?', answer: 'Sourcing times can vary depending on the rarity of the item. However, our procurement team works quickly to locate and secure your required equipment. We will provide you with an estimated timeline upon request.' }
    ],
    ctaTitle: [
        "Looking for a Hard-to-Find {cleanKeyword}?",
        "Submit a Sourcing Request Today",
        "Let Us Find Your Obsolete {cleanKeyword}"
    ],
    ctaDescription: [
        "Contact our expert sourcing team today, and let us find the exact IT components you need to keep your systems running.",
        "Don\'t waste time searching. Fill out our sourcing request form, and our specialists will get to work finding your {cleanKeyword}.",
        "Keep your legacy systems online. Reach out to our team for expert assistance in sourcing rare and discontinued {categoryName}."
    ],
    faqTitle: [
      "Sourcing {cleanKeyword}: FAQs",
      "Questions About Hard-to-Find {cleanKeyword}",
      "Your Obsolete {cleanKeyword} Questions Answered"
    ]
  },
  emergency: { // Covers 'replacement', 'emergency'
    h1Title: [
        "Emergency {cleanKeyword} Replacement - Fast & Reliable",
        "Urgent {cleanKeyword} Replacement Services",
        "Get a {cleanKeyword} Replacement, Fast"
    ],
    h1Description: [
        "Need an urgent {cleanKeyword} replacement? HornetKart offers expedited shipping and expert support to get your systems back online with minimal downtime.",
        "When downtime is not an option, trust HornetKart for rapid {cleanKeyword} replacement. Our large inventory and fast shipping get you back in business quickly.",
        "Critical system failure? We provide emergency replacement {categoryName} to ensure your operations continue without interruption."
    ],
    whyChooseTitle: [
        "Why Choose Us for an Emergency {cleanKeyword} Replacement?",
        "Rapid Response for Your Critical IT Needs",
        "Your Partner in Emergency IT Hardware Replacement"
    ],
    whyChooseDescription: [
        "We specialize in providing rapid-response solutions for critical IT needs. Our extensive inventory and logistics network ensure you get the right part, right away.",
        "Our team understands the urgency of your situation. We are dedicated to providing the fastest possible turnaround on emergency {categoryName} replacements.",
        "With 24/7 support and expedited shipping, HornetKart is the reliable choice for your emergency hardware needs. We minimize your downtime."
    ],
    benefits: [
        { icon: 'shipping-fast', title: 'Expedited Shipping', desc: 'We offer same-day and next-day shipping options to minimize downtime and get your operations back on track.', cta: 'Shipping Policy', link: '/shipping-policy' },
        { icon: 'support', title: '24/7 Expert Support', desc: 'Our technical team is available around the clock to assist you with your emergency replacement needs.', cta: 'Contact Us', link: '/contact' },
        { icon: 'inventory', title: 'Large Inventory', desc: 'With a vast inventory of enterprise-grade parts, we can quickly fulfill urgent requests for a wide range of {categoryName}.', cta: 'Browse Products', link: '/products' },
        { icon: 'check-shield', title: 'Guaranteed Compatibility', desc: 'We guarantee that the replacement {cleanKeyword} will be fully compatible with your existing systems.', cta: 'Get a Quote', link: '/get-quote' }
    ],
    faqs: [
        { question: 'How quickly can I get a replacement {cleanKeyword}?', answer: 'We offer expedited shipping options, including same-day and next-day delivery, to ensure you receive your replacement as quickly as possible.' },
        { question: 'Do you offer support for emergency installations?', answer: 'Yes, our expert technical team is available 24/7 to provide guidance and support for your emergency replacement and installation needs.' },
        { question: 'What if the replacement part is not compatible?', answer: 'We guarantee the compatibility of all our replacement parts. In the rare event of an issue, we will provide an immediate replacement or a full refund.' }
    ],
    ctaTitle: [
        "Need an Emergency {cleanKeyword} Replacement?",
        "Facing Downtime? Get Help Now",
        "Request an Urgent {cleanKeyword} Replacement"
    ],
    ctaDescription: [
        "Contact our support team now for immediate assistance and expedited shipping on your critical IT hardware needs.",
        "Don\'t wait. Our emergency response team is ready to help you find and ship the replacement {cleanKeyword} you need today.",
        "Minimize disruption to your business. Reach out for immediate support with your emergency hardware replacement."
    ],
    faqTitle: [
      "Emergency {cleanKeyword} FAQs",
      "Urgent Questions About {cleanKeyword} Replacement",
      "Your {cleanKeyword} Emergency FAQs"
    ]
  },
  rental: { // Covers 'rental', 'temporary'
    h1Title: [
        "{cleanKeyword} Rentals - Flexible & Cost-Effective IT Solutions",
        "Rent a {cleanKeyword} for Your Temporary Needs",
        "Flexible {cleanKeyword} Rental Plans"
    ],
    h1Description: [
        "Rent {cleanKeyword} from HornetKart for your temporary IT needs. We offer flexible rental terms, expert support, and enterprise-grade {categoryName} for any project.",
        "Need a {cleanKeyword} for a short-term project? Our rental services provide a flexible and cost-effective solution without a long-term commitment.",
        "From events to testing environments, our {cleanKeyword} rentals offer the performance and reliability you need, when you need it."
    ],
    whyChooseTitle: [
        "Why Rent a {cleanKeyword} from Us?",
        "The Smart Way to Manage Temporary IT Needs",
        "Flexible and Affordable {cleanKeyword} Rentals"
    ],
    whyChooseDescription: [
        "Our IT rental services are perfect for projects, events, or temporary needs. Get access to high-quality, certified equipment without the long-term investment.",
        "Avoid the capital expense of purchasing new equipment for short-term use. Our rental plans are designed to be flexible and budget-friendly.",
        "With a massive inventory and expert support, our rental service is the ideal solution for your temporary {categoryName} requirements."
    ],
    benefits: [
        { icon: 'calendar', title: 'Flexible Rental Terms', desc: 'We offer daily, weekly, and monthly rental plans to match your specific project timelines and budget.', cta: 'View Plans', link: '/rental-plans' },
        { icon: 'dollar-circle', title: 'Cost-Effective', desc: 'Avoid large capital expenditures. Our rental solutions provide a cost-effective way to access the latest technology.', cta: 'Get a Quote', link: '/get-quote' },
        { icon: 'shipping', title: 'Immediate Availability', desc: 'Our extensive inventory of {categoryName} is ready for immediate deployment to meet your urgent needs.', cta: 'Check Stock', link: '/products' },
        { icon: 'headset', title: 'Full Technical Support', desc: 'All rentals include our comprehensive technical support to ensure your equipment runs smoothly.', cta: 'Contact Support', link: '/contact' }
    ],
    faqs: [
        { question: 'What is the minimum rental period for a {cleanKeyword}?', answer: 'We offer flexible rental periods, starting from as short as one day. Contact our team to discuss your specific requirements.' },
        { question: 'Is the rental equipment new or refurbished?', answer: 'Our rental inventory consists of high-quality, certified refurbished equipment that has passed rigorous testing to ensure reliable performance.' },
        { question: 'Do you provide support during the rental period?', answer: 'Yes, all our rentals come with full technical support. Our expert team is available to assist you with any issues you may encounter.' }
    ],
    ctaTitle: [
        "Need to Rent a {cleanKeyword}?",
        "Get a Rental Quote for a {cleanKeyword}",
        "Discuss Your Temporary IT Needs With Us"
    ],
    ctaDescription: [
        "Get in touch with our rental specialists today for a custom quote on flexible, cost-effective IT solutions.",
        "Find the perfect rental plan for your project. Contact us to learn more about our inventory and flexible terms.",
        "Solve your short-term hardware needs today. Reach out for a personalized quote on a {cleanKeyword} rental."
    ],
    faqTitle: [
      "FAQs About Renting a {cleanKeyword}",
      "{cleanKeyword} Rental Questions",
      "Your {cleanKeyword} Rental FAQs"
    ]
  },
  repair: { // Covers 'repair', 'fix'
    h1Title: [
        "{cleanKeyword} Repair Services - Expert Technicians & Genuine Parts",
        "Professional Repair for Your {cleanKeyword}",
        "Get Your {cleanKeyword} Repaired by Experts"
    ],
    h1Description: [
        "HornetKart offers professional repair services for {cleanKeyword}. Our certified technicians use genuine parts to restore your {categoryName} to optimal working condition quickly and efficiently.",
        "Is your {cleanKeyword} malfunctioning? Our expert repair services can diagnose and fix the issue, extending the life of your hardware.",
        "Trust our certified technicians to repair your {cleanKeyword}. We offer fast turnaround times and a full warranty on all our repair work."
    ],
    whyChooseTitle: [
        "Why Trust HornetKart for {cleanKeyword} Repair?",
        "Expert Repair to Minimize Your Downtime",
        "Reliable and Professional {cleanKeyword} Repair"
    ],
    whyChooseDescription: [
        "Downtime is costly. Our expert repair services are designed to get your systems back online fast. We handle everything from diagnosis to component-level repair with a focus on quality and reliability.",
        "We combine technical expertise with high-quality parts to deliver a repair service you can trust. Get your {categoryName} working like new again.",
        "Our streamlined repair process ensures your {cleanKeyword} is back in your hands as quickly as possible, fully tested and ready to perform."
    ],
    benefits: [
        { icon: 'wrench', title: 'Certified Technicians', desc: 'Our team consists of experienced, certified technicians who specialize in enterprise-grade IT hardware repair.', cta: 'Meet the Team', link: '/about-us' },
        { icon: 'chip', title: 'Genuine OEM Parts', desc: 'We use only genuine, high-quality parts for all repairs to ensure longevity and optimal performance.', cta: 'Learn More', link: '/repair-process' },
        { icon: 'clock', title: 'Quick Turnaround', desc: 'We understand the urgency of repairs. Our streamlined process ensures your equipment is diagnosed and fixed fast.', cta: 'Submit Ticket', link: '/repair-ticket' },
        { icon: 'award', title: 'Service Warranty', desc: 'All our repair work is backed by a comprehensive service warranty, giving you confidence in the quality of our service.', cta: 'View Terms', link: '/warranty' }
    ],
    faqs: [
        { question: 'What is the typical turnaround time for a {cleanKeyword} repair?', answer: 'Turnaround times depend on the complexity of the issue and parts availability. However, we prioritize fast and efficient service and will provide you with an estimated completion time after diagnosis.' },
        { question: 'Do you use genuine parts for {categoryName} repairs?', answer: 'Yes, we exclusively use genuine, high-quality OEM parts to ensure that your repaired equipment performs reliably and meets original manufacturing standards.' },
        { question: 'Is there a warranty on your repair services?', answer: 'Absolutely. All our repairs are covered by a service warranty that protects against defects in the parts we use and the labor we perform. We stand by the quality of our work.' }
    ],
    ctaTitle: [
        "Need to Repair Your {cleanKeyword}?",
        "Get a Repair Quote for Your {cleanKeyword}",
        "Start Your {cleanKeyword} Repair Today"
    ],
    ctaDescription: [
        "Submit a repair request today and let our certified technicians restore your equipment to perfect working order.",
        "Contact us for a free diagnosis and quote for your {cleanKeyword} repair. We\'re here to help get your systems back online.",
        "Don\'t replace it, repair it! Reach out to our expert team to learn more about our professional repair services."
    ],
    faqTitle: [
      "Your {cleanKeyword} Repair Questions Answered",
      "FAQs: {cleanKeyword} Repair Services",
      "Common Questions About Repairing a {cleanKeyword}"
    ]
  }
};

// --- Main Function ---
export function generateDynamicSeoContent(keyword: string, category: string, intent: string): SeoPageContent {
  const intentPattern = /\b(buy|purchase|affordable|cheap|refurbished|repair|rent|emergency|hard-to-find|replacement|obsolete|discontinued|for|online|at|best|price|in|india)\b/gi;
  const cleanKeyword = capitalize(keyword.replace(intentPattern, '').replace(/\s+/g, ' ').trim());
  const categoryName = category.toLowerCase();

  const getTemplates = () => {
    const intentMap: Record<string, string[]> = {
      transactional: ['buy', 'purchase', 'refurbished'],
      affordable: ['affordable', 'cheap', 'low-cost'],
      sourcing: ['hard-to-find', 'obsolete', 'discontinued', 'rare', 'special-demand'],
      emergency: ['replacement', 'emergency'],
      rental: ['rental', 'temporary'],
      repair: ['repair', 'fix'],
    };

    for (const templateName in intentMap) {
      if (intentMap[templateName].includes(intent)) {
        return contentTemplates[templateName as keyof typeof contentTemplates];
      }
    }
    return contentTemplates.default;
  };

  const templates = getTemplates();

  const interpolate = (template: string) => 
    template.replace(/{cleanKeyword}/g, cleanKeyword).replace(/{categoryName}/g, categoryName);

  return {
    h1Title: interpolate(getRandomElement(templates.h1Title)),
    h1Description: interpolate(getRandomElement(templates.h1Description)),
    whyChooseTitle: interpolate(getRandomElement(templates.whyChooseTitle)),
    whyChooseDescription: interpolate(getRandomElement(templates.whyChooseDescription)),
    benefits: templates.benefits.map(benefit => ({
      ...benefit,
      desc: interpolate(benefit.desc)
    })),
    faqs: templates.faqs.map(faq => ({
      question: interpolate(faq.question),
      answer: interpolate(faq.answer)
    })),
    ctaTitle: interpolate(getRandomElement(templates.ctaTitle)),
    ctaDescription: interpolate(getRandomElement(templates.ctaDescription)),
    faqTitle: interpolate(getRandomElement(templates.faqTitle)),
  };
}
