import { Page, meta, resolve, yearParams } from '../../../page-parts.tsx';
import { isLang } from '../../../../lib/site.ts';

type P = { params: Promise<{ lang: string; country: string; year: string }> };
export const dynamicParams = false;
export const generateStaticParams = yearParams;
const where = async ({ params }: P) => { const { lang, country, year } = await params; return resolve(isLang(lang) ? lang : 'en', country, year); };
export const generateMetadata = async (p: P) => meta(await where(p));
export default async function YearPage(p: P) { return <Page w={await where(p)} />; }
