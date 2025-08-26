import { getKeywordBySlug } from "../../../data/seo-keywords";
import { notFound } from "next/navigation";
import SEOKeywordClient from "./seoKeywordClient";

interface SEOPageProps {
  params: { keyword: string };
}

export default function SEOKeywordPage({ params }: SEOPageProps) {
  const keywordData = getKeywordBySlug(params.keyword);
  if (!keywordData) {
    notFound();
  }
  return <SEOKeywordClient params={params} />;
}

export async function generateMetadata({ params }: SEOPageProps) {
  const keywordData = getKeywordBySlug(params.keyword);
  if (!keywordData) {
    return {
      title: 'Page Not Found - HornetKart',
      description: 'The requested page could not be found.'
    };
  }
  return {
    title: keywordData.metaTitle,
    description: keywordData.metaDescription,
    keywords: [
      keywordData.keyword,
      keywordData.category,
      'refurbished',
      'ELV equipment',
      'IT equipment',
      'HornetKart',
      'India'
    ].join(', '),
    openGraph: {
      title: keywordData.metaTitle,
      description: keywordData.metaDescription,
      type: 'website',
      locale: 'en_IN',
      siteName: 'HornetKart'
    },
    twitter: {
      card: 'summary_large_image',
      title: keywordData.metaTitle,
      description: keywordData.metaDescription
    },
    alternates: {
      canonical: `https://hornetkart.com/seo/${params.keyword}`
    }
  };
}

export async function generateStaticParams() {
  const { getAllSlugs } = await import('../../../data/seo-keywords');
  const slugs = getAllSlugs();
  return slugs.map((slug) => ({ keyword: slug }));
}
