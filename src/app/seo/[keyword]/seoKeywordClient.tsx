"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getKeywordBySlug, SEOKeyword } from "../../../data/seo-keywords";
import { api } from "../../../lib/api";
import QuickLinksBar from "../../../components/QuickLinksBar";
import FaqList from "../../../components/FaqList";

interface Product {
  id: number;
  name: string;
  price: number;
  image_url?: string;
  slug: string;
  category_name?: string;
}

interface SEOPageProps {
  params: { keyword: string };
}

export default function SEOKeywordClient({ params }: SEOPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const keywordData = useMemo(() => getKeywordBySlug(params.keyword), [params.keyword]);

  useEffect(() => {
    if (!keywordData) return;
    async function loadProducts() {
      try {
        const res = await api.get('/products', {
          params: {
            limit: 12,
            category: keywordData.productCategory,
            is_active: 1,
          },
        });
        const productList = Array.isArray(res.data?.data) ? res.data.data :
          Array.isArray(res.data?.products) ? res.data.products :
          Array.isArray(res.data) ? res.data : [];
        setProducts(productList.slice(0, 12));
      } catch (error) {
        console.error('Failed to load products:', error);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, [keywordData?.productCategory]);

  if (!keywordData) return null;

  const content = generateContent(keywordData);
  const faqs = generateFAQs(keywordData);

  function normalizeUrl(u?: string | null): string | undefined {
    if (!u) return undefined;
    if (/^https?:\/\//i.test(u)) return u;
    const base = (api.defaults.baseURL || '').replace(/\/$/, '');
    const path = String(u).replace(/^\/+/, '');
    return `${base}/${path}`;
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden text-white text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)] via-[#4e93d8] to-[#6fb0f0] opacity-95" />
        <div className="relative container mx-auto px-4 py-14 md:py-20">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">{keywordData.h1Title}</h1>
          <p className="opacity-95 text-sm md:text-base max-w-3xl mx-auto mb-6">
            {content.intro}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/products"
              className="bg-white text-[var(--primary)] px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              {content.cta}
            </Link>
            <Link
              href="/contact"
              className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-[var(--primary)] transition-colors"
            >
              Get Expert Advice
            </Link>
          </div>
        </div>
      </section>

      <QuickLinksBar />

      {/* Key Benefits */}
      <section className="container mx-auto px-4 py-12">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">
          Why Choose HornetKart for <span className="text-[var(--primary)]">{keywordData.keyword}</span>?
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {content.benefits.map((benefit, index) => (
            <div key={index} className="bg-white border rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-3">
                <div className="w-8 h-8 bg-[var(--primary)] text-white rounded-full flex items-center justify-center mr-3">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900">{benefit}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Products Section */}
      {products.length > 0 && (
        <section className="bg-gray-50 py-12">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">
              Featured <span className="text-[var(--primary)]">Products</span>
            </h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="bg-white border rounded-lg overflow-hidden hover:shadow-lg transition-shadow group"
                >
                  <div className="aspect-square bg-gray-100 overflow-hidden">
                    {product.image_url ? (
                      <img
                        src={normalizeUrl(product.image_url) || ''}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        onError={(e) => {
                          const img = e.currentTarget as HTMLImageElement;
                          img.style.display = 'none';
                          const parent = img.parentElement;
                          if (parent) {
                            parent.innerHTML = '<div class="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center"><span class="text-gray-400 text-sm">No Image</span></div>';
                          }
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                        <span className="text-gray-400 text-sm">No Image</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">{product.name}</h3>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-[var(--primary)]">₹{product.price.toFixed(2)}</span>
                      {product.category_name && (
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                          {product.category_name}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link
                href="/products"
                className="inline-block bg-[var(--primary)] text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                View All Products
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* About Section */}
      <section className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">
            About <span className="text-[var(--primary)]">HornetKart</span>
          </h2>
          <p className="text-gray-600 mb-6">
            HornetKart is your trusted partner for refurbished ELV and IT equipment. We specialize in providing
            high-quality, cost-effective solutions for businesses across India. Our extensive inventory includes
            CCTV systems, fire alarms, access control, networking equipment, servers, and more.
          </p>
          <p className="text-gray-600 mb-8">
            Every product undergoes rigorous testing and comes with warranty coverage. Our expert team provides
            technical support and installation guidance to ensure your complete satisfaction.
          </p>
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div className="p-4">
              <div className="text-3xl font-bold text-[var(--primary)] mb-2">5000+</div>
              <div className="text-gray-600">Products Available</div>
            </div>
            <div className="p-4">
              <div className="text-3xl font-bold text-[var(--primary)] mb-2">1000+</div>
              <div className="text-gray-600">Happy Customers</div>
            </div>
            <div className="p-4">
              <div className="text-3xl font-bold text-[var(--primary)] mb-2">24/7</div>
              <div className="text-gray-600">Expert Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">
            Frequently Asked <span className="text-[var(--primary)]">Questions</span>
          </h2>
          <div className="max-w-3xl mx-auto">
            <FaqList items={faqs} />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-[var(--primary)] text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-lg opacity-90 mb-6 max-w-2xl mx-auto">
            Contact our experts today for personalized recommendations and competitive quotes.
            We're here to help you find the perfect solution for your needs.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/contact"
              className="bg-white text-[var(--primary)] px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Contact Us Now
            </Link>
            <Link
              href="/bulk-orders"
              className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-[var(--primary)] transition-colors"
            >
              Request Bulk Quote
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function generateFAQs(keyword: SEOKeyword) {
  const baseProduct = keyword.keyword.toLowerCase().includes('access control') ? 'access control panels' :
    keyword.keyword.toLowerCase().includes('smoke detector') ? 'smoke detectors' :
      keyword.keyword.toLowerCase().includes('cctv') ? 'CCTV cameras' :
        keyword.keyword.toLowerCase().includes('conference') ? 'conference microphones' :
          keyword.keyword.toLowerCase().includes('server') ? 'server equipment' :
            keyword.keyword.toLowerCase().includes('ups') ? 'UPS systems' :
              keyword.keyword.toLowerCase().includes('network') ? 'networking equipment' : 'products';

  return [
    {
      q: `What types of ${baseProduct} do you offer?`,
      a: `We offer a wide range of ${baseProduct} from leading brands including HP, Dell, Cisco, Honeywell, and Hikvision. All products are thoroughly tested and come with warranty.`
    },
    {
      q: `Are your ${baseProduct} genuine and reliable?`,
      a: `Yes, all our ${baseProduct} are genuine, professionally refurbished, and undergo rigorous quality testing. We provide warranty coverage and after-sales support.`
    },
    {
      q: `Do you provide installation support?`,
      a: `Yes, we provide technical assistance and installation support for most products. Our expert team can guide you through setup and configuration.`
    },
    {
      q: `What is your return policy?`,
      a: `We offer a comprehensive return policy. If you're not satisfied with your purchase, you can return it within the specified period as per our terms and conditions.`
    },
    {
      q: `Do you offer bulk discounts?`,
      a: `Yes, we provide special pricing for bulk orders. Contact our sales team for customized quotes and volume discounts.`
    }
  ];
}

function generateContent(keyword: SEOKeyword) {
  const isRepair = keyword.intent === 'repair' || keyword.intent === 'fix' || keyword.intent === 'emergency';
  const isRental = keyword.intent === 'rental' || keyword.intent === 'temporary';
  const isRefurbished = keyword.intent === 'refurbished' || keyword.intent === 'low-cost';

  if (isRepair) {
    return {
      intro: `Professional ${keyword.keyword.toLowerCase()} services at HornetKart. Our expert technicians provide reliable repair solutions with quick turnaround times and quality assurance.`,
      benefits: [
        'Expert technician support',
        'Quick turnaround time',
        'Quality parts and components',
        'Comprehensive testing',
        'Warranty on repairs'
      ],
      cta: 'Get Repair Quote'
    };
  }

  if (isRental) {
    return {
      intro: `Flexible rental solutions for ${keyword.keyword.toLowerCase()}. Perfect for temporary projects, events, or testing requirements with competitive rates and professional support.`,
      benefits: [
        'Flexible rental periods',
        'Competitive pricing',
        'Professional setup support',
        'Maintenance included',
        'Quick delivery and pickup'
      ],
      cta: 'Check Rental Rates'
    };
  }

  return {
    intro: `${isRefurbished ? 'Premium refurbished' : 'High-quality'} ${keyword.keyword.toLowerCase()} available at HornetKart. We specialize in providing reliable, cost-effective solutions for your business needs.`,
    benefits: [
      'Genuine products from trusted brands',
      'Rigorous quality testing',
      'Warranty coverage included',
      'Expert technical support',
      'Competitive pricing',
      'Fast delivery across India'
    ],
    cta: isRefurbished ? 'Shop Refurbished' : 'Shop Now'
  };
}
