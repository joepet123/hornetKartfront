import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { seoKeywords, getKeywordsByCategory } from '../../data/seo-keywords';
import Link from 'next/link';
import { generateDynamicSeoContent } from '../../lib/seo-content'; // Import the centralized content generator

interface Props {
  params: { keyword: string };
}

export async function generateStaticParams() {
  return seoKeywords.map((keyword) => ({
    keyword: keyword.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const keywordData = seoKeywords.find(k => k.slug === params.keyword);
  
  if (!keywordData) {
    return {
      title: 'Page Not Found - HornetKart',
      description: 'The page you are looking for does not exist.',
    };
  }

  return {
    title: keywordData.metaTitle,
    description: keywordData.metaDescription,
    keywords: `${keywordData.keyword}, ${keywordData.category}, HornetKart, refurbished IT equipment`,
    openGraph: {
      title: keywordData.metaTitle,
      description: keywordData.metaDescription,
      url: `https://hornetkart.com/${keywordData.slug}`,
      siteName: 'HornetKart',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: keywordData.metaTitle,
      description: keywordData.metaDescription,
    },
    alternates: {
      canonical: `https://hornetkart.com/${keywordData.slug}`,
    },
  };
}

export default function KeywordPage({ params }: Props) {
  const keywordData = seoKeywords.find(k => k.slug === params.keyword);
  
  if (!keywordData) {
    notFound();
  }

  const relatedKeywords = getKeywordsByCategory(keywordData.category)
    .filter(k => k.slug !== keywordData.slug)
    .slice(0, 4);

  // Generate all dynamic content from the centralized utility
  const content = generateDynamicSeoContent(keywordData.keyword, keywordData.category, keywordData.intent);
  const { h1Title, h1Description, whyChooseTitle, whyChooseDescription, benefits, faqs, ctaTitle, ctaDescription } = content;

  const getIconSvg = (iconType: string) => {
    const icons = {
      shield: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
      tools: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",
      award: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
      dollar: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1",
      eye: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
      lock: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
      bell: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9",
      heart: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
      clock: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
      users: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z",
      video: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
      globe: "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
      server: "M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01",
      database: "M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4",
      battery: "M17 8h1a1 1 0 011 1v6a1 1 0 01-1 1h-1m-6-4h4m-8 0V8a1 1 0 011-1h6a1 1 0 011 1v8a1 1 0 01-1 1H7a1 1 0 01-1-1v-4z",
      zap: "M13 10V3L4 14h7v7l9-11h-7z",
      wifi: "M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"
    };
    return icons[iconType] || icons.shield;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-[#3879bd] via-[#4a8dd6] to-[#5ba3e8] text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-5xl mx-auto text-center">
            <div className="mb-6">
              <span className="inline-block bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-medium mb-4">
                {keywordData.category}
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
              {content.h1Title.split(' ').map((word, index) => {
                const isMainWord = ['Buy', 'Purchase', 'Affordable', 'Cheap', 'Refurbished', 'Repair', 'Emergency', 'Professional', 'Quality', 'Expert', 'Premium'].includes(word);
                return isMainWord ? (
                  <span key={index} className="underline decoration-red-500 decoration-4 underline-offset-4">{word} </span>
                ) : (
                  <span key={index}>{word} </span>
                );
              })}
            </h1>
            <p className="text-xl md:text-2xl mb-10 text-white/90 max-w-3xl mx-auto leading-relaxed">
              {content.h1Description}
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link 
                href="/products" 
                className="bg-white text-[#3879bd] px-10 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Browse Products
              </Link>
              <Link 
                href="/contact" 
                className="border-2 border-white/80 text-white px-10 py-4 rounded-xl font-semibold hover:bg-white hover:text-[#3879bd] transition-all duration-300 backdrop-blur-sm"
              >
                Get Quote
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
      </div>

      {/* Shop by Category Section */}
      <div className="py-16 bg-white border-b border-gray-100">
        <div className="container mx-auto px-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Shop by <span className="underline decoration-red-500 decoration-4 underline-offset-4">Category</span>
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Browse our complete range of refurbished IT equipment across all categories
              </p>
              <div className="mt-4">
                <Link href="/products" className="text-[#3879bd] hover:text-[#2d5a8f] font-medium">
                  All products →
                </Link>
              </div>
            </div>
            
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {/* CCTV & Surveillance */}
              <Link href="/category/cctv-surveillance" className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 p-6 hover:-translate-y-1">
                <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
                <div className="font-semibold text-gray-900 group-hover:text-[#3879bd] transition-colors">CCTV & Surveillance</div>
              </Link>

              {/* Fire Alarm Systems */}
              <Link href="/category/fire-alarm-systems" className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 p-6 hover:-translate-y-1">
                <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                </div>
                <div className="font-semibold text-gray-900 group-hover:text-[#3879bd] transition-colors">Fire Alarm Systems</div>
              </Link>

              {/* Access Control & Barriers */}
              <Link href="/category/access-control-barriers" className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 p-6 hover:-translate-y-1">
                <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                </div>
                <div className="font-semibold text-gray-900 group-hover:text-[#3879bd] transition-colors">Access Control & Barriers</div>
              </Link>

              {/* PA Systems */}
              <Link href="/category/pa-systems" className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 p-6 hover:-translate-y-1">
                <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                  </div>
                </div>
                <div className="font-semibold text-gray-900 group-hover:text-[#3879bd] transition-colors">PA Systems</div>
              </Link>

              {/* Intercoms */}
              <Link href="/category/intercoms" className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 p-6 hover:-translate-y-1">
                <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                </div>
                <div className="font-semibold text-gray-900 group-hover:text-[#3879bd] transition-colors">Intercoms</div>
              </Link>

              {/* IP-PBX & VoIP */}
              <Link href="/category/ip-pbx-voip" className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 p-6 hover:-translate-y-1">
                <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                    </svg>
                  </div>
                </div>
                <div className="font-semibold text-gray-900 group-hover:text-[#3879bd] transition-colors">IP-PBX & VoIP</div>
              </Link>

              {/* AV Conferencing */}
              <Link href="/category/av-conferencing" className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 p-6 hover:-translate-y-1">
                <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                </div>
                <div className="font-semibold text-gray-900 group-hover:text-[#3879bd] transition-colors">AV Conferencing</div>
              </Link>

              {/* Networking Components */}
              <Link href="/category/networking-components" className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 p-6 hover:-translate-y-1">
                <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                    </svg>
                  </div>
                </div>
                <div className="font-semibold text-gray-900 group-hover:text-[#3879bd] transition-colors">Networking Components</div>
              </Link>
            </div>

            <div className="text-center mt-12">
              <Link 
                href="/categories" 
                className="bg-gradient-to-r from-[#3879bd] to-[#5ba3e8] text-white px-10 py-4 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 inline-flex items-center"
              >
                View All Categories
                <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="py-16 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-6">
          <div className="max-w-7xl mx-auto">

          {/* Why Choose Us Section */}
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              {whyChooseTitle}
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-12">
              {whyChooseDescription}
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
              {benefits.map((benefit, index) => (
                <div key={index} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-8 border border-gray-100 hover:border-[#3879bd]/20 group">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={getIconSvg(benefit.icon)} />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">{benefit.title}</h3>
                  <p className="text-gray-600 leading-relaxed mb-4">
                    {benefit.desc}
                  </p>
                  <Link href={benefit.link} className="text-[#3879bd] hover:text-[#2d5a8f] font-medium text-sm flex items-center group-hover:underline">
                    {benefit.cta} <span className="ml-1">→</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Solutions Section */}
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              {keywordData.category.split(' ').map((word, index) => {
                const isMainWord = ['Solutions', 'Systems', 'Accessories', 'Equipment', 'Services'].includes(word);
                return isMainWord ? (
                  <span key={index} className="underline decoration-red-500 decoration-4 underline-offset-4">{word} </span>
                ) : (
                  <span key={index}>{word} </span>
                );
              })}
            </h2>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto mb-12 leading-relaxed">
              HornetKart specializes in providing high-quality refurbished {keywordData.category.toLowerCase()} 
              equipment that meets enterprise standards while offering significant cost savings. Our extensive 
              inventory includes the latest models from leading manufacturers, all thoroughly tested and certified 
              for optimal performance.
            </p>
            
            <div className="bg-gradient-to-br from-[#3879bd]/5 via-blue-50 to-indigo-50 rounded-3xl p-10 max-w-5xl mx-auto border border-[#3879bd]/10">
              <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">
                <span className="underline decoration-red-500 decoration-4 underline-offset-4">Professional</span> Services Included
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="text-gray-700 font-medium">
                    Technical consultation and product selection guidance
                  </p>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="text-gray-700 font-medium">
                    Professional installation and configuration support
                  </p>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="text-gray-700 font-medium">
                    Comprehensive warranty and after-sales service
                  </p>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="text-gray-700 font-medium">
                    Bulk order discounts and flexible payment terms
                  </p>
                </div>
              </div>
              <div className="text-center mt-10">
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link 
                    href="/products" 
                    className="bg-gradient-to-r from-[#3879bd] to-[#5ba3e8] text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                  >
                    View All Products
                  </Link>
                  <Link 
                    href="/categories" 
                    className="border-2 border-[#3879bd] text-[#3879bd] px-8 py-3 rounded-xl font-semibold hover:bg-[#3879bd] hover:text-white transition-all duration-300"
                  >
                    Browse Categories
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="max-w-4xl mx-auto mb-16">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                Frequently Asked Questions
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Here are some common questions about our {keywordData.keyword} solutions.
              </p>
            </div>
            <div className="space-y-6">
              {faqs.map((faq, index) => (
                <div key={index} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                  <h3 className="font-semibold text-lg text-gray-900">{faq.question}</h3>
                  <p className="text-gray-600 mt-2">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] text-white py-16 rounded-3xl shadow-xl max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold mb-4">{ctaTitle}</h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto">{ctaDescription}</p>
            <Link 
              href="/contact"
              className="bg-white text-[#3879bd] px-10 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              Get a Quote
            </Link>
          </div>

          {/* Contact & Related Solutions */}
          <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto mb-16">
            <div className="bg-white rounded-3xl shadow-xl p-10 border border-gray-100">
              <div className="text-center mb-8">
                <div className="w-20 h-20 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Get in <span className="underline decoration-red-500 decoration-4 underline-offset-4">Touch</span>
                </h3>
                <p className="text-gray-600 mb-6">Ready to discuss your requirements? Contact our experts for personalized solutions.</p>
              </div>
              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-center text-gray-700">
                  <svg className="w-5 h-5 mr-3 text-[#3879bd]" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                  </svg>
                  <span className="font-medium">info@hornetkart.com</span>
                </div>
                <div className="flex items-center justify-center text-gray-700">
                  <svg className="w-5 h-5 mr-3 text-[#3879bd]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                  <span className="font-medium">New Delhi, India</span>
                </div>
              </div>
              <Link 
                href="/contact" 
                className="w-full bg-gradient-to-r from-[#3879bd] to-[#5ba3e8] text-white py-4 px-6 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 block text-center transform hover:-translate-y-1"
              >
                Get Custom Quote
              </Link>
            </div>

            {/* Related Keywords */}
            {relatedKeywords.length > 0 && (
              <div className="bg-white rounded-3xl shadow-xl p-10 border border-gray-100">
                <div className="text-center mb-8">
                  <div className="w-20 h-20 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-6">
                    Related <span className="underline decoration-red-500 decoration-4 underline-offset-4">Solutions</span>
                  </h3>
                  <p className="text-gray-600 mb-6">Explore other {keywordData.category.toLowerCase()} options that might interest you.</p>
                </div>
                <div className="space-y-3">
                  {relatedKeywords.map((related) => (
                    <Link
                      key={related.slug}
                      href={`/${related.slug}`}
                      className="block p-4 rounded-xl border border-gray-200 hover:border-[#3879bd]/30 hover:bg-[#3879bd]/5 transition-all duration-300 group"
                    >
                      <span className="text-gray-700 group-hover:text-[#3879bd] font-medium transition-colors duration-300">
                        {related.keyword}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* FAQ Section */}
          <div className="max-w-5xl mx-auto mb-16">
            <div className="text-center mb-16">
              <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6">
                {(() => {
                  const cleanKeyword = keywordData.keyword.toLowerCase().replace(/^(buy|purchase|affordable|cheap|refurbished|repair|rent|emergency|hard-to-find|replacement|obsolete|discontinued)\s+/, '');
                  const intentAction = {
                    'buy': 'Buy',
                    'purchase': 'Purchase',
                    'affordable': 'Find Affordable',
                    'cheap': 'Get Budget',
                    'refurbished': 'Buy Refurbished',
                    'repair': 'Repair Your',
                    'emergency': 'Emergency Support for',
                    'rental': 'Rent',
                    'hard-to-find': 'Source Rare',
                    'replacement': 'Replace Your',
                    'obsolete': 'Find Legacy',
                    'discontinued': 'Source Discontinued'
                  };
                  const action = intentAction[keywordData.intent] || 'Buy';
                  return (
                    <>
                      Ready to {action}{' '}
                      <span className="underline decoration-red-500 decoration-4 underline-offset-4">
                        {cleanKeyword}
                      </span>
                      ?
                    </>
                  );
                })()}
              </h1>
              <p className="text-xl text-gray-600">
                Get answers to common questions about our {keywordData.category.toLowerCase()} solutions.
              </p>
            </div>
            <div className="space-y-6">
              {faqs.map((faq, index) => (
                <div key={index} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
                  <div className="p-8">
                    <div className="flex items-start space-x-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-[#3879bd] to-[#5ba3e8] rounded-xl flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-lg">Q</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-4 leading-relaxed">
                          {faq.question}
                        </h3>
                        <p className="text-gray-600 leading-relaxed text-lg">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-12">
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  href="/about" 
                  className="bg-gradient-to-r from-[#3879bd] to-[#5ba3e8] text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                >
                  About HornetKart
                </Link>
                <Link 
                  href="/sell-to-us" 
                  className="border-2 border-[#3879bd] text-[#3879bd] px-8 py-3 rounded-xl font-semibold hover:bg-[#3879bd] hover:text-white transition-all duration-300"
                >
                  Sell to Us
                </Link>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="bg-gradient-to-br from-[#3879bd] via-[#4a8dd6] to-[#5ba3e8] rounded-3xl text-white p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-black/5"></div>
            <div className="relative z-10 max-w-4xl mx-auto">
              <div className="mb-8">
                <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                  Ready to {keywordData.intent} {keywordData.keyword}?
                </h2>
                <p className="text-xl md:text-2xl mb-10 text-white/90 max-w-3xl mx-auto leading-relaxed">
                  Get professional-grade equipment at unbeatable prices with full warranty coverage and expert support.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                <Link 
                  href="/products" 
                  className="bg-white text-[#3879bd] px-10 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                >
                  Browse Catalog
                </Link>
                <Link 
                  href="/contact" 
                  className="border-2 border-white/80 text-white px-10 py-4 rounded-xl font-semibold hover:bg-white hover:text-[#3879bd] transition-all duration-300 backdrop-blur-sm"
                >
                  Request Quote
                </Link>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
