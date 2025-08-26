"use client";
import QuickLinksBar from "../../components/QuickLinksBar";
import FaqList from "../../components/FaqList";

export default function CategoriesMainPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden text-white text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)] via-[#4e93d8] to-[#6fb0f0] opacity-95" />
        <div className="relative container mx-auto px-4 py-14 md:py-20">
          <h1 className="text-3xl md:text-5xl font-bold mb-2">Main Categories</h1>
          <p className="hk-subheading max-w-2xl mx-auto">Explore our primary IT & ELV solution areas and find the right fit for your needs.</p>
        </div>
      </section>

      {/* Quick links row under header */}
      <QuickLinksBar />

      {/* FAQs */}
      <section className="hk-section-gap" style={{ backgroundColor: 'rgba(56,121,189,0.04)' }}>
        <div className="container mx-auto px-4">
          <h3 className="hk-section-title mb-6 text-center"><span className="hk-underline">FAQs</span></h3>
          <FaqList
            items={[
              { q: 'What product sections are available on your website?', a: 'We cover IT and ELV solutions such as CCTV surveillance, fire alarms, networking gear, servers, desktops, laptops, VoIP, AV conferencing, and more.' },
              { q: 'How do I know which equipment suits my requirements?', a: 'Each section has detailed descriptions and filters to help you select the right device for your project or business.' },
              { q: 'Do you support bundled solutions, like office IT setups?', a: 'Yes, you can combine servers, networking, desktops, and accessories into one tailored package.' },
              { q: 'Is warranty available on all product ranges?', a: 'Yes, every section — from laptops to CCTV systems — comes with warranty coverage.' },
              { q: 'Do you update stock regularly?', a: 'Yes, our inventory is refreshed frequently to include the latest refurbished equipment available in the market.' },
              { q: 'Can I order in bulk from different sections at once?', a: 'Yes, you can place mixed bulk orders covering laptops, servers, networking, and more.' },
              { q: 'Are these solutions suitable for small businesses and startups?', a: 'Absolutely, refurbished equipment helps SMEs, schools, and startups build IT and ELV infrastructure affordably.' },
              { q: 'Do you provide after-sales support for technical systems like CCTV or Fire Alarms?', a: 'Yes, technical assistance and installation support are available for certain equipment.' },
              { q: 'Are spare parts also available?', a: 'Yes, we provide spare parts for most systems so you can maintain and extend equipment life.' },
              { q: 'Which brands are included in your product ranges?', a: 'We deal in trusted brands such as HP, Dell, Lenovo, Cisco, Honeywell, Hikvision, Polycom, and more.' },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
