import QuickLinksBar from "../../components/QuickLinksBar";
import FaqList from "../../components/FaqList";

export default function AboutPage(){
  return (
    <div>
      <section className="relative overflow-hidden text-white text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)] via-[#4e93d8] to-[#6fb0f0] opacity-95" />
        <div className="relative container mx-auto px-4 py-14 md:py-20">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3 tracking-tight">About HornetKart</h1>
          <p className="hk-subheading max-w-2xl mx-auto opacity-95">Trusted marketplace for refurbished ELV & IT devices.</p>
        </div>
      </section>
      {/* Quick links row under header */}
      <QuickLinksBar />

      <div className="container mx-auto px-4 py-12">
        <section className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-center">Who <span className="hk-underline">we</span> are</h2>
          <p className="text-gray-700 max-w-3xl mx-auto mb-8">We source, test, and certify refurbished ELV & IT equipment to deliver reliable performance at better prices. Our mission is to promote sustainable technology adoption with uncompromising quality.</p>

          <div className="grid md:grid-cols-3 gap-4 mb-10">
            {[
              ['Certified Testing', 'Every device passes rigorous quality checks.'],
              ['Sustainable', 'Refurbished extends product life and reduces e-waste.'],
              ['Customer First', 'Responsive support before and after purchase.'],
            ].map(([h,d]) => (
              <div key={h} className="border rounded-xl p-5 bg-white text-center transition-transform duration-200 hover:shadow-lg hover:-translate-y-1">
                <div className="font-medium mb-1">{h}</div>
                <div className="text-gray-600 text-sm">{d}</div>
              </div>
            ))}
          </div>

          <h3 className="text-2xl md:text-3xl font-semibold mb-3 text-center"><span className="hk-underline">FAQs</span></h3>
          <FaqList
            items={[
              { q: 'Who are you, and what do you specialize in?', a: 'We are a refurbish e-commerce platform specializing in ELV and IT equipment, offering refurbished laptops, servers, CCTV systems, and networking devices.' },
              { q: 'What makes your company different from other refurbish sellers?', a: 'Unlike local resellers, we provide quality-checked products, warranty coverage, and delivery PAN India, UAE, and other Tier-2 & Tier-3 Asian countries.' },
              { q: 'Are your refurbished products certified?', a: 'Yes, all our refurbished IT and ELV equipment undergo strict testing and certification before resale.' },
              { q: 'Do you provide warranty on refurbished products?', a: 'Yes, every product we sell comes with limited warranty support for assurance.' },
              { q: 'How long have you been in the IT refurbishing industry?', a: 'We have years of experience in refurbishing IT and ELV products, serving corporates, schools, and individuals across Asia.' },
              { q: 'Do you only sell refurbished products?', a: 'Our core focus is on refurbished IT and ELV solutions, but we also offer spare parts and repair services.' },
              { q: 'Do you serve both individuals and businesses?', a: 'Yes, we cater to individual buyers, startups, corporates, schools, and government institutions.' },
              { q: 'Where are your services available?', a: 'We deliver PAN India, UAE, and across other Tier-2 & Tier-3 Asian countries.' },
              { q: 'Why should customers trust you?', a: 'We provide transparent pricing, quality assurance, warranty, and customer support that builds long-term trust.' },
              { q: 'Do you support eco-friendly IT practices?', a: 'Yes, we promote sustainability by refurbishing IT equipment and reducing e-waste.' },
            ]}
          />
        </section>
      </div>
    </div>
  );
}
