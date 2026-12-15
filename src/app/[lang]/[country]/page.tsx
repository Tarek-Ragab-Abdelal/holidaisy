import { Page, allCountryParams, meta, resolve } from '../../page-parts.tsx';
import { isLang } from '../../../lib/site.ts';

type P = { params: Promise<{ lang: string; country: string }> };
export const dynamicParams = false;
export const generateStaticParams = allCountryParams;
const where = async ({ params }: P) => { const { lang, country } = await params; return resolve(isLang(lang) ? lang : 'en', country); };
export const generateMetadata = async (p: P) => meta(await where(p));
export default async function CountryPage(p: P) { return <Page w={await where(p)} />; }
