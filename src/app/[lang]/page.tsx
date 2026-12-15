import { Page, meta, resolve } from '../page-parts.tsx';
import { isLang } from '../../lib/site.ts';

type P = { params: Promise<{ lang: string }> };
const where = async ({ params }: P) => { const { lang } = await params; return resolve(isLang(lang) ? lang : 'en'); };
export const generateMetadata = async (p: P) => meta(await where(p));
export default async function Home(p: P) { return <Page w={await where(p)} />; }
